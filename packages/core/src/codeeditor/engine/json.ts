import { formatMessage } from '@exhaustive-ui/core/config';
import type { CodeEditorCompletion, CodeEditorJsonSchema, CodeEditorJsonType, CodeEditorLabels, CodeEditorProblem, CodeEditorSeverity } from '@exhaustive-ui/core/types/codeeditor';
import { CODEEDITOR_DEFAULT_LABELS } from '../codeeditor.labels';

/**
 * JSON support of CodeEditor, without CodeMirror and without a DOM: a parser that goes on after an error and keeps the place of
 * every value, a checker for a subset of JSON Schema, the completion of properties and values, and a formatter that keeps the
 * numbers and the texts as they are written.
 */

type TokenType = '{' | '}' | '[' | ']' | ',' | ':' | 'string' | 'literal' | 'unknown';

interface Token {
    type: TokenType;
    from: number;
    to: number;
    /** false for a string without its closing quotation mark */
    closed: boolean;
}

interface JsonProperty {
    key: string;
    from: number;
    to: number;
    value: JsonNode | null;
}

interface JsonNode {
    type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null' | 'unknown';
    from: number;
    to: number;
    value?: string | number | boolean | null;
    properties?: JsonProperty[];
    items?: JsonNode[];
}

interface JsonIssue {
    from: number;
    to: number;
    severity: CodeEditorSeverity;
    label: keyof CodeEditorLabels;
    params?: Record<string, unknown>;
}

const MAX_ISSUES = 200;

/** In deeper values only the brackets are checked, so that a hostile text cannot exhaust the stack. */
const MAX_DEPTH = 500;

const WORD = /[^\s{}[\],:"]+/y;

const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;

function tokenize(text: string): Token[] {
    const tokens: Token[] = [];
    const length = text.length;
    let index = 0;
    while (index < length) {
        const char = text[index];
        if (char === ' ' || char === '\n' || char === '\t' || char === '\r') {
            index++;
        } else if (char === '{' || char === '}' || char === '[' || char === ']' || char === ',' || char === ':') {
            tokens.push({ type: char, from: index, to: ++index, closed: true });
        } else if (char === '"') {
            const from = index++;
            let closed = false;
            while (index < length && text[index] !== '\n') {
                if (text[index] === '\\' && index + 1 < length && text[index + 1] !== '\n') {
                    index += 2;
                } else if (text[index++] === '"') {
                    closed = true;
                    break;
                }
            }
            tokens.push({ type: 'string', from, to: index, closed });
        } else {
            WORD.lastIndex = index;
            const word = WORD.exec(text)?.[0] ?? char;
            tokens.push({ type: word === 'true' || word === 'false' || word === 'null' || NUMBER.test(word) ? 'literal' : 'unknown', from: index, to: index + word.length, closed: true });
            index += word.length;
        }
    }
    return tokens;
}

const isValueStart = (token: Token | undefined) => !!token && (token.type === '{' || token.type === '[' || token.type === 'string' || token.type === 'literal' || token.type === 'unknown');

class JsonParser {
    readonly issues: JsonIssue[] = [];

    private readonly tokens: Token[];

    private index = 0;

    private arrays = 0;

    private objects = 0;

    constructor(private readonly text: string) {
        this.tokens = tokenize(text);
    }

    parse(): JsonNode | null {
        if (!this.tokens.length) {
            return null;
        }
        const root = this.value(0);
        const rest = this.token();
        if (rest && this.issues.length < MAX_ISSUES) {
            this.report(root ? 'jsonEnd' : 'jsonUnexpected', rest);
        }
        return root;
    }

    private token(): Token | undefined {
        return this.tokens[this.index];
    }

    private report(label: keyof CodeEditorLabels, at: { from: number; to: number }, params?: Record<string, unknown>, severity: CodeEditorSeverity = 'error') {
        if (this.issues.length < MAX_ISSUES) {
            this.issues.push({ from: at.from, to: at.to, severity, label, params });
        }
    }

    /** The place of an error at the end of the text: its last token. */
    private last(): Token {
        return this.tokens[this.tokens.length - 1];
    }

    private readString(token: Token): string {
        const raw = this.text.slice(token.from, token.to);
        if (!token.closed) {
            this.report('jsonUnclosed', token, { 0: '"' });
            return raw.slice(1);
        }
        try {
            return JSON.parse(raw);
        } catch {
            this.report('jsonString', token);
            return raw.slice(1, -1);
        }
    }

    private value(depth: number): JsonNode | null {
        const token = this.token();
        if (!token || !isValueStart(token)) {
            this.report('jsonValue', token ?? this.last());
            return null;
        }
        if (depth > MAX_DEPTH) {
            return this.skip(token);
        }
        if (token.type === '{') {
            return this.object(token, depth);
        }
        if (token.type === '[') {
            return this.array(token, depth);
        }
        this.index++;
        const { from, to } = token;
        if (token.type === 'string') {
            return { type: 'string', from, to, value: this.readString(token) };
        }
        const word = this.text.slice(from, to);
        if (token.type === 'unknown') {
            this.report('jsonValue', token);
            return { type: 'unknown', from, to };
        }
        if (word === 'null') {
            return { type: 'null', from, to, value: null };
        }
        return word === 'true' || word === 'false' ? { type: 'boolean', from, to, value: word === 'true' } : { type: 'number', from, to, value: Number(word) };
    }

    /** Reads a value without its content, except for the brackets. */
    private skip(first: Token): JsonNode {
        const opened: Token[] = [];
        let to = first.to;
        do {
            const token = this.token();
            const open = opened[opened.length - 1];
            if (!token) {
                this.report('jsonUnclosed', open, { 0: open.type });
                to = this.text.length;
                break;
            }
            this.index++;
            to = token.to;
            if (token.type === '{' || token.type === '[') {
                opened.push(token);
            } else if (token.type === '}' || token.type === ']') {
                if (open.type === (token.type === '}' ? '{' : '[')) {
                    opened.pop();
                } else {
                    this.report('jsonUnexpected', token);
                }
            }
        } while (opened.length);
        return { type: 'unknown', from: first.from, to };
    }

    private object(open: Token, depth: number): JsonNode {
        const node: JsonNode = { type: 'object', from: open.from, to: open.to, properties: [] };
        const keys = new Set<string>();
        let comma: Token | null = null;
        this.index++;
        this.objects++;
        for (;;) {
            const token = this.token();
            if (!token || (token.type === ']' && this.arrays > 0)) {
                this.report('jsonUnclosed', open, { 0: '{' });
                node.to = token?.from ?? this.text.length;
                break;
            }
            if (token.type === '}') {
                if (comma) {
                    this.report('jsonExtraComma', comma);
                }
                this.index++;
                node.to = token.to;
                break;
            }
            if (token.type === ',' || token.type === ']') {
                this.report(token.type === ',' ? 'jsonExtraComma' : 'jsonUnexpected', token);
                this.index++;
                continue;
            }
            const property: JsonProperty = { key: '', from: token.from, to: token.to, value: null };
            if (token.type === 'string') {
                this.index++;
                property.key = this.readString(token);
                if (keys.has(property.key)) {
                    this.report('jsonDuplicate', token, { 0: property.key }, 'warning');
                }
                keys.add(property.key);
            } else {
                this.report('jsonKey', token);
                if (token.type === '{' || token.type === '[') {
                    // a value without its name: read it, so that its content does not report more errors
                    property.value = this.value(depth + 1);
                } else if (token.type !== ':') {
                    this.index++;
                    property.key = this.text.slice(token.from, token.to);
                }
            }
            if (!property.value) {
                const next = this.token();
                if (next?.type === ':') {
                    this.index++;
                    property.value = this.value(depth + 1);
                } else if (token.closed) {
                    this.report('jsonColon', next ?? token);
                    if (isValueStart(next) && !(next!.type === 'string' && this.tokens[this.index + 1]?.type === ':')) {
                        property.value = this.value(depth + 1);
                    }
                }
            }
            node.properties!.push(property);
            comma = this.separator('}');
        }
        this.objects--;
        return node;
    }

    private array(open: Token, depth: number): JsonNode {
        const node: JsonNode = { type: 'array', from: open.from, to: open.to, items: [] };
        let comma: Token | null = null;
        this.index++;
        this.arrays++;
        for (;;) {
            const token = this.token();
            if (!token || (token.type === '}' && this.objects > 0)) {
                this.report('jsonUnclosed', open, { 0: '[' });
                node.to = token?.from ?? this.text.length;
                break;
            }
            if (token.type === ']') {
                if (comma) {
                    this.report('jsonExtraComma', comma);
                }
                this.index++;
                node.to = token.to;
                break;
            }
            if (!isValueStart(token)) {
                this.report(token.type === ',' ? 'jsonExtraComma' : 'jsonUnexpected', token);
                this.index++;
                continue;
            }
            const item = this.value(depth + 1);
            if (item) {
                node.items!.push(item);
            }
            comma = this.separator(']');
        }
        this.arrays--;
        return node;
    }

    /** Reads the comma between two members, and reports it when it is missing. */
    private separator(close: '}' | ']'): Token | null {
        const token = this.token();
        if (token?.type === ',') {
            this.index++;
            return token;
        }
        if (token && token.type !== close && isValueStart(token)) {
            this.report('jsonComma', token);
        }
        return null;
    }
}

const TYPE_LABELS: Record<CodeEditorJsonType, keyof CodeEditorLabels> = {
    string: 'schemaString',
    number: 'schemaNumber',
    integer: 'schemaInteger',
    boolean: 'schemaBoolean',
    object: 'schemaObject',
    array: 'schemaArray',
    null: 'schemaNull'
};

const typesOf = (schema: CodeEditorJsonSchema): readonly CodeEditorJsonType[] => (schema.type === undefined ? [] : typeof schema.type === 'string' ? [schema.type] : schema.type);

const isSchema = (value: unknown): value is CodeEditorJsonSchema => !!value && typeof value === 'object';

const own = <T>(record: Readonly<Record<string, T>> | undefined, key: string): T | undefined => (record && Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined);

function hasType(node: JsonNode, type: CodeEditorJsonType): boolean {
    return type === 'integer' ? node.type === 'number' && Number.isInteger(node.value) : node.type === type;
}

function toValue(node: JsonNode | null): unknown {
    switch (node?.type) {
        case 'object':
            return Object.fromEntries(node.properties!.map((property) => [property.key, toValue(property.value)]));
        case 'array':
            return node.items!.map(toValue);
        default:
            return node?.value;
    }
}

/** Text of a value that does not depend on the order of its properties. */
function canonical(value: unknown): string {
    if (Array.isArray(value)) {
        return `[${value.map(canonical).join(',')}]`;
    }
    if (value && typeof value === 'object') {
        return `{${Object.entries(value)
            .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
            .map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`)
            .join(',')}}`;
    }
    return JSON.stringify(value) ?? 'undefined';
}

const patterns = new Map<string, RegExp | null>();

function patternOf(source: string): RegExp | null {
    let pattern = patterns.get(source);
    if (pattern === undefined) {
        pattern = null;
        for (const flags of ['u', '']) {
            try {
                pattern = new RegExp(source, flags);
                break;
            } catch {
                // an invalid pattern is ignored
            }
        }
        patterns.set(source, pattern);
    }
    return pattern;
}

function checkSchema(node: JsonNode, schema: CodeEditorJsonSchema, name: string, issues: JsonIssue[]): void {
    if (issues.length >= MAX_ISSUES || node.type === 'unknown') {
        return;
    }
    const report = (label: keyof CodeEditorLabels, params: Record<string, unknown>, at: { from: number; to: number } = node) => issues.push({ from: at.from, to: at.to, severity: 'warning', label, params });

    const types = typesOf(schema);
    if (types.length && !types.some((type) => hasType(node, type))) {
        const label = types.length === 1 ? TYPE_LABELS[types[0]] : 'schemaTypes';
        if (label) {
            report(label, { 0: name, 1: types.join(', ') });
        }
        return;
    }
    if (Array.isArray(schema.enum)) {
        const value = canonical(toValue(node));
        if (!schema.enum.some((allowed) => canonical(allowed) === value)) {
            report('schemaEnum', { 0: name, 1: schema.enum.map((allowed) => JSON.stringify(allowed)).join(', ') });
            return;
        }
    }
    if (node.type === 'number') {
        const value = node.value as number;
        if (typeof schema.minimum === 'number' && value < schema.minimum) {
            report('schemaMinimum', { 0: name, 1: schema.minimum });
        } else if (typeof schema.maximum === 'number' && value > schema.maximum) {
            report('schemaMaximum', { 0: name, 1: schema.maximum });
        }
    } else if (node.type === 'string') {
        const value = node.value as string;
        const length = schema.minLength === undefined && schema.maxLength === undefined ? 0 : Array.from(value).length;
        if (typeof schema.minLength === 'number' && length < schema.minLength) {
            report('schemaMinLength', { name, count: schema.minLength });
        } else if (typeof schema.maxLength === 'number' && length > schema.maxLength) {
            report('schemaMaxLength', { name, count: schema.maxLength });
        } else if (typeof schema.pattern === 'string' && patternOf(schema.pattern)?.test(value) === false) {
            report('schemaPattern', { 0: name });
        }
    } else if (node.type === 'array' && isSchema(schema.items) && !Array.isArray(schema.items)) {
        node.items!.forEach((item, index) => checkSchema(item, schema.items!, `${name}[${index}]`, issues));
    } else if (node.type === 'object') {
        const present = new Set<string>();
        for (const property of node.properties!) {
            present.add(property.key);
            const known = own(schema.properties, property.key);
            if (!known && schema.additionalProperties === false) {
                report('schemaAdditional', { 0: property.key }, property);
                continue;
            }
            const child = known ?? schema.additionalProperties;
            if (property.value && isSchema(child)) {
                checkSchema(property.value, child, property.key, issues);
            }
        }
        for (const key of schema.required ?? []) {
            if (!present.has(key)) {
                report('schemaRequired', { 0: key }, { from: node.from, to: node.from + 1 });
            }
        }
    }
}

/** Problems of a JSON text, their messages in the language of the labels. */
export function jsonProblems(text: string, schema: CodeEditorJsonSchema | null | undefined, labels: CodeEditorLabels, locale = 'en'): Omit<CodeEditorProblem, 'line' | 'column'>[] {
    const parser = new JsonParser(text);
    const root = parser.parse();
    const issues = parser.issues;
    if (root && isSchema(schema)) {
        checkSchema(root, schema, 'JSON', issues);
    }
    return issues.map((issue) => ({ from: issue.from, to: issue.to, severity: issue.severity, message: formatMessage(labels[issue.label], issue.params, locale) })).sort((a, b) => a.from - b.from);
}

/**
 * Checks a JSON text as CodeEditor does, without the component: the validator of a form, or a check on the server. An empty text has no problem.
 * @param text - The JSON text.
 * @param schema - The subset of JSON Schema described by CodeEditorJsonSchema.
 * @param options - Texts of the messages, and the locale of their plurals. English by default.
 * @group Functions
 */
export function codeEditorJsonDiagnostics(text: string | null | undefined, schema?: CodeEditorJsonSchema | null, options: { labels?: Partial<CodeEditorLabels>; locale?: string } = {}): CodeEditorProblem[] {
    const source = text ?? '';
    let line = 1;
    let start = 0;
    return jsonProblems(source, schema, { ...CODEEDITOR_DEFAULT_LABELS, ...options.labels }, options.locale).map((problem) => {
        for (let next = source.indexOf('\n', start); next !== -1 && next < problem.from; next = source.indexOf('\n', start)) {
            line++;
            start = next + 1;
        }
        return { ...problem, line, column: problem.from - start + 1 };
    });
}

/**
 * Formats a JSON text: one member per line, indented. Numbers, texts and the order of the properties are kept as they are written. Returns null when the text is not valid JSON.
 * @param text - The JSON text.
 * @param tabSize - Number of spaces of an indentation.
 * @group Functions
 */
export function formatCodeEditorJson(text: string, tabSize = 2): string | null {
    try {
        JSON.parse(text);
    } catch {
        return null;
    }
    const tokens = tokenize(text);
    const unit = ' '.repeat(Math.max(0, tabSize));
    const parts: string[] = [];
    let depth = 0;
    tokens.forEach((token, index) => {
        switch (token.type) {
            case '{':
            case '[':
                parts.push(token.type);
                if (tokens[index + 1].type !== '}' && tokens[index + 1].type !== ']') {
                    parts.push('\n', unit.repeat(depth + 1));
                }
                depth++;
                break;
            case '}':
            case ']':
                depth--;
                if (tokens[index - 1].type !== '{' && tokens[index - 1].type !== '[') {
                    parts.push('\n', unit.repeat(depth));
                }
                parts.push(token.type);
                break;
            case ',':
                parts.push(',\n', unit.repeat(depth));
                break;
            case ':':
                parts.push(': ');
                break;
            default:
                parts.push(text.slice(token.from, token.to));
        }
    });
    // what follows the last token is only white space
    return parts.join('') + (text.includes('\n', tokens[tokens.length - 1].to) ? '\n' : '');
}

interface Frame {
    type: '{' | '[';
    key: string | null;
    expects: 'key' | 'colon' | 'value';
    keys: Set<string>;
}

export interface JsonCompletion {
    from: number;
    to: number;
    options: CodeEditorCompletion[];
}

const typeText = (schema: CodeEditorJsonSchema): string | undefined => {
    const types = typesOf(schema).map((type) => (type === 'array' && isSchema(schema.items) && typeof schema.items.type === 'string' ? `${schema.items.type}[]` : type));
    return types.join(' | ') || undefined;
};

/** The properties or the values that the schema allows at a place of the text, or null when it has nothing to say there. */
export function jsonCompletion(text: string, position: number, schema: CodeEditorJsonSchema | null | undefined): JsonCompletion | null {
    if (!isSchema(schema)) {
        return null;
    }
    const tokens = tokenize(text);
    const stack: Frame[] = [];
    let index = 0;
    let current: Token | null = null;
    const keyOf = (token: Token) => {
        const raw = text.slice(token.from, token.to);
        try {
            return token.closed ? String(JSON.parse(raw)) : raw.slice(1);
        } catch {
            return raw.slice(1, -1);
        }
    };
    for (; index < tokens.length; index++) {
        const token = tokens[index];
        if (token.from >= position) {
            break;
        }
        const inside = token.type === 'string' ? position < token.to || !token.closed : (token.type === 'unknown' || token.type === 'literal') && position <= token.to;
        if (inside) {
            current = token;
            break;
        }
        const frame = stack[stack.length - 1];
        if (token.type === '{' || token.type === '[') {
            stack.push({ type: token.type, key: null, expects: token.type === '{' ? 'key' : 'value', keys: new Set() });
        } else if (token.type === '}' || token.type === ']') {
            stack.pop();
            const parent = stack[stack.length - 1];
            if (parent) {
                parent.expects = 'colon';
            }
        } else if (!frame) {
            continue;
        } else if (token.type === ',') {
            frame.expects = frame.type === '{' ? 'key' : 'value';
        } else if (token.type === ':') {
            frame.expects = 'value';
        } else if (frame.expects === 'key' && token.type === 'string') {
            frame.key = keyOf(token);
            frame.keys.add(frame.key);
            frame.expects = 'colon';
        } else {
            frame.expects = 'colon';
        }
    }

    const frame = stack[stack.length - 1];
    if (!frame || frame.expects === 'colon') {
        return null;
    }
    let target: CodeEditorJsonSchema | undefined = schema;
    for (const level of frame.expects === 'key' ? stack.slice(0, -1) : stack) {
        const child: unknown = level.type === '[' ? target?.items : (own(target?.properties, level.key ?? '') ?? target?.additionalProperties);
        target = isSchema(child) && !Array.isArray(child) ? child : undefined;
    }
    if (!target) {
        return null;
    }
    const from = current?.from ?? position;
    // an unclosed text runs to the end of its line: only what is before the caret is replaced
    const to = current && current.closed ? current.to : position;

    if (frame.expects === 'key') {
        // the properties after the caret are not proposed again
        const rest = index + (current ? 1 : 0);
        let depth = 0;
        for (let i = rest; i < tokens.length && depth >= 0; i++) {
            const token = tokens[i];
            if (token.type === '{' || token.type === '[') {
                depth++;
            } else if (token.type === '}' || token.type === ']') {
                depth--;
            } else if (depth === 0 && token.type === 'string' && tokens[i + 1]?.type === ':') {
                frame.keys.add(keyOf(token));
            }
        }
        const colon = tokens[rest]?.type === ':';
        const required = new Set(target.required);
        const options = Object.entries(target.properties ?? {})
            .filter(([key]) => !frame.keys.has(key))
            .map(([key, property]): CodeEditorCompletion => {
                const label = JSON.stringify(key);
                return { label, detail: typeText(property), info: property.description, insert: colon ? label : `${label}: `, type: 'property', boost: required.has(key) ? 1 : 0 };
            });
        return options.length ? { from, to, options } : null;
    }

    const types = typesOf(target);
    const values = Array.isArray(target.enum) ? target.enum : [...(types.includes('boolean') ? [true, false] : []), ...(types.includes('null') ? [null] : [])];
    return values.length ? { from, to, options: values.map((value) => ({ label: JSON.stringify(value), type: 'constant' })) } : null;
}
