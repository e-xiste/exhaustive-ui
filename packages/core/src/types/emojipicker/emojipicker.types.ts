import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { InputTextPassThrough } from '@exhaustive-ui/core/types/inputtext';

/**
 * Custom pass-through(pt) options.
 * @template I Type of instance.
 *
 * @see {@link EmojiPicker.pt}
 * @group Interface
 */
export interface EmojiPickerPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the header that holds the search field and the skin tone button.
     */
    header?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the element around the search field.
     */
    search?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the search icon.
     */
    searchIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the InputText directive of the search field.
     * @see {@link InputTextPassThrough}
     */
    pcSearchInput?: InputTextPassThrough;
    /**
     * Used to pass attributes to the button that clears the search.
     */
    clearButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the button that shows the skin tones.
     */
    skinToneButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the radio group of the skin tones.
     */
    skinTones?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to each skin tone option.
     */
    skinTone?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the tab list of the categories.
     */
    tabList?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to each category tab.
     */
    tab?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the icon of a category tab.
     */
    tabIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the scrollable element around the grid.
     */
    viewport?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the grid of emojis.
     */
    grid?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the row group of a category.
     */
    section?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the heading of a category.
     */
    heading?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to each row of emojis.
     */
    row?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to each emoji cell.
     */
    cell?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the character of an emoji.
     */
    emoji?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the loading state.
     */
    loading?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the loading icon.
     */
    loadingIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the message shown without result, without data or after an error.
     */
    emptyMessage?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the preview of the focused emoji.
     */
    preview?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the large emoji of the preview.
     */
    previewEmoji?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the name of the previewed emoji.
     */
    previewLabel?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the shortcode of the previewed emoji.
     */
    previewShortcode?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the live region that announces the number of results.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in EmojiPicker component.
 * @see {@link EmojiPickerPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type EmojiPickerPassThrough<I = unknown> = PassThrough<I, EmojiPickerPassThroughOptions<I>>;

/**
 * Skin tone of the emojis that have them, as the keys of Emojibase: `default` is the yellow tone.
 * @group Types
 */
export type EmojiPickerSkinTone = 'default' | 'light' | 'medium-light' | 'medium' | 'medium-dark' | 'dark';

/**
 * Key of a category: the group keys of Emojibase, plus `frequent` for the frequently used emojis and `search` for the search results.
 * @group Types
 */
export type EmojiPickerCategoryKey = 'smileys-emotion' | 'people-body' | 'component' | 'animals-nature' | 'food-drink' | 'travel-places' | 'activities' | 'objects' | 'symbols' | 'flags';

/**
 * One emoji of a dataset, in the shape of Emojibase: the `compact.json` and `data.json` files can be given as they are. Only `hexcode` and `label`, with `unicode` or `emoji`, are required.
 * @group Interface
 */
export interface EmojiPickerSourceEmoji {
    /**
     * Code points in hexadecimal, separated by dashes, such as `1F44B` or `1F44B-1F3FB`. Identifies the emoji.
     */
    hexcode: string;
    /**
     * Name of the emoji in the language of the dataset.
     */
    label: string;
    /**
     * The emoji, as in `compact.json`.
     */
    unicode?: string;
    /**
     * The emoji, as in `data.json`.
     */
    emoji?: string;
    /**
     * Index of the category, in the order of the Emojibase groups: 0 for smileys, 1 for people... An emoji without group is not shown.
     */
    group?: number;
    /**
     * Position of the emoji in the list; the order of the array when absent.
     */
    order?: number;
    /**
     * Keywords searched with the name.
     */
    tags?: string[];
    /**
     * Shortcodes without colons, such as `wave`; merged with the shortcodes of the dataset.
     */
    shortcodes?: string[];
    /**
     * Emoji version that introduced the emoji, as in `data.json`; used to hide the emojis the device cannot draw.
     */
    version?: number;
    /**
     * Tone of a skin variation, as in `data.json`: 1 (light) to 5 (dark), an array for several people. Read from the hexcode when absent.
     */
    tone?: number | number[];
    /**
     * Skin tone variations.
     */
    skins?: EmojiPickerSourceEmoji[];
}

/**
 * Name of a category or skin tone of a dataset, in the shape of the Emojibase `messages.json` file.
 * @group Interface
 */
export interface EmojiPickerMessage {
    /**
     * Key of the category or the skin tone, such as `smileys-emotion` or `medium-dark`.
     */
    key: string;
    /**
     * Name in the language of the dataset.
     */
    message: string;
    /**
     * Index of a category, matching the `group` of the emojis.
     */
    order?: number;
}

/**
 * Shortcodes by hexcode, in the shape of the Emojibase shortcode files: `{ "1F44B": ["wave", "waving_hand"] }`.
 * @group Types
 */
export type EmojiPickerShortcodes = Record<string, string | string[]>;

/**
 * Emojis given to the picker, or returned by a loader.
 * @group Interface
 */
export interface EmojiPickerData {
    /**
     * The emojis.
     */
    emojis: EmojiPickerSourceEmoji[];
    /**
     * Names of the categories and the skin tones, such as the Emojibase `messages.json` file; the labels in English otherwise.
     */
    messages?: {
        groups?: EmojiPickerMessage[];
        skinTones?: EmojiPickerMessage[];
    };
    /**
     * Shortcode sets merged with the shortcodes of the emojis, such as the Emojibase `shortcodes/github.json` file.
     */
    shortcodes?: EmojiPickerShortcodes | EmojiPickerShortcodes[];
}

/**
 * Loads the dataset of a locale in the browser. The locale is a lowercase tag such as `en`, `fr` or `pt-br`; the loader picks the closest dataset it has.
 * @group Types
 */
export type EmojiPickerLoader = (locale: string) => Promise<EmojiPickerData | EmojiPickerSourceEmoji[]>;

/**
 * Options of the emoji pickers of an application or a route, given with `provideEmojiPicker`.
 * @group Interface
 */
export interface EmojiPickerOptions {
    /**
     * Loader of the dataset, such as `emojibase()` from `@exhaustive-ui/core/emojipicker/emojibase`.
     */
    loader?: EmojiPickerLoader;
    /**
     * Default locale of the datasets; the `LOCALE_ID` of the application otherwise.
     */
    locale?: string;
}

/**
 * A skin tone variation of an emoji.
 * @group Interface
 */
export interface EmojiPickerSkin {
    /**
     * Skin tone of the variation.
     */
    tone: EmojiPickerSkinTone;
    /**
     * The emoji with the tone.
     */
    unicode: string;
    /**
     * Code points of the variation.
     */
    hexcode: string;
    /**
     * Name of the variation.
     */
    label: string;
}

/**
 * An emoji shown by the picker.
 * @group Interface
 */
export interface EmojiPickerEmoji {
    /**
     * Code points in hexadecimal, such as `1F44B`.
     */
    hexcode: string;
    /**
     * The emoji, without skin tone.
     */
    unicode: string;
    /**
     * Name of the emoji.
     */
    label: string;
    /**
     * Key of its category.
     */
    category: EmojiPickerCategoryKey | string;
    /**
     * Position in the dataset.
     */
    order: number;
    /**
     * Keywords.
     */
    tags: string[];
    /**
     * Shortcodes, without colons.
     */
    shortcodes: string[];
    /**
     * Emoji version, when the dataset has it.
     */
    version?: number;
    /**
     * Variations with one skin tone, when the emoji has them.
     */
    skins?: EmojiPickerSkin[];
}

/**
 * Custom emoji select event.
 * @see {@link EmojiPicker.emojiSelect}
 * @group Events
 */
export interface EmojiPickerSelectEvent {
    /**
     * The chosen emoji, without skin tone.
     */
    emoji: EmojiPickerEmoji;
    /**
     * The text to insert: the emoji with the selected skin tone when it has one.
     */
    unicode: string;
    /**
     * Code points of the inserted emoji.
     */
    hexcode: string;
    /**
     * Name of the inserted emoji.
     */
    label: string;
    /**
     * Shortcodes of the emoji, without colons.
     */
    shortcodes: string[];
    /**
     * Skin tone applied, `default` when the emoji has no skin tones.
     */
    skinTone: EmojiPickerSkinTone;
    /**
     * Browser event, undefined when `select()` is called from code.
     */
    originalEvent?: Event;
}

/**
 * Custom load error event.
 * @see {@link EmojiPicker.loadError}
 * @group Events
 */
export interface EmojiPickerLoadErrorEvent {
    /**
     * Error thrown by the loader.
     */
    error: unknown;
    /**
     * Locale that was requested.
     */
    locale: string;
}

/**
 * Texts of the component. They default to the `emojiPicker` key of the translation, then to the names of the dataset for the categories and the skin tones, then to English. `{0}` is replaced by a number.
 * @group Interface
 */
export interface EmojiPickerLabels {
    /** Accessible name of the picker. */
    picker: string;
    /** Placeholder and accessible name of the search field. */
    search: string;
    /** Accessible name of the button that clears the search. */
    clearSearch: string;
    /** Accessible name of the grid. */
    grid: string;
    /** Accessible name of the tab list. */
    categories: string;
    /** Accessible name of the skin tone button and of the radio group. */
    skinTone: string;
    /** Text of the loading state. */
    loading: string;
    /** Text shown when the search finds nothing. */
    empty: string;
    /** Text shown when there is no dataset: no data and no loader. */
    noData: string;
    /** Text shown when the loader failed. */
    error: string;
    /** Announced number of results, an ICU plural message such as `{count, plural, one {# emoji found} other {# emojis found}}`; `{count}` (or `{0}`) is the number. */
    results: string;
    /**
     * Announced when the search finds one emoji. Only read when `results` is not a plural message.
     * @deprecated Write `results` as an ICU plural message.
     */
    result?: string;
    /** Text of the preview when no emoji is focused or hovered. */
    preview: string;
    /** Name of the frequently used category. */
    frequent: string;
    /** Name of the search results. */
    searchResults: string;
    /** Name of the default skin tone. */
    default: string;
    /** Name of the light skin tone. */
    light: string;
    /** Name of the medium-light skin tone. */
    'medium-light': string;
    /** Name of the medium skin tone. */
    medium: string;
    /** Name of the medium-dark skin tone. */
    'medium-dark': string;
    /** Name of the dark skin tone. */
    dark: string;
    /** Name of the smileys category. */
    'smileys-emotion': string;
    /** Name of the people category. */
    'people-body': string;
    /** Name of the components category, hidden by default. */
    component: string;
    /** Name of the animals and nature category. */
    'animals-nature': string;
    /** Name of the food category. */
    'food-drink': string;
    /** Name of the travel category. */
    'travel-places': string;
    /** Name of the activities category. */
    activities: string;
    /** Name of the objects category. */
    objects: string;
    /** Name of the symbols category. */
    symbols: string;
    /** Name of the flags category. */
    flags: string;
}

/**
 * Context of the emoji template.
 * @group Interface
 */
export interface EmojiPickerEmojiTemplateContext {
    /**
     * The emoji.
     */
    $implicit: EmojiPickerEmoji;
    /**
     * The text of the emoji with the selected skin tone.
     */
    unicode: string;
    /**
     * Whether the cell has the keyboard focus position of the grid.
     */
    active: boolean;
}

/**
 * Context of the empty template.
 * @group Interface
 */
export interface EmojiPickerEmptyTemplateContext {
    /**
     * Text of the search.
     */
    $implicit: string;
    /**
     * Text of the search.
     */
    query: string;
}

/**
 * Defines valid templates in EmojiPicker.
 * @group Templates
 */
export interface EmojiPickerTemplates {
    /**
     * Custom content of a cell, such as an image in place of the native emoji.
     * @param {EmojiPickerEmojiTemplateContext} context - emoji context.
     */
    emoji(context: EmojiPickerEmojiTemplateContext): TemplateRef<EmojiPickerEmojiTemplateContext>;
    /**
     * Custom content shown when the search finds nothing.
     * @param {EmojiPickerEmptyTemplateContext} context - empty context.
     */
    empty(context: EmojiPickerEmptyTemplateContext): TemplateRef<EmojiPickerEmptyTemplateContext>;
}
