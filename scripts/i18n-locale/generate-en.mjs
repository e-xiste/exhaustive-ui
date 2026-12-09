// Writes packages/locale/src/en.json, the English source of truth of the locales, from the
// defaults of the code (see english.mjs). Run after changing a default text or adding a key.
//
//   pnpm i18n:locale:en           -> writes en.json
//   pnpm i18n:locale:en --check   -> fails when en.json is not up to date
import { buildEnglish } from './english.mjs';
import { readLocale, writeLocale } from './locale-files.mjs';

const english = buildEnglish();

if (process.argv.includes('--check')) {
    if (JSON.stringify(readLocale('en')) !== JSON.stringify(english)) {
        console.error('packages/locale/src/en.json is out of date with the English defaults of the code: run `pnpm i18n:locale:en`.');
        process.exit(1);
    }
    console.log('en.json is up to date.');
} else {
    writeLocale('en', english);
    const count = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? Object.values(value).reduce((sum, item) => sum + count(item), 0) : 1);
    console.log(`Wrote packages/locale/src/en.json (${count(english)} keys).`);
}
