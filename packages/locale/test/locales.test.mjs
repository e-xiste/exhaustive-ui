// Structure of the locale files: en.json is generated from the English defaults of the code, and
// every other locale has the same keys, placeholders and plural categories, with no text left out.
//
//   pnpm --filter @exhaustive-ui/locale test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildEnglish } from '../../../scripts/i18n-locale/english.mjs';
import { localeCodes, readLocale } from '../../../scripts/i18n-locale/locale-files.mjs';
import { parseMessage, readSameAsEnglish, validateLocale } from '../../../scripts/i18n-locale/validate.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const english = readLocale('en');
const sameAsEnglish = readSameAsEnglish();
const reviewStatus = JSON.parse(fs.readFileSync(path.join(here, '../review-status.json'), 'utf8'));

describe('en.json', () => {
    it('is generated from the English defaults of the code (pnpm i18n:locale:en)', () => {
        assert.deepEqual(english, buildEnglish());
    });

    it('has the 12 months and the 7 days', () => {
        for (const key of ['monthNames', 'monthNamesShort']) assert.equal(english[key].length, 12, key);
        for (const key of ['dayNames', 'dayNamesShort', 'dayNamesMin']) assert.equal(english[key].length, 7, key);
    });
});

describe('locale files', () => {
    for (const lang of localeCodes()) {
        it(`${lang} matches en.json`, () => {
            const problems = validateLocale(lang, readLocale(lang), english, sameAsEnglish[lang]);
            assert.deepEqual(problems, [], `${lang}.json:\n  ${problems.join('\n  ')}`);
        });
    }

    it('same-as-english.json only lists known languages', () => {
        const codes = new Set(localeCodes());
        assert.deepEqual(
            Object.keys(sameAsEnglish).filter((lang) => !codes.has(lang)),
            []
        );
    });
});

describe('review-status.json', () => {
    it('lists every locale with a known status', () => {
        assert.deepEqual(Object.keys(reviewStatus).sort(), localeCodes());
        for (const [lang, entry] of Object.entries(reviewStatus)) {
            assert.ok(['reviewed-by-maintainer', 'translated-needs-native-review'].includes(entry.status), `${lang}: unknown status ${entry.status}`);
            assert.equal(typeof entry.notes, 'string', `${lang}: notes`);
        }
    });
});

describe('parseMessage', () => {
    it('reads placeholders and plural branches', () => {
        assert.deepEqual(parseMessage('{count, plural, =0 {None} one {# file} other {# files}} in {folder}').args, [
            { name: 'count', kind: 'plural', selectors: ['=0', 'one', 'other'] },
            { name: 'folder', kind: 'simple' }
        ]);
    });

    it('reads arguments nested in a branch', () => {
        assert.deepEqual(
            parseMessage('{count, plural, one {# field filled: {fields}} other {# fields filled: {fields}}}').args.map((arg) => arg.name),
            ['fields', 'fields', 'count']
        );
    });

    it('reports unbalanced braces', () => {
        assert.notDeepEqual(parseMessage('{count, plural, one {# file} other {# files}').errors, []);
        assert.notDeepEqual(parseMessage('Page {page}}').errors, []);
    });

    it('reports plural categories that the language lacks or needs', () => {
        const en = { message: '{count, plural, one {# file} other {# files}}' };
        assert.deepEqual(validateLocale('pl', { message: '{count, plural, one {# plik} few {# pliki} many {# plików} other {# pliku}}' }, en), []);
        assert.match(validateLocale('pl', { message: '{count, plural, one {# plik} other {# pliku}}' }, en).join('\n'), /misses the "few" branch/);
        assert.match(validateLocale('ja', { message: '{count, plural, one {# 件} other {# 件}}' }, en).join('\n'), /"one" is not used in ja/);
        assert.deepEqual(validateLocale('ja', { message: '{count, plural, other {# 件のファイル}}' }, en), []);
    });

    it('reports placeholders that differ from English', () => {
        assert.match(validateLocale('fr', { message: '{n} fichiers' }, { message: '{0} files' }).join('\n'), /placeholders \[n:simple\] instead of \[0:simple\]/);
    });
});
