import type { JsonViewerParseError, JsonViewerPathFormat, JsonViewerValueType } from '@exhaustive-ui/core/types/jsonviewer';

/**
 * Type of a value, as shown by the JsonViewer. An object found among its own ancestors is `circular`.
 * @group Functions
 */
export function jsonViewerTypeOf(value: unknown, ancestors?: readonly unknown[]): JsonViewerValueType {
    if (value === null) {
        return 'null';
    }
    switch (typeof value) {
        case 'string':
            return 'string';
        case 'number':
            return 'number';
        case 'boolean':
            return 'boolean';
        case 'bigint':
            return 'bigint';
        case 'undefined':
            return 'undefined';
        case 'function':
            return 'function';
        case 'symbol':
            return 'undefined';
    }
    if (value instanceof Date) {
        return 'date';
    }
    if (ancestors?.includes(value)) {
        return 'circular';
    }
    return Array.isArray(value) ? 'array' : 'object';
}

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/**
 * Escapes a key for a JSON Pointer (RFC 6901).
 * @group Functions
 */
export function escapeJsonPointerSegment(key: string | number): string {
    return String(key).replace(/~/g, '~0').replace(/\//g, '~1');
}

/**
 * Formats the keys from the root to a value as a path: `$.users[2].email` (jsonpath), `users.2.email` (dot) or `/users/2/email` (pointer).
 * @group Functions
 */
export function formatJsonViewerPath(segments: readonly (string | number)[], format: JsonViewerPathFormat = 'jsonpath'): string {
    switch (format) {
        case 'pointer':
            return segments.map((segment) => '/' + escapeJsonPointerSegment(segment)).join('');
        case 'dot':
            return segments.map(String).join('.');
        default:
            return segments.reduce<string>((path, segment) => {
                if (typeof segment === 'number') {
                    return `${path}[${segment}]`;
                }
                return IDENTIFIER.test(segment) ? `${path}.${segment}` : `${path}['${segment.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}']`;
            }, '$');
    }
}

/**
 * Splits the children from start to end, both included, into groups of at most pageSize children, or groups of groups for the very large ones.
 * Returns null when they fit in one page.
 * @group Functions
 */
export function jsonViewerRanges(start: number, end: number, pageSize: number): [number, number][] | null {
    const count = end - start + 1;
    const page = Math.max(2, Math.floor(pageSize) || 100);
    if (count <= page) {
        return null;
    }
    let size = page;
    while (Math.ceil(count / size) > page) {
        size *= page;
    }
    const ranges: [number, number][] = [];
    for (let from = start; from <= end; from += size) {
        ranges.push([from, Math.min(from + size - 1, end)]);
    }
    return ranges;
}

/**
 * Converts a value to the text copied by the copy value button: strings as they are, objects and arrays as indented JSON with `[Circular]` in place of circular references.
 * @group Functions
 */
export function stringifyJsonViewerValue(value: unknown, space: number = 2, circular: string = '[Circular]'): string {
    if (typeof value === 'string') {
        return value;
    }
    if (typeof value === 'bigint') {
        return value.toString();
    }
    if (value === undefined || typeof value === 'function' || typeof value === 'symbol') {
        return String(value);
    }
    const ancestors: unknown[] = [];
    try {
        return (
            JSON.stringify(
                value,
                function (this: unknown, _key: string, current: unknown) {
                    if (typeof current === 'bigint') {
                        return current.toString();
                    }
                    if (current === null || typeof current !== 'object') {
                        return current;
                    }
                    while (ancestors.length && ancestors[ancestors.length - 1] !== this) {
                        ancestors.pop();
                    }
                    if (ancestors.includes(current)) {
                        return circular;
                    }
                    ancestors.push(current);
                    return current;
                },
                space
            ) ?? String(value)
        );
    } catch {
        return String(value);
    }
}

const JSON_NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;

/**
 * Index of the first character of a JSON text that is not valid, -1 when the text is valid or too deep to check.
 * Used when the browser does not tell where JSON.parse failed.
 * @group Functions
 */
export function findJsonErrorPosition(text: string): number {
    let index = 0;
    const fail = (): never => {
        throw index;
    };
    const space = () => {
        while (index < text.length && (text[index] === ' ' || text[index] === '\t' || text[index] === '\n' || text[index] === '\r')) {
            index++;
        }
    };
    const string = () => {
        index++;
        while (index < text.length) {
            const char = text[index];
            if (char === '"') {
                index++;
                return;
            }
            if (char === '\\') {
                const next = text[index + 1];
                if (next !== undefined && '"\\/bfnrt'.includes(next)) {
                    index += 2;
                } else if (next === 'u' && /^[0-9a-fA-F]{4}$/.test(text.slice(index + 2, index + 6))) {
                    index += 6;
                } else {
                    index++;
                    fail();
                }
                continue;
            }
            if (char < ' ') {
                fail();
            }
            index++;
        }
        fail();
    };
    const value = (): void => {
        space();
        const char = text[index];
        if (char === '{' || char === '[') {
            const close = char === '{' ? '}' : ']';
            index++;
            space();
            if (text[index] === close) {
                index++;
                return;
            }
            for (;;) {
                if (close === '}') {
                    space();
                    if (text[index] !== '"') {
                        fail();
                    }
                    string();
                    space();
                    if (text[index] !== ':') {
                        fail();
                    }
                    index++;
                }
                value();
                space();
                if (text[index] === ',') {
                    index++;
                    continue;
                }
                if (text[index] === close) {
                    index++;
                    return;
                }
                fail();
            }
        }
        if (char === '"') {
            return string();
        }
        JSON_NUMBER.lastIndex = index;
        const number = JSON_NUMBER.exec(text);
        if (number && number[0].length) {
            index += number[0].length;
            return;
        }
        for (const word of ['true', 'false', 'null']) {
            if (text.startsWith(word, index)) {
                index += word.length;
                return;
            }
        }
        fail();
    };
    try {
        value();
        space();
        if (index < text.length) {
            fail();
        }
        return -1;
    } catch (error) {
        return typeof error === 'number' ? error : -1;
    }
}

/**
 * Parses a JSON text, giving the line, column and text of the line of the error when it is not valid.
 * @group Functions
 */
export function parseJsonViewerText(text: string): { value: unknown; error: null } | { value: undefined; error: JsonViewerParseError } {
    try {
        return { value: JSON.parse(text), error: null };
    } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        let position: number | null = null;
        let line: number | null = null;
        let column: number | null = null;
        const positionMatch = /position (\d+)/i.exec(message);
        const lineMatch = /line (\d+) column (\d+)/i.exec(message);
        if (positionMatch) {
            position = Number(positionMatch[1]);
        }
        if (lineMatch) {
            line = Number(lineMatch[1]);
            column = Number(lineMatch[2]);
        }
        if (position === null && line === null) {
            const found = findJsonErrorPosition(text);
            position = found >= 0 ? found : /end of (json )?(input|data)/i.test(message) ? text.length : null;
        }
        const lines = text.split('\n');
        if (position !== null && line === null) {
            const before = text.slice(0, position).split('\n');
            line = before.length;
            column = before[before.length - 1].length + 1;
        } else if (line !== null && position === null) {
            position = lines.slice(0, line - 1).reduce((sum, current) => sum + current.length + 1, 0) + (column ?? 1) - 1;
        }
        const excerpt = line !== null && lines[line - 1] !== undefined ? lines[line - 1] : null;
        return { value: undefined, error: { message, position, line, column, excerpt } };
    }
}

/**
 * Splits a text into the parts that match a query, ignoring case, and the parts that do not.
 * @group Functions
 */
export function splitJsonViewerMatches(text: string, query: string): { text: string; match: boolean }[] {
    if (!query) {
        return [{ text, match: false }];
    }
    const lower = text.toLowerCase();
    const parts: { text: string; match: boolean }[] = [];
    let from = 0;
    let index = lower.indexOf(query);
    while (index !== -1) {
        if (index > from) {
            parts.push({ text: text.slice(from, index), match: false });
        }
        parts.push({ text: text.slice(index, index + query.length), match: true });
        from = index + query.length;
        index = lower.indexOf(query, from);
    }
    if (from < text.length) {
        parts.push({ text: text.slice(from), match: false });
    }
    return parts;
}
