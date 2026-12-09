// Builds the complete English translation from the defaults of the code: the `translation` field
// of the Exhaustive config class (flat keys and `aria`), then one section per component, read
// from the constant that the component passes to `injectLabels('<section>', CONSTANT, ...)`.
// Values are read from the TypeScript sources (object literals of strings, arrays and nested
// groups); anything else fails loudly so that a default is never dropped in silence.
import fs from 'node:fs';
import path from 'node:path';
import { CORE, parse, rel, sourceFiles, translationShape, ts, walk } from '../i18n-audit/lib.mjs';

/** Sections whose defaults are not passed to `injectLabels`: the constants, merged in this order. */
export const EXTRA_SECTIONS = {
    datePresets: ['DATE_PRESETS_DEFAULT_TRANSLATION'],
    formErrors: ['FORMFIELD_DEFAULT_MESSAGES', 'FORMRENDERER_DEFAULT_MESSAGES']
};

/** Removes `as X`, `satisfies X`, parentheses and `Object.freeze(...)` around an expression. */
function unwrap(node) {
    for (;;) {
        if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node) || ts.isTypeAssertionExpression(node)) node = node.expression;
        else if (ts.isCallExpression(node) && node.expression.getText() === 'Object.freeze' && node.arguments.length === 1) node = node.arguments[0];
        else return node;
    }
}

/** Every top-level `const` of the core sources: { NAME: { node, file } }. */
function constants() {
    const out = {};
    for (const file of sourceFiles(CORE)) {
        const sf = parse(file);
        for (const statement of sf.statements) {
            if (!ts.isVariableStatement(statement)) continue;
            for (const decl of statement.declarationList.declarations) {
                if (ts.isIdentifier(decl.name) && decl.initializer) out[decl.name.text] = { node: decl.initializer, file };
            }
        }
    }
    return out;
}

/** Value of a literal expression; identifiers and spreads are resolved through `consts`. Throws on anything else. */
function evaluate(node, consts, where) {
    node = unwrap(node);
    const fail = () => {
        const sf = node.getSourceFile();
        throw new Error(`${where}: unsupported expression \`${node.getText().slice(0, 80)}\` at ${rel(sf.fileName)}:${sf.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
    };
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
    if (ts.isNumericLiteral(node)) return Number(node.text);
    if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand)) return -Number(node.operand.text);
    if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
    if (ts.isIdentifier(node)) {
        const target = consts[node.text];
        if (!target) fail();
        return evaluate(target.node, consts, where);
    }
    if (ts.isArrayLiteralExpression(node)) {
        return node.elements.flatMap((element) => (ts.isSpreadElement(element) ? evaluate(element.expression, consts, where) : [evaluate(element, consts, where)]));
    }
    if (ts.isObjectLiteralExpression(node)) {
        const out = {};
        for (const prop of node.properties) {
            if (ts.isSpreadAssignment(prop)) Object.assign(out, evaluate(prop.expression, consts, where));
            else if (ts.isPropertyAssignment(prop)) {
                if (ts.isComputedPropertyName(prop.name)) fail();
                out[prop.name.text] = evaluate(prop.initializer, consts, where);
            } else if (ts.isShorthandPropertyAssignment(prop)) out[prop.name.text] = evaluate(prop.name, consts, where);
            else fail();
        }
        return out;
    }
    fail();
}

/** Section -> names of the constants of its English defaults, from the `injectLabels` calls of the components. */
export function sectionConstants() {
    const sections = new Map();
    const add = (section, name, file) => {
        const names = sections.get(section) ?? [];
        if (names.length && !names.includes(name)) throw new Error(`Section ${section} has two default constants: ${names[0]} and ${name} (${rel(file)})`);
        sections.set(section, [name]);
    };
    for (const file of sourceFiles(CORE)) {
        const text = fs.readFileSync(file, 'utf8');
        if (!text.includes('injectLabels')) continue;
        const sf = parse(file);
        walk(sf, (node) => {
            if (!ts.isCallExpression(node) || node.expression.getText() !== 'injectLabels' || node.arguments.length < 2) return;
            const [key, defaults] = node.arguments;
            if (!ts.isStringLiteral(key)) throw new Error(`injectLabels with a computed section in ${rel(file)}`);
            const value = unwrap(defaults);
            if (ts.isIdentifier(value)) return add(key.text, value.text, file);
            // `injectLabels('section', {}, labels)` merged over the defaults later on: the *_DEFAULT_LABELS constant of the file.
            const own = sf.statements
                .filter(ts.isVariableStatement)
                .flatMap((statement) => statement.declarationList.declarations)
                .map((decl) => decl.name.getText())
                .filter((name) => /_DEFAULT_LABELS$/.test(name));
            if (own.length !== 1) throw new Error(`Cannot tell the default labels of section ${key.text} in ${rel(file)}`);
            add(key.text, own[0], file);
        });
    }
    for (const [section, names] of Object.entries(EXTRA_SECTIONS)) sections.set(section, names);
    return sections;
}

/** The `translation` field of the Exhaustive config class. */
function globalDefaults(consts) {
    const sf = parse(path.join(CORE, 'config/exhaustive.ts'));
    let value;
    walk(sf, (node) => {
        if (value === undefined && ts.isPropertyDeclaration(node) && node.name.getText() === 'translation' && node.initializer) value = evaluate(node.initializer, consts, 'Exhaustive.translation');
    });
    if (!value) throw new Error('No translation field in config/exhaustive.ts');
    return value;
}

/**
 * The complete English translation. Sections follow the order of the `Translation` interface.
 * Throws when a section of the interface has no defaults, or a default section is not declared.
 */
export function buildEnglish() {
    const consts = constants();
    const english = globalDefaults(consts);
    const sections = sectionConstants();
    const shape = translationShape().Translation;
    const declared = new Set(Object.keys(shape));
    for (const section of sections.keys()) if (!declared.has(section)) throw new Error(`Section ${section} is read by a component but not declared in Translation`);
    for (const [member, type] of Object.entries(shape)) {
        const isSection = type === 'index' || type === 'TranslationSection' || /Translation$/.test(type);
        if (!isSection) continue;
        if (!sections.has(member)) throw new Error(`Section ${member} of Translation has no English defaults`);
        const value = {};
        for (const name of sections.get(member)) {
            if (!consts[name]) throw new Error(`Constant ${name} of section ${member} not found`);
            Object.assign(value, evaluate(consts[name].node, consts, name));
        }
        english[member] = value;
    }
    // Order of the code, with the flat keys first, then `aria`, then the sections.
    const { aria, ...rest } = english;
    const flat = Object.fromEntries(Object.entries(rest).filter(([, value]) => typeof value !== 'object' || Array.isArray(value)));
    const nested = Object.fromEntries(Object.entries(rest).filter(([, value]) => typeof value === 'object' && !Array.isArray(value)));
    return { ...flat, aria, ...nested };
}
