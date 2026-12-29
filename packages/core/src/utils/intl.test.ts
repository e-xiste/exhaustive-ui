import { describe, expect, it } from 'vitest';
import { compareText, createTextMatcher, foldText, formatFileSize, formatList, getCollator, getSortCollator, isEnglishLocale } from './intl';
import { ObjectUtils } from './objectutils';

describe('foldText', () => {
    it('lowers the case and removes the accents', () => {
        expect(foldText('Éléphant', 'fr')).toBe('elephant');
        expect(foldText('Crème Brûlée', 'fr')).toBe('creme brulee');
        expect(foldText('Tiếng Việt', 'vi')).toBe('tieng viet');
    });

    it('keeps the accents when asked, composed or not', () => {
        expect(foldText('Éléphant', 'fr', true)).toBe('éléphant');
        expect(foldText('é', 'fr', true)).toBe('é');
    });

    it('removes the invisible bidirectional formatting characters', () => {
        expect(foldText('\u2068Front-end\u2069 \u2192 \u2068QA\u2069', 'en')).toBe('front-end \u2192 qa');
        expect(foldText('\u200Fשלום\u200E', 'he', true)).toBe('שלום');
        expect(foldText('\u202Babc\u202C', 'en')).toBe('abc');
    });

    it('reads ß as ss', () => {
        expect(foldText('Straße', 'de')).toBe('strasse');
        expect(foldText('STRASSE', 'de')).toBe('strasse');
    });

    it('follows the Turkish dotted and dotless i', () => {
        expect(foldText('İstanbul', 'tr')).toBe('istanbul');
        expect(foldText('IRMAK', 'tr')).toBe('ırmak');
        expect(foldText('IRMAK', 'en')).toBe('irmak');
    });

    it('folds null and undefined to an empty text and survives an invalid locale', () => {
        expect(foldText(null)).toBe('');
        expect(foldText(undefined, 'fr')).toBe('');
        expect(foldText('ABC', 'not a locale!')).toBe('abc');
    });
});

describe('createTextMatcher', () => {
    it('ignores case and accents with the base sensitivity', () => {
        const matcher = createTextMatcher('fr');
        expect(matcher.startsWith('Éléphant', 'ele')).toBe(true);
        expect(matcher.contains('Crème brûlée', 'BRULE')).toBe(true);
        expect(matcher.endsWith('café', 'fe')).toBe(true);
        expect(matcher.equals('Café', 'cafe')).toBe(true);
        expect(matcher.contains('Paris', 'lyon')).toBe(false);
    });

    it('keeps accents with the accent sensitivity', () => {
        const matcher = createTextMatcher('fr', { sensitivity: 'accent' });
        expect(matcher.startsWith('Éléphant', 'élé')).toBe(true);
        expect(matcher.startsWith('Éléphant', 'ele')).toBe(false);
        expect(matcher.equals('Café', 'CAFÉ')).toBe(true);
        expect(matcher.equals('Café', 'cafe')).toBe(false);
    });

    it('matches ss and ß in German', () => {
        const matcher = createTextMatcher('de');
        expect(matcher.contains('Straße', 'strasse')).toBe(true);
        expect(matcher.contains('Strasse', 'straße')).toBe(true);
        expect(matcher.equals('Straße', 'STRASSE')).toBe(true);
    });

    it('follows the Turkish i', () => {
        const turkish = createTextMatcher('tr');
        expect(turkish.startsWith('İstanbul', 'is')).toBe(true);
        expect(turkish.startsWith('Irmak', 'ır')).toBe(true);
        expect(turkish.startsWith('Irmak', 'ir')).toBe(false);
        expect(createTextMatcher('en').startsWith('Irmak', 'ir')).toBe(true);
    });

    it('matches every value with an empty query and is cached per locale', () => {
        expect(createTextMatcher('fr').startsWith('abc', '')).toBe(true);
        expect(createTextMatcher('fr')).toBe(createTextMatcher('fr'));
        expect(createTextMatcher('fr')).not.toBe(createTextMatcher('fr', { sensitivity: 'accent' }));
    });
});

describe('sorting', () => {
    it('compares numbers in texts by value', () => {
        expect(['item 10', 'item 2', 'item 1'].sort(getSortCollator('en').compare)).toEqual(['item 1', 'item 2', 'item 10']);
    });

    it('sorts é between e and f in French and ä after z in Swedish', () => {
        expect(['fin', 'élan', 'eau'].sort((a, b) => compareText(a, b, 'fr'))).toEqual(['eau', 'élan', 'fin']);
        expect(['ä', 'z', 'a'].sort((a, b) => compareText(a, b, 'sv'))).toEqual(['a', 'z', 'ä']);
        expect(['z', 'äb', 'aa'].sort((a, b) => compareText(a, b, 'de'))).toEqual(['aa', 'äb', 'z']);
    });

    it('caches the collators', () => {
        expect(getCollator('fr', { numeric: true })).toBe(getCollator('fr', { numeric: true }));
        expect(getSortCollator('fr')).toBe(getSortCollator('fr'));
    });

    it('keeps the order of null and undefined values in ObjectUtils.sort', () => {
        const values = ['b', null, 'a', '', 'C'];
        expect([...values].sort((a, b) => ObjectUtils.sort(a, b, 1, 'en', 1))).toEqual(['a', 'b', 'C', null, '']);
        expect([...values].sort((a, b) => ObjectUtils.sort(a, b, -1, 'en', 1))).toEqual(['C', 'b', 'a', null, '']);
        expect([...values].sort((a, b) => ObjectUtils.sort(a, b, 1, 'en', -1))).toEqual([null, '', 'a', 'b', 'C']);
        expect(ObjectUtils.compare('item 2', 'item 10', 'en')).toBeLessThan(0);
        expect(ObjectUtils.compare('élan', 'fin', 'fr')).toBeLessThan(0);
    });
});

describe('formatFileSize', () => {
    it('formats with the units of the locale', () => {
        expect(formatFileSize(1536 * 1024, 'fr')).toMatch(/^1,5\s?Mo$/);
        expect(formatFileSize(1234.5 * 1024 * 1024, 'de')).toMatch(/^1,2\s?GB$/);
        expect(formatFileSize(512, 'fr')).toMatch(/^512\s?o$/);
        expect(formatFileSize(1500, 'fr', { base: 1000 })).toMatch(/^1,5\s?ko$/);
    });
});

describe('formatList and isEnglishLocale', () => {
    it('joins items the way the locale does', () => {
        expect(formatList(['A', 'B', 'C'], 'fr')).toBe('A, B et C');
        expect(formatList(['A'], 'fr')).toBe('A');
    });

    it('recognizes English locales', () => {
        expect(isEnglishLocale('en')).toBe(true);
        expect(isEnglishLocale('en-GB')).toBe(true);
        expect(isEnglishLocale('eng')).toBe(false);
        expect(isEnglishLocale('fr')).toBe(false);
        expect(isEnglishLocale(undefined)).toBe(false);
    });
});
