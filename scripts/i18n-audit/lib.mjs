// Shared helpers of the i18n audit scripts: paths, TypeScript parsing, and the English
// texts of the library (the global translation defaults and the *_LABELS constants).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
export const ts = require('typescript');

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const CORE = path.join(ROOT, 'packages/core/src');
export const STYLES = path.join(ROOT, 'packages/styles/src');
export const LOCALES = path.join(ROOT, 'packages/locale/src');

/** Folders of packages/core/src that hold no component of their own (infrastructure). */
export const INFRA_FOLDERS = new Set(['api', 'config', 'types', 'utils', 'base', 'basecomponent', 'baseeditableholder', 'baseinput', 'basemodelholder', 'bind', 'classnames', 'dom', 'usestyle', 'passthrough', 'ts-helpers', 'icons']);

/**
 * Sections of the global `Translation` whose English defaults live in a component constant,
 * not in exhaustive.ts. Keep in step with the components that merge these sections.
 */
export const SECTION_CONSTANTS = {
    datePresets: 'DATE_PRESETS_DEFAULT_TRANSLATION',
    formErrors: 'FORMFIELD_DEFAULT_MESSAGES',
    imageEditor: 'IMAGEEDITOR_DEFAULT_LABELS',
    fileManager: 'FILEMANAGER_DEFAULT_LABELS',
    mediaPlayer: 'MEDIAPLAYER_DEFAULT_LABELS',
    formRenderer: 'FORMRENDERER_DEFAULT_LABELS',
    formBuilder: 'FORMBUILDER_DEFAULT_LABELS',
    cookieConsent: 'COOKIECONSENT_DEFAULT_LABELS',
    emojiPicker: 'EMOJIPICKER_DEFAULT_LABELS',
    keyNames: 'DEFAULT_KEY_NAMES'
};

/** Names of constants that hold default user-visible texts. */
export const TEXT_CONSTANT_NAME = /(LABELS|MESSAGES|TRANSLATION|ARIA_DEFAULTS|DAY_NAMES|MONTH_NAMES|KEY_NAMES|INSTRUCTIONS)$/;

/** `--name value` command-line options. */
export function parseArgs(argv = process.argv.slice(2)) {
    const args = {};
    for (let i = 0; i < argv.length; i++) {
        if (!argv[i].startsWith('--')) continue;
        const name = argv[i].slice(2);
        const next = argv[i + 1];
        args[name] = next === undefined || next.startsWith('--') ? true : (i++, next);
    }
    return args;
}

/** Directory of the generated JSON files: --out-dir, or I18N_AUDIT_OUT, or the system temp directory. */
export function outDir(args) {
    const dir = path.resolve(args['out-dir'] ?? process.env.I18N_AUDIT_OUT ?? path.join(os.tmpdir(), 'i18n-audit'));
    fs.mkdirSync(dir, { recursive: true });
    return dir;
}

export function writeJson(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

export const rel = (file) => path.relative(ROOT, file);

export function parse(file) {
    return ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
}

export const lineOf = (sf, pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;

export function walk(node, visit) {
    visit(node);
    ts.forEachChild(node, (child) => walk(child, visit));
}

/** Source files of a folder, recursively, without tests, specs and stories. */
export function sourceFiles(dir) {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...sourceFiles(full));
        else if (/\.ts$/.test(entry.name) && !/\.(test|spec|stories)\.ts$|\.d\.ts$/.test(entry.name) && entry.name !== 'test-setup.ts') out.push(full);
    }
    return out;
}

/** Removes `as X`, `satisfies X`, parentheses and `Object.freeze(...)` around an expression. */
export function unwrap(node) {
    while (node) {
        if (ts.isAsExpression(node) || ts.isSatisfiesExpression?.(node) || ts.isParenthesizedExpression(node) || ts.isTypeAssertionExpression?.(node)) node = node.expression;
        else if (ts.isCallExpression(node) && node.expression.getText() === 'Object.freeze' && node.arguments.length === 1) node = node.arguments[0];
        else return node;
    }
    return node;
}

/** Literal value of an expression (strings, numbers, arrays, objects), or undefined when it is not a literal. */
export function literalValue(node) {
    node = unwrap(node);
    if (!node) return undefined;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
    if (ts.isNumericLiteral(node)) return Number(node.text);
    if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
    if (ts.isArrayLiteralExpression(node)) {
        const values = node.elements.map(literalValue);
        return values.every((value) => value !== undefined) ? values : undefined;
    }
    if (ts.isObjectLiteralExpression(node)) {
        const out = {};
        for (const prop of node.properties) {
            if (!ts.isPropertyAssignment(prop)) continue;
            const key = prop.name.text ?? prop.name.getText().replace(/^['"]|['"]$/g, '');
            const value = literalValue(prop.initializer);
            if (value !== undefined) out[key] = value;
        }
        return out;
    }
    return undefined;
}

/** English defaults of the global translation: the `translation` field of the Exhaustive config class. */
export function englishTranslation() {
    const sf = parse(path.join(CORE, 'config/exhaustive.ts'));
    let value;
    walk(sf, (node) => {
        if (!value && ts.isPropertyDeclaration(node) && node.name.getText() === 'translation' && node.initializer) value = literalValue(node.initializer);
    });
    return value;
}

/** `TranslationKeys.FOO` -> 'foo'. */
export function translationKeyConstants() {
    const sf = parse(path.join(CORE, 'api/translationkeys.ts'));
    const map = {};
    walk(sf, (node) => {
        if (ts.isPropertyDeclaration(node) && node.initializer && ts.isStringLiteral(node.initializer)) map[node.name.getText()] = node.initializer.text;
    });
    return map;
}

/**
 * Shape of the `Translation` interface: { interfaceName: { member: type } } where type is
 * 'string', 'string[]', 'number', 'index' ({ [key: string]: string }) or another interface name.
 */
export function translationShape() {
    const sf = parse(path.join(CORE, 'api/translation.ts'));
    const shape = {};
    for (const statement of sf.statements) {
        if (!ts.isInterfaceDeclaration(statement)) continue;
        const members = {};
        for (const member of statement.members) {
            if (!ts.isPropertySignature(member) || !member.type) continue;
            const type = member.type.getText();
            members[member.name.getText()] = type.startsWith('{') ? 'index' : type.replace(/^Partial<(\w+)>$/, '$1');
        }
        shape[statement.name.text] = members;
    }
    return shape;
}

/** Every constant that holds default texts: { NAME: { file, line, value } }. */
export function textConstants() {
    const out = {};
    for (const file of sourceFiles(CORE)) {
        const sf = parse(file);
        for (const statement of sf.statements) {
            if (!ts.isVariableStatement(statement)) continue;
            for (const decl of statement.declarationList.declarations) {
                const name = decl.name.getText();
                if (!TEXT_CONSTANT_NAME.test(name) || !decl.initializer) continue;
                const value = literalValue(decl.initializer);
                if (value === undefined || typeof value !== 'object') continue;
                const strings = flattenStrings(value);
                if (!strings.length) continue;
                out[name] = { file: rel(file), line: lineOf(sf, decl.getStart()), exported: !!statement.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword), value };
            }
        }
    }
    return out;
}

/** [path, string] pairs of every string of a nested value. */
export function flattenStrings(value, prefix = '') {
    if (typeof value === 'string') return [[prefix, value]];
    if (Array.isArray(value)) return value.flatMap((item, index) => flattenStrings(item, `${prefix}[${index}]`));
    if (value && typeof value === 'object') return Object.entries(value).flatMap(([key, item]) => flattenStrings(item, prefix ? `${prefix}.${key}` : key));
    return [];
}

/** Placeholders of a message: {0}, {name}... sorted, unique. */
export const placeholders = (text) => [...new Set(String(text).match(/\{[\w.]+\}/g) ?? [])].sort();

/**
 * Every English default string of the library with where it comes from, for the runtime
 * crawl: Map<string, string[]> (string -> sources like 'translation.aria.close').
 */
export function englishStrings() {
    const map = new Map();
    const add = (text, source) => {
        if (typeof text !== 'string' || !/\p{L}/u.test(text)) return;
        if (!map.has(text)) map.set(text, []);
        map.get(text).push(source);
    };
    for (const [key, text] of flattenStrings(englishTranslation())) add(text, `translation.${key}`);
    for (const [name, constant] of Object.entries(textConstants())) for (const [key, text] of flattenStrings(constant.value)) add(text, `${name}.${key}`);
    return map;
}
