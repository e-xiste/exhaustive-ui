// Structure checks of the locale files against en.json: same key tree, same value types and
// array lengths, same placeholders, valid ICU messages with the plural categories of the language,
// no empty text, no text left in English.
//
//   node scripts/i18n-locale/validate.mjs [lang...]   -> lists the problems, exits 1 if any
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES, localeCodes, readLocale } from './locale-files.mjs';

const PLURAL_CATEGORIES = new Set(['zero', 'one', 'two', 'few', 'many', 'other']);

/** Keys whose value may equal English in every language: formats, codes and units. */
const NEUTRAL_KEYS = new Set(['dateFormat', 'firstDayOfWeek', 'fileSizeTypes', 'am', 'pm']);

/** Per language, the keys whose text is the same as in English on purpose (loanwords, brand names...). */
export const SAME_AS_ENGLISH_FILE = path.join(LOCALES, '../test/same-as-english.json');

/**
 * Parses a message in the syntax of `formatMessage`: `{name}`, `{name, number}`, and
 * `{name, plural|selectordinal|select, [offset:n] selector {message} ...}` with `#` in plural branches.
 * Returns the arguments ({ name, kind, selectors? }) in order of appearance, and the syntax errors.
 */
export function parseMessage(text) {
    const args = [];
    const errors = [];

    const closing = (start) => {
        let depth = 0;
        for (let i = start; i < text.length; i++) {
            if (text[i] === '{') depth++;
            else if (text[i] === '}' && --depth === 0) return i;
        }
        return -1;
    };

    const parseRange = (start, end) => {
        let i = start;
        while (i < end) {
            if (text[i] === '}') {
                errors.push(`unexpected "}" at ${i}`);
                i++;
                continue;
            }
            if (text[i] !== '{') {
                i++;
                continue;
            }
            const close = closing(i);
            if (close < 0 || close > end) {
                errors.push(`unclosed "{" at ${i}`);
                return;
            }
            parseArgument(i + 1, close);
            i = close + 1;
        }
    };

    const parseArgument = (start, end) => {
        const body = text.slice(start, end);
        const comma = body.indexOf(',');
        if (comma < 0) {
            const name = body.trim();
            if (!/^[\w.]+$/.test(name)) errors.push(`invalid placeholder "{${body}}"`);
            args.push({ name, kind: 'simple' });
            return;
        }
        const name = body.slice(0, comma).trim();
        const rest = body.slice(comma + 1);
        const second = rest.indexOf(',');
        const kind = (second < 0 ? rest : rest.slice(0, second)).trim();
        if (!/^[\w.]+$/.test(name)) errors.push(`invalid argument name "${name}"`);
        if (kind === 'number') {
            args.push({ name, kind });
            return;
        }
        if (kind !== 'plural' && kind !== 'selectordinal' && kind !== 'select') {
            errors.push(`unknown argument type "${kind}" in "{${body}}"`);
            return;
        }
        if (second < 0) {
            errors.push(`${kind} without options in "{${body}}"`);
            return;
        }
        const selectors = [];
        let i = start + comma + 1 + second + 1;
        const offset = /^\s*offset:\d+/.exec(text.slice(i, end));
        if (offset && kind !== 'select') i += offset[0].length;
        while (i < end) {
            while (i < end && /\s/.test(text[i])) i++;
            if (i >= end) break;
            const open = text.indexOf('{', i);
            if (open < 0 || open > end) {
                errors.push(`text outside of a branch in "{${body}}"`);
                break;
            }
            const selector = text.slice(i, open).trim();
            const close = closing(open);
            if (!selector || close < 0 || close > end) {
                errors.push(`malformed branch in "{${body}}"`);
                break;
            }
            if (/\s/.test(selector)) errors.push(`text outside of a branch before "${selector.split(/\s+/).pop()}" in "{${body}}"`);
            selectors.push(selector.split(/\s+/).pop());
            parseRange(open + 1, close);
            i = close + 1;
        }
        args.push({ name, kind, selectors });
    };

    parseRange(0, text.length);
    return { args, errors };
}

/** `name:kind` of every argument, sorted and unique: the signature to compare with English. */
export function signature(text) {
    return [...new Set(parseMessage(text).args.map((arg) => `${arg.name}:${arg.kind}`))].sort();
}

/** Plural categories that a language uses, or null when the runtime has no rules for it. */
export function pluralCategories(lang, type = 'cardinal') {
    const supported = Intl.PluralRules.supportedLocalesOf([lang]).length ? lang : Intl.PluralRules.supportedLocalesOf([lang.split('-')[0]])[0];
    return supported ? new Intl.PluralRules(supported, { type }).resolvedOptions().pluralCategories : null;
}

const isGroup = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const kindOf = (value) => (Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value);
const hasWords = (text) => /\p{L}{2,}/u.test(text.replace(/\{[^{}]*\}/g, ''));

/** Problems of the messages of a language, as `path: description` lines. */
export function validateLocale(lang, messages, english, sameAsEnglish = []) {
    const problems = [];
    const allowed = new Set(sameAsEnglish);
    const isEnglish = lang === 'en' || lang.startsWith('en-');
    const cardinal = pluralCategories(lang, 'cardinal');
    const ordinal = pluralCategories(lang, 'ordinal');

    const checkText = (at, text, reference, compareWithEnglish = true) => {
        if (text.trim() === '') return problems.push(`${at}: empty text`);
        const parsed = parseMessage(text);
        for (const error of parsed.errors) problems.push(`${at}: ${error}`);
        const expected = signature(reference).join(', ');
        const actual = signature(text).join(', ');
        if (expected !== actual) problems.push(`${at}: placeholders [${actual}] instead of [${expected}] as in English`);
        for (const arg of parsed.args) {
            if (arg.kind !== 'plural' && arg.kind !== 'selectordinal') continue;
            const categories = arg.kind === 'plural' ? cardinal : ordinal;
            const named = arg.selectors.filter((selector) => !selector.startsWith('='));
            if (!named.includes('other')) problems.push(`${at}: plural "${arg.name}" has no "other" branch`);
            for (const selector of arg.selectors) {
                if (selector.startsWith('=') ? !/^=\d+$/.test(selector) : !PLURAL_CATEGORIES.has(selector)) problems.push(`${at}: unknown plural selector "${selector}"`);
                else if (categories && !selector.startsWith('=') && !categories.includes(selector)) problems.push(`${at}: plural category "${selector}" is not used in ${lang} (${categories.join(', ')})`);
            }
            // A plural with the `other` branch only is the same text for every count: valid in every language.
            if (named.length > 1) for (const category of categories ?? []) if (!named.includes(category)) problems.push(`${at}: plural "${arg.name}" misses the "${category}" branch required in ${lang}`);
        }
        if (compareWithEnglish && !isEnglish && text === reference && hasWords(text) && !NEUTRAL_KEYS.has(at.replace(/\[\d+\]$/, '')) && !allowed.has(at)) problems.push(`${at}: same text as English ("${text}")`);
    };

    const visit = (value, reference, prefix) => {
        for (const key of Object.keys(reference)) {
            const at = prefix ? `${prefix}.${key}` : key;
            if (!(key in value)) {
                problems.push(`${at}: missing`);
                continue;
            }
            const item = value[key];
            const expected = reference[key];
            if (kindOf(item) !== kindOf(expected)) {
                problems.push(`${at}: ${kindOf(item)} instead of ${kindOf(expected)}`);
                continue;
            }
            if (isGroup(expected)) visit(item, expected, at);
            else if (Array.isArray(expected)) {
                if (item.length !== expected.length) problems.push(`${at}: ${item.length} items instead of ${expected.length}`);
                // Names of days and months often match English one by one: only a whole list left in English is reported.
                item.forEach((text, index) => (typeof text === 'string' ? checkText(`${at}[${index}]`, text, expected[index] ?? '', false) : problems.push(`${at}[${index}]: not a string`)));
                if (!isEnglish && !NEUTRAL_KEYS.has(at) && !allowed.has(at) && JSON.stringify(item) === JSON.stringify(expected)) problems.push(`${at}: same list as English`);
            } else if (typeof expected === 'string') checkText(at, item, expected);
        }
        for (const key of Object.keys(value)) if (!(key in reference)) problems.push(`${prefix ? `${prefix}.${key}` : key}: unknown key, not in en.json`);
    };

    visit(messages, english, '');
    // dateFormat is a DatePicker pattern (d, dd, o, oo, D, DD, m, mm, M, MM, y, yy, 'literal'), not a text to translate.
    if (typeof messages.dateFormat === 'string' && /[^dmyoDM\s/.,\-]/.test(messages.dateFormat.replace(/'[^']*'/g, ''))) problems.push(`dateFormat: "${messages.dateFormat}" is not a DatePicker pattern such as dd/mm/yy`);
    for (const key of allowed) if (!lookup(messages, key)) problems.push(`${key}: listed in same-as-english.json but not a key`);
    return problems;
}

function lookup(messages, at) {
    return at.split('.').reduce((value, key) => (value == null ? undefined : value[key.replace(/\[\d+\]$/, '')]), messages) !== undefined;
}

/** The per-language exceptions of the "same text as English" check. */
export function readSameAsEnglish() {
    return fs.existsSync(SAME_AS_ENGLISH_FILE) ? JSON.parse(fs.readFileSync(SAME_AS_ENGLISH_FILE, 'utf8')) : {};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const english = readLocale('en');
    const same = readSameAsEnglish();
    const langs = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
    let total = 0;
    for (const lang of langs.length ? langs : localeCodes()) {
        const problems = validateLocale(lang, readLocale(lang), english, same[lang]);
        total += problems.length;
        if (process.argv.includes('--summary')) console.log(`${lang}: ${problems.length} problems`);
        else for (const problem of problems) console.log(`${lang} ${problem}`);
    }
    if (total) process.exit(1);
}
