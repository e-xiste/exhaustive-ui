import { computed, inject, LOCALE_ID, Signal } from '@angular/core';
import type { Translation } from '@exhaustive-ui/core/api';
import { createTextMatcher, isEnglishLocale, TextMatcher } from '@exhaustive-ui/core/utils';
import { Exhaustive } from './exhaustive';
import { mergeTranslation } from './merge';

/**
 * Values that fill the placeholders of a message: `{0}` takes the first value of an array, `{name}` the `name` property of an object.
 * @group Types
 */
export type MessageParams = readonly unknown[] | Readonly<Record<string, unknown>>;

/**
 * A value where every property, at every depth, may be left out.
 * @group Types
 */
export type DeepPartial<T> = T extends readonly unknown[] ? T : T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

/**
 * The translation of the application as a signal: the English defaults merged with every `translation` given to `provideExhaustive` or `setTranslation`.
 * Must be called in an injection context.
 * @group Functions
 */
export function injectTranslation(): Signal<Translation> {
    return inject(Exhaustive).translations;
}

/**
 * The locale to format numbers, dates, lists and plurals with, as a signal: the component's own `locale` when given, then the `locale` of `provideExhaustive`, then the `LOCALE_ID` of the application.
 * Must be called in an injection context.
 * @param own - The component's own locale, usually its `locale` input.
 * @group Functions
 */
export function injectLocale(own?: () => string | null | undefined): Signal<string> {
    const config = inject(Exhaustive);
    const appLocale = inject(LOCALE_ID);
    return computed(() => own?.() || config.locale() || appLocale || 'en-US');
}

/**
 * The locale of the number formatters of components that always followed the browser, as a signal: the component's own `locale`, then the `locale` of `provideExhaustive`,
 * then undefined, so that `Intl` takes the locale of the browser. Unlike {@link injectLocale}, it never falls back on the `LOCALE_ID` of the application.
 * Must be called in an injection context.
 * @param own - The component's own locale, usually its `locale` input.
 * @group Functions
 */
export function injectFormatLocale(own?: () => string | null | undefined): Signal<string | undefined> {
    const config = inject(Exhaustive);
    return computed(() => own?.() || config.locale() || undefined);
}

/**
 * The matcher of the typeahead and of the text filters of a component, as a signal: case insensitive with the case rules of the locale (see {@link injectLocale}),
 * accents ignored when `provideExhaustive({ filterIgnoreAccents: true })` is set.
 * Must be called in an injection context.
 * @param own - The component's own locale, usually its `filterLocale` or `locale` input.
 * @group Functions
 */
export function injectTextMatcher(own?: () => string | null | undefined): Signal<TextMatcher> {
    const config = inject(Exhaustive);
    const locale = injectLocale(own);
    return computed(() => createTextMatcher(locale(), { sensitivity: config.filterIgnoreAccents() ? 'base' : 'accent' }));
}

/**
 * The locale to format file sizes with the units of `Intl.NumberFormat` (`1,5 Mo` in French), as a signal, or null when the component keeps its own units:
 * when the application set `fileSizeTypes` in its translation, or when the locale is English.
 * Must be called in an injection context.
 * @param own - The component's own locale, usually its `locale` input.
 * @group Functions
 */
export function injectFileSizeLocale(own?: () => string | null | undefined): Signal<string | null> {
    const config = inject(Exhaustive);
    const locale = injectLocale(own);
    return computed(() => {
        const value = locale();
        return config.providedTranslationKeys().has('fileSizeTypes') || isEnglishLocale(value) ? null : value;
    });
}

/**
 * The texts of a component as a signal, in this order of priority: its `labels` input, then the `key` section of the translation of the application, then its English defaults.
 * Nested groups of texts are merged key by key, and undefined values never hide a text.
 * Must be called in an injection context.
 * @param key - The section of the translation that holds the texts of the component, such as `treemap`.
 * @param defaults - The English texts of the component.
 * @param own - The component's own texts, usually its `labels` input.
 * @group Functions
 */
export function injectLabels<L extends object>(key: keyof Translation, defaults: L, own?: () => DeepPartial<L> | null | undefined): Signal<L> {
    const translation = injectTranslation();
    return computed(() => mergeTranslation(mergeTranslation(defaults, (translation() as Record<string, unknown>)[key as string]), own?.()));
}

const pluralRulesCache = new Map<string, Intl.PluralRules>();

function pluralRules(locale: string, type: Intl.PluralRuleType): Intl.PluralRules {
    const cacheKey = `${locale}|${type}`;
    let rules = pluralRulesCache.get(cacheKey);
    if (!rules) {
        try {
            rules = new Intl.PluralRules(locale, { type });
        } catch {
            rules = new Intl.PluralRules('en', { type });
        }
        pluralRulesCache.set(cacheKey, rules);
    }
    return rules;
}

function paramValue(params: MessageParams | undefined, name: string): unknown {
    if (!params) {
        return undefined;
    }
    if (Array.isArray(params)) {
        return /^\d+$/.test(name) ? params[Number(name)] : undefined;
    }
    return (params as Record<string, unknown>)[name];
}

/** Index of the brace that closes the one opened at `start`, or -1. */
function closingBrace(text: string, start: number): number {
    let depth = 0;
    for (let index = start; index < text.length; index++) {
        const char = text[index];
        if (char === '{') {
            depth++;
        } else if (char === '}') {
            depth--;
            if (depth === 0) {
                return index;
            }
        }
    }
    return -1;
}

/** Reads `selector {message} selector {message}` into a map. */
function readOptions(text: string): Map<string, string> {
    const options = new Map<string, string>();
    let index = 0;
    while (index < text.length) {
        while (index < text.length && /\s/.test(text[index])) {
            index++;
        }
        const open = text.indexOf('{', index);
        if (open < 0) {
            break;
        }
        const selector = text.slice(index, open).trim();
        const close = closingBrace(text, open);
        if (!selector || close < 0) {
            break;
        }
        options.set(selector, text.slice(open + 1, close));
        index = close + 1;
    }
    return options;
}

function formatNumber(value: number, locale: string): string {
    try {
        return new Intl.NumberFormat(locale).format(value);
    } catch {
        return String(value);
    }
}

function formatArgument(body: string, params: MessageParams | undefined, locale: string, pound: string | undefined): string {
    const firstComma = body.indexOf(',');
    if (firstComma < 0) {
        const value = paramValue(params, body.trim());
        return value === undefined || value === null ? `{${body}}` : String(value);
    }
    const name = body.slice(0, firstComma).trim();
    const rest = body.slice(firstComma + 1);
    const secondComma = rest.indexOf(',');
    const type = (secondComma < 0 ? rest : rest.slice(0, secondComma)).trim();
    const value = paramValue(params, name);

    if ((type === 'plural' || type === 'selectordinal') && secondComma >= 0) {
        let optionsText = rest.slice(secondComma + 1);
        let offset = 0;
        const offsetMatch = /^\s*offset:(\d+)/.exec(optionsText);
        if (offsetMatch) {
            offset = Number(offsetMatch[1]);
            optionsText = optionsText.slice(offsetMatch[0].length);
        }
        const options = readOptions(optionsText);
        const count = Number(value);
        if (Number.isNaN(count)) {
            return `{${body}}`;
        }
        const exact = options.get(`=${count}`);
        const category = pluralRules(locale, type === 'plural' ? 'cardinal' : 'ordinal').select(count - offset);
        const chosen = exact ?? options.get(category) ?? options.get('other') ?? '';
        return render(chosen, params, locale, formatNumber(count - offset, locale));
    }

    if (type === 'select' && secondComma >= 0) {
        const options = readOptions(rest.slice(secondComma + 1));
        const chosen = options.get(String(value)) ?? options.get('other') ?? '';
        return render(chosen, params, locale, pound);
    }

    if (type === 'number') {
        const count = Number(value);
        return Number.isNaN(count) ? `{${body}}` : formatNumber(count, locale);
    }

    return value === undefined || value === null ? `{${body}}` : String(value);
}

/**
 * Fills the placeholders of a message.
 *
 * - `{0}` or `{name}`: the value, as text. A placeholder without value stays as it is.
 * - `{count, number}`: the number, formatted for the locale.
 * - `{count, plural, =0 {No file} one {# file} other {# files}}`: the branch for the count, chosen with `Intl.PluralRules` (`zero`, `one`, `two`, `few`, `many`, `other` and exact `=n` values); `#` is the count, formatted for the locale.
 * - `{rank, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}`: the same, with the ordinal rules.
 * - `{kind, select, folder {Folder} other {File}}`: the branch for the value.
 *
 * @param message - The message, such as a text of a translation.
 * @param params - The values of the placeholders.
 * @param locale - The locale of the plural rules and of the numbers. English by default.
 * @group Functions
 */
export function formatMessage(message: string | null | undefined, params?: MessageParams, locale = 'en'): string {
    return render(message, params, locale, undefined);
}

/** Fills a message; `pound` is the formatted count that `#` stands for inside a plural branch. */
function render(message: string | null | undefined, params: MessageParams | undefined, locale: string, pound: string | undefined): string {
    if (!message) {
        return '';
    }
    let result = '';
    let index = 0;
    while (index < message.length) {
        const char = message[index];
        if (char === '{') {
            const close = closingBrace(message, index);
            if (close < 0) {
                result += message.slice(index);
                break;
            }
            result += formatArgument(message.slice(index + 1, close), params, locale, pound);
            index = close + 1;
        } else if (char === '#' && pound !== undefined) {
            result += pound;
            index++;
        } else {
            result += char;
            index++;
        }
    }
    return result;
}
