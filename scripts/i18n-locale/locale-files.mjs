// Reading and writing of the locale files of packages/locale/src: `{ "<lang>": { ...Translation } }`,
// two-space indentation, keys in the order of en.json.
import fs from 'node:fs';
import path from 'node:path';
import { LOCALES } from '../i18n-audit/lib.mjs';

export { LOCALES };

/** Language codes of the locale files, sorted. */
export function localeCodes() {
    return fs
        .readdirSync(LOCALES)
        .filter((file) => file.endsWith('.json'))
        .map((file) => file.slice(0, -'.json'.length))
        .sort();
}

/** Messages of a locale file (the object under its language code). */
export function readLocale(lang) {
    const json = JSON.parse(fs.readFileSync(path.join(LOCALES, `${lang}.json`), 'utf8'));
    const keys = Object.keys(json);
    if (keys.length !== 1 || keys[0] !== lang) throw new Error(`${lang}.json must hold a single key "${lang}"`);
    return json[lang];
}

/** `value` with its keys in the order of `reference`; keys that the reference does not have come last. */
export function orderLike(value, reference) {
    if (!value || typeof value !== 'object' || Array.isArray(value) || !reference || typeof reference !== 'object' || Array.isArray(reference)) return value;
    const out = {};
    for (const key of Object.keys(reference)) if (key in value) out[key] = orderLike(value[key], reference[key]);
    for (const key of Object.keys(value)) if (!(key in out)) out[key] = value[key];
    return out;
}

/** Writes a locale file. With a reference, the keys follow its order. */
export function writeLocale(lang, messages, reference) {
    const ordered = reference ? orderLike(messages, reference) : messages;
    fs.writeFileSync(path.join(LOCALES, `${lang}.json`), `${JSON.stringify({ [lang]: ordered }, null, 2)}\n`);
}
