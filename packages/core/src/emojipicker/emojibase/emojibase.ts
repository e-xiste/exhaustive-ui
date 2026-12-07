import type { EmojiPickerData } from '@exhaustive-ui/core/types/emojipicker';

/**
 * Options of the Emojibase loader.
 * @group Interface
 */
export interface EmojibaseLoaderOptions {
    /**
     * Whether the shortcodes are loaded: the CLDR shortcodes of the locale, and the GitHub shortcodes such as `:thumbsup:` in every language.
     * @defaultValue true
     */
    shortcodes?: boolean;
}

type JsonModule = Promise<{ default: unknown }>;

type Dataset = () => [JsonModule, JsonModule, () => JsonModule];

/**
 * The datasets of emojibase-data, by locale: the emojis, the names of the categories and the CLDR shortcodes. The imports have to be written out for
 * the bundler; each one is a lazy chunk of the application, downloaded only for the locale that is shown.
 */
const DATASETS: Record<string, Dataset> = {
    bn: () => [import('emojibase-data/bn/data.json'), import('emojibase-data/bn/messages.json'), () => import('emojibase-data/bn/shortcodes/cldr.json')],
    da: () => [import('emojibase-data/da/data.json'), import('emojibase-data/da/messages.json'), () => import('emojibase-data/da/shortcodes/cldr.json')],
    de: () => [import('emojibase-data/de/data.json'), import('emojibase-data/de/messages.json'), () => import('emojibase-data/de/shortcodes/cldr.json')],
    en: () => [import('emojibase-data/en/data.json'), import('emojibase-data/en/messages.json'), () => import('emojibase-data/en/shortcodes/cldr.json')],
    'en-gb': () => [import('emojibase-data/en-gb/data.json'), import('emojibase-data/en-gb/messages.json'), () => import('emojibase-data/en-gb/shortcodes/cldr.json')],
    es: () => [import('emojibase-data/es/data.json'), import('emojibase-data/es/messages.json'), () => import('emojibase-data/es/shortcodes/cldr.json')],
    'es-mx': () => [import('emojibase-data/es-mx/data.json'), import('emojibase-data/es-mx/messages.json'), () => import('emojibase-data/es-mx/shortcodes/cldr.json')],
    et: () => [import('emojibase-data/et/data.json'), import('emojibase-data/et/messages.json'), () => import('emojibase-data/et/shortcodes/cldr.json')],
    fi: () => [import('emojibase-data/fi/data.json'), import('emojibase-data/fi/messages.json'), () => import('emojibase-data/fi/shortcodes/cldr.json')],
    fr: () => [import('emojibase-data/fr/data.json'), import('emojibase-data/fr/messages.json'), () => import('emojibase-data/fr/shortcodes/cldr.json')],
    hi: () => [import('emojibase-data/hi/data.json'), import('emojibase-data/hi/messages.json'), () => import('emojibase-data/hi/shortcodes/cldr.json')],
    hu: () => [import('emojibase-data/hu/data.json'), import('emojibase-data/hu/messages.json'), () => import('emojibase-data/hu/shortcodes/cldr.json')],
    it: () => [import('emojibase-data/it/data.json'), import('emojibase-data/it/messages.json'), () => import('emojibase-data/it/shortcodes/cldr.json')],
    ja: () => [import('emojibase-data/ja/data.json'), import('emojibase-data/ja/messages.json'), () => import('emojibase-data/ja/shortcodes/cldr.json')],
    ko: () => [import('emojibase-data/ko/data.json'), import('emojibase-data/ko/messages.json'), () => import('emojibase-data/ko/shortcodes/cldr.json')],
    lt: () => [import('emojibase-data/lt/data.json'), import('emojibase-data/lt/messages.json'), () => import('emojibase-data/lt/shortcodes/cldr.json')],
    ms: () => [import('emojibase-data/ms/data.json'), import('emojibase-data/ms/messages.json'), () => import('emojibase-data/ms/shortcodes/cldr.json')],
    nb: () => [import('emojibase-data/nb/data.json'), import('emojibase-data/nb/messages.json'), () => import('emojibase-data/nb/shortcodes/cldr.json')],
    nl: () => [import('emojibase-data/nl/data.json'), import('emojibase-data/nl/messages.json'), () => import('emojibase-data/nl/shortcodes/cldr.json')],
    pl: () => [import('emojibase-data/pl/data.json'), import('emojibase-data/pl/messages.json'), () => import('emojibase-data/pl/shortcodes/cldr.json')],
    pt: () => [import('emojibase-data/pt/data.json'), import('emojibase-data/pt/messages.json'), () => import('emojibase-data/pt/shortcodes/cldr.json')],
    ru: () => [import('emojibase-data/ru/data.json'), import('emojibase-data/ru/messages.json'), () => import('emojibase-data/ru/shortcodes/cldr.json')],
    sv: () => [import('emojibase-data/sv/data.json'), import('emojibase-data/sv/messages.json'), () => import('emojibase-data/sv/shortcodes/cldr.json')],
    th: () => [import('emojibase-data/th/data.json'), import('emojibase-data/th/messages.json'), () => import('emojibase-data/th/shortcodes/cldr.json')],
    uk: () => [import('emojibase-data/uk/data.json'), import('emojibase-data/uk/messages.json'), () => import('emojibase-data/uk/shortcodes/cldr.json')],
    vi: () => [import('emojibase-data/vi/data.json'), import('emojibase-data/vi/messages.json'), () => import('emojibase-data/vi/shortcodes/cldr.json')],
    zh: () => [import('emojibase-data/zh/data.json'), import('emojibase-data/zh/messages.json'), () => import('emojibase-data/zh/shortcodes/cldr.json')],
    'zh-hant': () => [import('emojibase-data/zh-hant/data.json'), import('emojibase-data/zh-hant/messages.json'), () => import('emojibase-data/zh-hant/shortcodes/cldr.json')]
};

/**
 * Locales of emojibase-data.
 * @group Constants
 */
export const EMOJIBASE_LOCALES: readonly string[] = Object.keys(DATASETS);

/**
 * The emojibase-data locale closest to a locale tag: `fr-CA` gives `fr`, `zh-TW` gives `zh-hant`, `pt-BR` gives `pt`, an unknown language `en`.
 * @param locale Locale tag, such as the `LOCALE_ID` of the application.
 * @group Functions
 */
export function emojibaseLocale(locale: string | null | undefined): string {
    const tag = (locale || 'en').toLowerCase().replace(/_/g, '-');
    if (DATASETS[tag]) return tag;
    const [language, ...rest] = tag.split('-');
    if (language === 'zh' && rest.some((part) => ['hant', 'tw', 'hk', 'mo'].includes(part))) return 'zh-hant';
    if (language === 'es' && rest.length && rest[0] !== 'es') return 'es-mx';
    if (language === 'no' || language === 'nn') return 'nb';
    return DATASETS[language] ? language : 'en';
}

/**
 * Loads the emojis of EmojiPicker from emojibase-data, an MIT licensed optional dependency: `npm install emojibase-data`. The dataset of a locale,
 * its category names and its shortcodes are imported when a picker is shown in the browser, as lazy chunks of the application; nothing is loaded
 * from a CDN.
 *
 * ```ts
 * providers: [provideEmojiPicker({ loader: emojibase() })]
 * ```
 * @param options Options of the loader.
 * @group Functions
 */
export function emojibase(options: EmojibaseLoaderOptions = {}): (locale: string) => Promise<EmojiPickerData> {
    return async (locale: string): Promise<EmojiPickerData> => {
        const [data, messages, cldr] = DATASETS[emojibaseLocale(locale)]();
        const withShortcodes = options.shortcodes !== false;
        const [emojis, names, localized, github] = await Promise.all([data, messages, withShortcodes ? cldr() : null, withShortcodes ? import('emojibase-data/en/shortcodes/github.json') : null]);
        const shortcodes = [localized?.default, github?.default].filter(Boolean) as NonNullable<EmojiPickerData['shortcodes']>;
        return {
            emojis: emojis.default as EmojiPickerData['emojis'],
            messages: names.default as EmojiPickerData['messages'],
            ...(withShortcodes ? { shortcodes } : {})
        };
    };
}
