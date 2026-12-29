/**
 * Locale-aware text matching, sorting, file sizes and lists, built on `Intl`.
 * Every function takes the locale as a parameter, so that this entry point stays free of Angular and of the configuration.
 */

/**
 * How strictly a {@link TextMatcher} compares texts.
 * - `base`: case and accents are ignored, `e` matches `é` and `E`.
 * - `accent`: case is ignored, accents count, `e` matches `E` but not `é`.
 * @group Types
 */
export type TextMatchSensitivity = 'base' | 'accent';

/**
 * Options of {@link createTextMatcher}.
 * @group Interface
 */
export interface TextMatcherOptions {
    /**
     * How strictly the texts are compared. Defaults to `base`, case and accents ignored.
     */
    sensitivity?: TextMatchSensitivity;
}

/**
 * Compares texts the way a person of the locale reads them: case insensitive, with the case rules of the locale (the dotted and dotless i in Turkish), accents ignored or not.
 * @group Interface
 */
export interface TextMatcher {
    /** The locale of the matcher, undefined for the default locale of the runtime. */
    readonly locale: string | undefined;
    /** The sensitivity of the matcher. */
    readonly sensitivity: TextMatchSensitivity;
    /** The text, folded the way the matcher compares it: lower case for the locale, `ß` as `ss`, accents removed with the `base` sensitivity. */
    fold(text: unknown): string;
    /** Whether `value` starts with `query`. An empty query matches every value. */
    startsWith(value: unknown, query: unknown): boolean;
    /** Whether `value` contains `query`. An empty query matches every value. */
    contains(value: unknown, query: unknown): boolean;
    /** Whether `value` ends with `query`. An empty query matches every value. */
    endsWith(value: unknown, query: unknown): boolean;
    /** Whether `value` and `query` are the same text for the locale, compared with `Intl.Collator`. */
    equals(value: unknown, query: unknown): boolean;
}

const COMBINING_MARKS = /\p{M}/gu;
/** Invisible bidirectional formatting characters: marks, embeddings, overrides and isolates. */
const BIDI_CONTROLS = /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

/** A locale that `Intl` accepts, or undefined for the default locale of the runtime. */
function supportedLocale(locale: string | null | undefined): string | undefined {
    if (!locale) return undefined;
    try {
        return Intl.getCanonicalLocales(locale)[0];
    } catch {
        return undefined;
    }
}

function lowerCase(text: string, locale: string | undefined): string {
    try {
        return text.toLocaleLowerCase(locale);
    } catch {
        return text.toLocaleLowerCase();
    }
}

/**
 * Folds a text for case-insensitive matching: lower case with the rules of the locale, `ß` as `ss`, and, unless `keepAccents` is set, accents removed (`é` reads `e`).
 * The text is normalized, so that a composed `é` and an `e` followed by a combining accent fold the same, and the invisible bidirectional formatting characters, such as the isolates around a name in a label, are removed.
 * @param text - The text to fold. Null and undefined fold to an empty text.
 * @param locale - The locale of the case rules, such as `tr` for the dotted and dotless i.
 * @param keepAccents - Whether to keep the accents.
 * @group Functions
 */
export function foldText(text: unknown, locale?: string | null, keepAccents = false): string {
    if (text === null || text === undefined) return '';
    const lower = lowerCase(String(text).replace(BIDI_CONTROLS, ''), supportedLocale(locale)).replace(/ß/g, 'ss');
    return keepAccents ? lower.normalize('NFC') : lower.normalize('NFD').replace(COMBINING_MARKS, '');
}

const collatorCache = new Map<string, Intl.Collator>();

/**
 * A cached `Intl.Collator` for a locale and options. An unknown locale falls back to the default locale of the runtime.
 * @param locale - The locale, such as `fr-FR`. The default locale of the runtime when not given.
 * @param options - Options of the collator.
 * @group Functions
 */
export function getCollator(locale?: string | null, options: Intl.CollatorOptions = {}): Intl.Collator {
    const resolved = supportedLocale(locale);
    const key = `${resolved ?? ''}|${JSON.stringify(options)}`;
    let collator = collatorCache.get(key);
    if (!collator) {
        try {
            collator = new Intl.Collator(resolved, options);
        } catch {
            collator = new Intl.Collator(undefined, options);
        }
        collatorCache.set(key, collator);
    }
    return collator;
}

/**
 * The collator that sorts texts: numbers in texts compared by value (`item 2` before `item 10`) and case and accents ignored (`é` between `e` and `f` in French).
 * @param locale - The locale, such as `sv` where `ä` comes after `z`.
 * @group Functions
 */
export function getSortCollator(locale?: string | null): Intl.Collator {
    return getCollator(locale, { numeric: true, sensitivity: 'base' });
}

/**
 * Compares two texts for sorting with {@link getSortCollator}: a negative number when `a` comes first, a positive number when `b` does, 0 when they sort together.
 * @group Functions
 */
export function compareText(a: string, b: string, locale?: string | null): number {
    return getSortCollator(locale).compare(a, b);
}

const matcherCache = new Map<string, TextMatcher>();

/**
 * A cached {@link TextMatcher} for a locale: `startsWith`, `contains` and `endsWith` compare folded texts (see {@link foldText}), `equals` uses `Intl.Collator`.
 * @param locale - The locale of the case rules and of the collator, such as `tr`.
 * @param options - The sensitivity, `base` (case and accents ignored) by default.
 * @group Functions
 */
export function createTextMatcher(locale?: string | null, options: TextMatcherOptions = {}): TextMatcher {
    const resolved = supportedLocale(locale);
    const sensitivity: TextMatchSensitivity = options.sensitivity === 'accent' ? 'accent' : 'base';
    const key = `${resolved ?? ''}|${sensitivity}`;
    let matcher = matcherCache.get(key);
    if (!matcher) {
        const keepAccents = sensitivity === 'accent';
        const fold = (text: unknown) => foldText(text, resolved, keepAccents);
        const collator = getCollator(resolved, { sensitivity, usage: 'search' });
        matcher = {
            locale: resolved,
            sensitivity,
            fold,
            startsWith: (value, query) => fold(value).startsWith(fold(query)),
            contains: (value, query) => fold(value).includes(fold(query)),
            endsWith: (value, query) => fold(value).endsWith(fold(query)),
            equals: (value, query) => collator.compare(String(value ?? ''), String(query ?? '')) === 0 || fold(value) === fold(query)
        };
        matcherCache.set(key, matcher);
    }
    return matcher;
}

/**
 * Whether a locale is English, such as `en`, `en-US` or `en-GB`.
 * @group Functions
 */
export function isEnglishLocale(locale: string | null | undefined): boolean {
    return /^en(?:[-_]|$)/i.test(locale ?? '');
}

const FILE_SIZE_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte', 'petabyte'] as const;

/**
 * Options of {@link formatFileSize}.
 * @group Interface
 */
export interface FileSizeFormatOptions {
    /** 1024 (the default) or 1000 bytes in a kilobyte. */
    base?: 1000 | 1024;
    /** Maximum number of fraction digits, 1 by default. Sizes in bytes have none. */
    maximumFractionDigits?: number;
}

/**
 * Formats a size in bytes with the units of the locale, such as `1,5 Mo` in French or `1,5 MB` in German, with `Intl.NumberFormat`.
 * @param bytes - The size in bytes.
 * @param locale - The locale of the number and of the unit.
 * @param options - The base and the fraction digits.
 * @group Functions
 */
export function formatFileSize(bytes: number, locale?: string | null, options: FileSizeFormatOptions = {}): string {
    const base = options.base ?? 1024;
    let value = Math.max(0, Number(bytes) || 0);
    let index = 0;
    while (value >= base && index < FILE_SIZE_UNITS.length - 1) {
        value /= base;
        index++;
    }
    const format: Intl.NumberFormatOptions = { style: 'unit', unit: FILE_SIZE_UNITS[index], unitDisplay: 'short', maximumFractionDigits: index === 0 ? 0 : (options.maximumFractionDigits ?? 1) };
    try {
        return new Intl.NumberFormat(supportedLocale(locale), format).format(value);
    } catch {
        return new Intl.NumberFormat(undefined, format).format(value);
    }
}

/**
 * Joins items in a sentence the way the locale does, such as `A, B and C` in British English or `A, B et C` in French, with `Intl.ListFormat`.
 * @param items - The items.
 * @param locale - The locale.
 * @group Functions
 */
export function formatList(items: readonly string[], locale?: string | null): string {
    try {
        return new Intl.ListFormat(supportedLocale(locale), { type: 'conjunction' }).format(items);
    } catch {
        return items.join(', ');
    }
}
