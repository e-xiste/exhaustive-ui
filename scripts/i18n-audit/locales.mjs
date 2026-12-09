// Audit of packages/locale/src/*.json against the `Translation` interface and the English
// defaults (exhaustive.ts, plus the component constants of the sections listed in lib.mjs):
// missing and unknown keys, placeholder mismatches, values left in English, empty values.
//
//   node scripts/i18n-audit/locales.mjs [--out-dir dir]   -> <dir>/locales.json
import fs from 'node:fs';
import path from 'node:path';
import { LOCALES, SECTION_CONSTANTS, englishTranslation, outDir, parseArgs, placeholders, textConstants, translationShape, writeJson } from './lib.mjs';

const args = parseArgs();
const OUT = outDir(args);

const SHAPE = translationShape();
const constants = textConstants();

// English reference: the global defaults, completed with the sections kept in component constants.
const english = englishTranslation();
for (const [section, name] of Object.entries(SECTION_CONSTANTS)) english[section] ??= constants[name]?.value ?? {};

/** Expected leaves: Map<path, type> from the interface, the keys of index sections taken from English. */
function expectedLeaves() {
    const leaves = new Map();
    const visit = (interfaceName, prefix, englishValue) => {
        for (const [key, type] of Object.entries(SHAPE[interfaceName])) {
            const at = prefix ? `${prefix}.${key}` : key;
            if (SHAPE[type]) visit(type, at, englishValue?.[key]);
            else if (type === 'index') for (const sub of Object.keys(englishValue?.[key] ?? {})) leaves.set(`${at}.${sub}`, 'string');
            else leaves.set(at, type);
        }
    };
    visit('Translation', '', english);
    return leaves;
}

/** Leaves of a value: Map<path, value>; arrays are leaves. */
function leavesOf(value, prefix = '', out = new Map()) {
    for (const [key, item] of Object.entries(value ?? {})) {
        const at = prefix ? `${prefix}.${key}` : key;
        if (item && typeof item === 'object' && !Array.isArray(item)) leavesOf(item, at, out);
        else out.set(at, item);
    }
    return out;
}

const expected = expectedLeaves();
const englishLeaves = leavesOf(english);

// Keys of the interface without an English default, and English defaults outside the interface.
const interfaceWithoutEnglish = [...expected.keys()].filter((key) => !englishLeaves.has(key));
const englishOutsideInterface = [...englishLeaves.keys()].filter((key) => !expected.has(key));

const locales = [];
for (const file of fs
    .readdirSync(LOCALES)
    .filter((name) => name.endsWith('.json'))
    .sort()) {
    const json = JSON.parse(fs.readFileSync(path.join(LOCALES, file), 'utf8'));
    const code = Object.keys(json)[0];
    const leaves = leavesOf(json[code]);
    const entry = { file, code, keys: leaves.size, missing: [], missingSections: [], unknown: [], placeholderMismatch: [], sameAsEnglish: [], empty: [], typeMismatch: [] };
    for (const [key, type] of expected) {
        if (!leaves.has(key)) {
            entry.missing.push(key);
            continue;
        }
        const value = leaves.get(key);
        const actualType = Array.isArray(value) ? 'string[]' : typeof value;
        if (actualType !== type && !(type === 'string' && actualType === 'string')) entry.typeMismatch.push({ key, expected: type, actual: actualType });
        if (value === '' || (Array.isArray(value) && value.some((item) => item === ''))) entry.empty.push(key);
        const englishValue = englishLeaves.get(key);
        if (typeof value === 'string' && typeof englishValue === 'string') {
            const [a, b] = [placeholders(englishValue).join(' '), placeholders(value).join(' ')];
            if (a !== b) entry.placeholderMismatch.push({ key, english: englishValue, value });
            if (!code.startsWith('en') && value === englishValue && value.length > 3 && value.replace(/\{[\w.]+\}/g, '').trim()) entry.sameAsEnglish.push({ key, value });
        }
        if (Array.isArray(value) && Array.isArray(englishValue) && value.length !== englishValue.length) entry.typeMismatch.push({ key, expected: `${englishValue.length} items`, actual: `${value.length} items` });
    }
    for (const key of leaves.keys()) if (!expected.has(key)) entry.unknown.push(key);
    // Top-level sections absent as a whole, to keep the list short.
    for (const [key, type] of Object.entries(SHAPE.Translation)) if ((SHAPE[type] || type === 'index') && !(key in json[code])) entry.missingSections.push(key);
    locales.push(entry);
}

// Keys missing from every locale file.
const missingEverywhere = [...expected.keys()].filter((key) => locales.every((locale) => locale.missing.includes(key)));
const under = (key) => [...expected.keys()].filter((path) => path === key || path.startsWith(`${key}.`));
const topLevelMissingEverywhere = Object.keys(SHAPE.Translation).filter((key) => under(key).length && under(key).every((path) => missingEverywhere.includes(path)));
const ariaMissingEverywhere = missingEverywhere.filter((path) => path.startsWith('aria.'));

const summary = {
    locales: locales.length,
    expectedLeaves: expected.size,
    interfaceWithoutEnglish,
    englishOutsideInterface,
    missingEverywhere: missingEverywhere.length,
    topLevelMissingEverywhere,
    ariaMissingEverywhere,
    complete: locales.filter((locale) => !locale.missing.length).map((locale) => locale.code)
};

const file = path.join(OUT, 'locales.json');
writeJson(file, { generatedAt: new Date().toISOString(), summary, missingEverywhere, locales });

console.log(`i18n locale audit: ${locales.length} locale files, ${expected.size} expected keys -> ${file}`);
console.log(`  missing from every file (${missingEverywhere.length} keys): ${topLevelMissingEverywhere.join(', ')}`);
console.log(`  aria keys missing from every file: ${ariaMissingEverywhere.join(', ')}`);
console.log(`  interface keys without an English default: ${interfaceWithoutEnglish.join(', ') || 'none'}`);
console.log('  file          missing unknown placeholders sameAsEnglish empty');
for (const l of locales)
    console.log(
        `  ${l.file.padEnd(13)} ${String(l.missing.length).padStart(7)} ${String(l.unknown.length).padStart(7)} ${String(l.placeholderMismatch.length).padStart(12)} ${String(l.sameAsEnglish.length).padStart(13)} ${String(l.empty.length).padStart(5)}`
    );
