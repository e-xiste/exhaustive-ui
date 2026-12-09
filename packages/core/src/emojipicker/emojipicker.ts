import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    effect,
    ElementRef,
    EnvironmentProviders,
    inject,
    InjectionToken,
    input,
    linkedSignal,
    LOCALE_ID,
    makeEnvironmentProviders,
    model,
    NgModule,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { SearchIcon, SpinnerIcon, TimesIcon } from '@exhaustive-ui/core/icons';
import { InputText } from '@exhaustive-ui/core/inputtext';
import type {
    EmojiPickerData,
    EmojiPickerEmoji,
    EmojiPickerEmojiTemplateContext,
    EmojiPickerEmptyTemplateContext,
    EmojiPickerLabels,
    EmojiPickerLoader,
    EmojiPickerLoadErrorEvent,
    EmojiPickerOptions,
    EmojiPickerPassThrough,
    EmojiPickerSelectEvent,
    EmojiPickerSkinTone,
    EmojiPickerSourceEmoji
} from '@exhaustive-ui/core/types/emojipicker';
import { detectEmojiSupport, EMOJIPICKER_CATEGORIES, EMOJIPICKER_SKIN_TONES, EmojiPickerIndex, filterEmojiIndex, isFlagSequence, normalizeEmojiData, searchEmojis, skinOf } from './emojipicker-data';
import { EmojiPickerStyle } from './style/emojipickerstyle';

/**
 * Default texts of EmojiPicker.
 * @group Constants
 */
export const EMOJIPICKER_DEFAULT_LABELS: EmojiPickerLabels = {
    picker: 'Emoji picker',
    search: 'Search emojis',
    clearSearch: 'Clear search',
    grid: 'Emojis',
    categories: 'Emoji categories',
    skinTone: 'Skin tone',
    loading: 'Loading emojis…',
    empty: 'No emoji found',
    noData: 'No emoji to show',
    error: 'The emojis could not be loaded',
    results: '{count, plural, one {# emoji found} other {# emojis found}}',
    preview: 'Pick an emoji…',
    frequent: 'Frequently used',
    searchResults: 'Search results',
    default: 'Default skin tone',
    light: 'Light skin tone',
    'medium-light': 'Medium-light skin tone',
    medium: 'Medium skin tone',
    'medium-dark': 'Medium-dark skin tone',
    dark: 'Dark skin tone',
    'smileys-emotion': 'Smileys & emotion',
    'people-body': 'People & body',
    component: 'Components',
    'animals-nature': 'Animals & nature',
    'food-drink': 'Food & drink',
    'travel-places': 'Travel & places',
    activities: 'Activities',
    objects: 'Objects',
    symbols: 'Symbols',
    flags: 'Flags'
};

/**
 * Options of the emoji pickers, given with provideEmojiPicker.
 * @group Constants
 */
export const EMOJI_PICKER_OPTIONS = new InjectionToken<EmojiPickerOptions>('EMOJI_PICKER_OPTIONS');

/**
 * Gives the loader of the emojis, and a default locale, to the emoji pickers of an application or a route.
 *
 * ```ts
 * import { emojibase } from '@exhaustive-ui/core/emojipicker/emojibase';
 *
 * providers: [provideEmojiPicker({ loader: emojibase() })]
 * ```
 * @param options Loader and locale.
 * @group Functions
 */
export function provideEmojiPicker(options: EmojiPickerOptions): EnvironmentProviders {
    return makeEnvironmentProviders([{ provide: EMOJI_PICKER_OPTIONS, useValue: options }]);
}

/** Category icons, drawn on a 24 by 24 grid with round strokes. */
const CATEGORY_ICONS: Record<string, { n: string; d: string; s: 'r' }> = {
    frequent: { n: 'clock', d: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-9-5v5l3.25 2.25', s: 'r' },
    'smileys-emotion': { n: 'face-smile', d: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9v1.5M15 9v1.5m-6.5 3.75a4.5 4.5 0 0 0 7 0', s: 'r' },
    'people-body': { n: 'user', d: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 20c0-3.5 3.5-6 8-6s8 2.5 8 6', s: 'r' },
    component: {
        n: 'sparkles',
        d: 'M10 6.25A8.14 8.14 0 0 0 17.75 14 8.14 8.14 0 0 0 10 21.75 8.14 8.14 0 0 0 2.25 14 8.14 8.14 0 0 0 10 6.25Zm8-3.75A3.7 3.7 0 0 0 21.5 6 3.7 3.7 0 0 0 18 9.5 3.7 3.7 0 0 0 14.5 6 3.7 3.7 0 0 0 18 2.5Z',
        s: 'r'
    },
    'animals-nature': { n: 'leaf', d: 'M4.5 19.5C4.5 10.5 10 4.5 19.5 4.5c0 9.5-6 15-15 15Zm0 0 7.5-7.5', s: 'r' },
    'food-drink': { n: 'cup', d: 'M4.5 9h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zm11 1.25h1.25a2.75 2.75 0 0 1 0 5.5H15M8.5 3.5v2.5M11.5 3.5v2.5M3.5 21h14', s: 'r' },
    'travel-places': { n: 'car', d: 'm5 11 1.44-4.92A1.5 1.5 0 0 1 7.88 5h8.25a1.5 1.5 0 0 1 1.44 1.08L19 11M5 11h14a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2zm1.5 6.5V20m11-2.5V20m-11-5.75H8m8 0h1.5', s: 'r' },
    activities: { n: 'trophy', d: 'M7 4h10v5A5 5 0 0 1 7 9zm0 1.5H4.5V7a3.5 3.5 0 0 0 3.25 3.5m9.25-5h2.5V7a3.5 3.5 0 0 1-3.25 3.5M12 14v6.5m-4 0h8', s: 'r' },
    objects: { n: 'lightbulb', d: 'M9.25 16.5v-1.11a6.5 6.5 0 1 1 5.5 0v1.11Zm.75 3h4m-3.25 2.25h2.5', s: 'r' },
    symbols: { n: 'heart', d: 'M12 19.5c-5-3-8-6.1-8-9.9C4 7 6 5 8.4 5c1.5 0 2.8.7 3.6 1.9.8-1.2 2.1-1.9 3.6-1.9C18 5 20 7 20 9.6c0 3.8-3 6.9-8 9.9z', s: 'r' },
    flags: { n: 'flag', d: 'M5.5 21V4h13l-4.25 4.25 4.25 4.25h-13', s: 'r' }
};

/** The raised hand, base of the skin tone buttons. */
const HAND = '✋';

/** Default sizes in pixels, until the cells are measured. */
const DEFAULT_CELL_SIZE = 36;
const DEFAULT_HEADING_SIZE = 28;

/** Rows drawn above and below the visible ones. */
const OVERSCAN = 3;

/** Most emojis kept in the frequently used list of the storage. */
const STORED_FREQUENT = 64;

/** A category of the grid. */
interface Section {
    key: string;
    label: string;
    emojis: EmojiPickerEmoji[];
    top: number;
    /** Index of its first row in the rows. */
    firstRow: number;
}

/** A cell of the grid. */
export interface EmojiPickerCell {
    id: string;
    emoji: EmojiPickerEmoji;
    unicode: string;
    label: string;
    hexcode: string;
    col: number;
}

/** A row of emojis. */
interface Row {
    key: string;
    section: number;
    /** Position among all the rows, from 0. */
    index: number;
    top: number;
    cells: EmojiPickerCell[];
}

/** A category with its visible rows. */
interface RenderedSection {
    key: string;
    label: string;
    heading: boolean;
    top: number;
    rows: Row[];
}

interface StoredState {
    tone?: EmojiPickerSkinTone;
    frequent?: [string, number, number][];
}

/**
 * EmojiPicker shows the emojis by category in a keyboard accessible grid, with a localized search by name, keyword and shortcode, a remembered skin
 * tone, frequently used emojis and a preview. The emojis come from emojibase-data, an optional dependency loaded in the browser per locale, or from
 * the application. Only the visible rows are drawn.
 * @group Components
 */
@Component({
    selector: 'p-emoji-picker, p-emojipicker',
    standalone: true,
    imports: [NgTemplateOutlet, BindModule, SharedModule, SvgIcon, SearchIcon, SpinnerIcon, TimesIcon, InputText],
    template: `
        <div [class]="cx('header')" [pBind]="ptm('header')">
            @if (toneOpen()) {
                <div #toneGroup role="radiogroup" [class]="cx('skinTones')" [pBind]="ptm('skinTones')" [attr.aria-label]="label('skinTone')" (keydown)="onToneKeydown($event)">
                    @for (tone of tones; track tone) {
                        <button
                            type="button"
                            role="radio"
                            [class]="cx('skinTone', { checked: tone === skinTone() })"
                            [pBind]="ptm('skinTone')"
                            [attr.aria-checked]="tone === skinTone()"
                            [attr.aria-label]="label(tone)"
                            [attr.data-p-tone]="tone"
                            [tabindex]="tone === skinTone() ? 0 : -1"
                            (click)="chooseTone(tone, true)"
                        >
                            <span [class]="cx('emoji')" aria-hidden="true">{{ hand(tone) }}</span>
                        </button>
                    }
                </div>
            } @else if (showSearch()) {
                <div [class]="cx('search')" [pBind]="ptm('search')">
                    <svg data-p-icon="search" [class]="cx('searchIcon')" [pBind]="ptm('searchIcon')" aria-hidden="true" />
                    <input
                        #searchInput
                        pInputText
                        type="search"
                        [class]="cx('searchInput')"
                        [fluid]="true"
                        [value]="query()"
                        [attr.placeholder]="label('search')"
                        [attr.aria-label]="label('search')"
                        [attr.aria-controls]="gridId"
                        [attr.aria-describedby]="liveId"
                        [attr.autofocus]="autofocus() || null"
                        autocomplete="off"
                        autocorrect="off"
                        autocapitalize="off"
                        spellcheck="false"
                        [pInputTextPT]="ptm('pcSearchInput')"
                        [pInputTextUnstyled]="unstyled()"
                        (input)="onSearchInput($event)"
                        (keydown)="onSearchKeydown($event)"
                    />
                    @if (query()) {
                        <button type="button" [class]="cx('clearButton')" [pBind]="ptm('clearButton')" [attr.aria-label]="label('clearSearch')" (click)="clearSearch(true)">
                            <svg data-p-icon="times" aria-hidden="true" />
                        </button>
                    }
                </div>
            }
            @if (showSkinTones()) {
                <button #toneButton type="button" [class]="cx('skinToneButton')" [pBind]="ptm('skinToneButton')" [attr.aria-label]="label('skinTone')" [attr.aria-expanded]="toneOpen()" [attr.title]="label(skinTone())" (click)="toggleTones()">
                    <span [class]="cx('emoji')" aria-hidden="true">{{ hand(skinTone()) }}</span>
                </button>
            }
        </div>
        @if (showCategories() && status() === 'ready' && tabs().length) {
            <div role="tablist" [class]="cx('tabList')" [pBind]="ptm('tabList')" [attr.aria-label]="label('categories')" (keydown)="onTabKeydown($event)">
                @for (tab of tabs(); track tab.key; let i = $index) {
                    <button
                        type="button"
                        role="tab"
                        [class]="cx('tab', { selected: tab.key === currentCategory() })"
                        [pBind]="ptm('tab')"
                        [attr.aria-selected]="tab.key === currentCategory()"
                        [attr.aria-controls]="gridId"
                        [attr.aria-label]="tab.label"
                        [attr.title]="tab.label"
                        [attr.data-p-category]="tab.key"
                        [tabindex]="i === tabFocus() ? 0 : -1"
                        (click)="scrollToCategory(tab.key)"
                    >
                        <svg pIcon [icon]="tab.icon" [class]="cx('tabIcon')" [pBind]="ptm('tabIcon')"></svg>
                    </button>
                }
            </div>
        }
        <div #viewport [class]="cx('viewport')" [pBind]="ptm('viewport')" [style.height]="scrollHeight()" (scroll)="onScroll()">
            @switch (status()) {
                @case ('ready') {
                    @if (rows().length) {
                        <div
                            #grid
                            role="grid"
                            [attr.id]="gridId"
                            [class]="cx('grid')"
                            [pBind]="ptm('grid')"
                            [attr.aria-label]="searching() ? label('searchResults') : label('grid')"
                            [attr.aria-rowcount]="rows().length"
                            [attr.aria-colcount]="columnCount()"
                            [style.height.px]="totalHeight()"
                            (keydown)="onGridKeydown($event)"
                            (mouseleave)="hovered.set(null)"
                        >
                            @for (part of rendered(); track part.key) {
                                <div role="rowgroup" [class]="cx('section')" [pBind]="ptm('section')" [attr.aria-label]="part.label" [attr.data-p-category]="part.key">
                                    @if (part.heading) {
                                        <div [class]="cx('heading')" [pBind]="ptm('heading')" aria-hidden="true" [style.top.px]="part.top" [style.height.px]="headingSize()">{{ part.label }}</div>
                                    }
                                    @for (row of part.rows; track row.key) {
                                        <div role="row" [class]="cx('row')" [pBind]="rowPT()" [attr.aria-rowindex]="row.index + 1" [style.top.px]="row.top" [style.height.px]="cellSize()">
                                            @for (cell of row.cells; track cell.id) {
                                                <div
                                                    role="gridcell"
                                                    [attr.id]="cell.id"
                                                    [class]="cx('cell', { active: row.index === activeRow() && cell.col === activeCol() })"
                                                    [pBind]="cellPT()"
                                                    [attr.aria-colindex]="cell.col + 1"
                                                    [attr.aria-label]="cell.label"
                                                    [attr.data-p-hexcode]="cell.emoji.hexcode"
                                                    [tabindex]="row.index === activeRow() && cell.col === activeCol() ? 0 : -1"
                                                    (click)="onCellClick(row, cell, $event)"
                                                    (mouseenter)="hovered.set(cell)"
                                                    (focus)="onCellFocus(row, cell)"
                                                >
                                                    @if (emojiTemplate()) {
                                                        <ng-container *ngTemplateOutlet="emojiTemplate()!; context: emojiContext(row, cell)" />
                                                    } @else {
                                                        <span [class]="cx('emoji')" [pBind]="emojiPT()" aria-hidden="true">{{ cell.unicode }}</span>
                                                    }
                                                </div>
                                            }
                                        </div>
                                    }
                                </div>
                            }
                        </div>
                    } @else if (searching()) {
                        <div [class]="cx('emptyMessage')" [pBind]="ptm('emptyMessage')">
                            @if (emptyTemplate()) {
                                <ng-container *ngTemplateOutlet="emptyTemplate()!; context: { $implicit: query(), query: query() }" />
                            } @else {
                                {{ label('empty') }}
                            }
                        </div>
                    } @else {
                        <div [class]="cx('emptyMessage')" [pBind]="ptm('emptyMessage')">{{ label('noData') }}</div>
                    }
                }
                @case ('error') {
                    <div [class]="cx('emptyMessage')" [pBind]="ptm('emptyMessage')" role="alert">{{ label('error') }}</div>
                }
                @case ('empty') {
                    <div [class]="cx('emptyMessage')" [pBind]="ptm('emptyMessage')">{{ label('noData') }}</div>
                }
                @default {
                    <div [class]="cx('loading')" [pBind]="ptm('loading')">
                        <svg data-p-icon="spinner" [spin]="true" [class]="cx('loadingIcon')" [pBind]="ptm('loadingIcon')" aria-hidden="true" />
                        <span>{{ label('loading') }}</span>
                    </div>
                }
            }
        </div>
        @if (showPreview()) {
            <div [class]="cx('preview')" [pBind]="ptm('preview')" aria-hidden="true">
                @if (previewCell(); as cell) {
                    <span [class]="cx('previewEmoji')" [pBind]="ptm('previewEmoji')">{{ cell.unicode }}</span>
                    <span [class]="cx('previewText')">
                        <span [class]="cx('previewLabel')" [pBind]="ptm('previewLabel')">{{ capitalize(cell.emoji.label) }}</span>
                        @if (cell.emoji.shortcodes.length) {
                            <span [class]="cx('previewShortcode')" [pBind]="ptm('previewShortcode')">:{{ cell.emoji.shortcodes[0] }}:</span>
                        }
                    </span>
                } @else {
                    <span [class]="cx('previewEmoji')" [pBind]="ptm('previewEmoji')">{{ hand(skinTone()) }}</span>
                    <span [class]="cx('previewText')">
                        <span [class]="cx('previewLabel')" [pBind]="ptm('previewLabel')">{{ label('preview') }}</span>
                    </span>
                }
            </div>
        }
        <span class="p-hidden-accessible" [attr.id]="liveId" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>
        <div #probe [class]="cx('probe')" aria-hidden="true">
            <div [class]="cx('heading')">A</div>
            <div [class]="cx('cell')"></div>
        </div>
    `,
    providers: [EmojiPickerStyle, { provide: PARENT_INSTANCE, useExisting: EmojiPicker }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        role: 'group',
        '[class]': "cx('root')",
        '[attr.aria-label]': "ariaLabel() || label('picker')",
        '[attr.aria-busy]': "status() === 'loading' || null",
        '[attr.data-p]': 'dataP()',
        '[style.--p-emojipicker-columns]': 'columnCount()',
        '(focusout)': 'onFocusOut($event)'
    },
    hostDirectives: [Bind]
})
export class EmojiPicker extends BaseComponent<EmojiPickerPassThrough> {
    componentName = 'EmojiPicker';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(EmojiPickerStyle);

    private readonly options = inject(EMOJI_PICKER_OPTIONS, { optional: true });

    private readonly localeId = inject(LOCALE_ID);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        // reads the skin tone and the frequently used emojis of the storage entry
        effect(() => {
            const key = this.storageKey();
            if (this.isBrowser) untracked(() => this.readStorage(key));
        });
        // loads the dataset when the data, the loader or the locale change
        effect(() => {
            const data = this.data();
            const loader = this.loader() ?? this.options?.loader;
            const locale = this.resolvedLocale();
            untracked(() => this.load(data, loader, locale));
        });
        // announces the number of results, once the typing pauses
        effect((onCleanup) => {
            const query = this.query().trim();
            const count = this.searchResults().length;
            const status = this.status();
            if (!query || status !== 'ready') {
                untracked(() => this.announcement.set(''));
                return;
            }
            const timer = setTimeout(() => this.announce(count === 0 ? this.label('empty') : this.resultsText(count)), 350);
            onCleanup(() => clearTimeout(timer));
        });
        afterNextRender(() => this.observe());
    }

    /******************** Inputs ********************/

    /**
     * Emojis given by the application, in the shape of Emojibase: an array of emojis, or the emojis with the names of the categories and shortcodes. Takes precedence over the loader.
     * @group Props
     */
    readonly data = input<EmojiPickerData | EmojiPickerSourceEmoji[] | null | undefined>();
    /**
     * Loads the emojis of a locale in the browser, such as `emojibase()` from `@exhaustive-ui/core/emojipicker/emojibase`. Defaults to the loader of provideEmojiPicker.
     * @group Props
     */
    readonly loader = input<EmojiPickerLoader | null | undefined>();
    /**
     * Locale of the emoji names, the search and the shortcodes, such as `fr` or `pt-BR`. Defaults to the locale of provideEmojiPicker, then to the LOCALE_ID of the application.
     * @group Props
     */
    readonly locale = input<string | undefined>();
    /**
     * Categories shown, in order, by their key. All but `component` by default.
     * @group Props
     */
    readonly categories = input<string[] | null | undefined>();
    /**
     * Keeps the emojis for which the function returns true.
     * @group Props
     */
    readonly filter = input<((emoji: EmojiPickerEmoji) => boolean) | null | undefined>();
    /**
     * Number of emojis per row.
     * @defaultValue 8
     * @group Props
     */
    readonly columns = input<number, unknown>(8, { transform: numberAttribute });
    /**
     * Height of the scrollable grid, a CSS length.
     * @defaultValue '16rem'
     * @group Props
     */
    readonly scrollHeight = input<string>('16rem');
    /**
     * Current skin tone, applied to the emojis that have one. Remembered in the storage unless storageKey is null.
     * @defaultValue 'default'
     * @group Props
     */
    readonly skinTone = model<EmojiPickerSkinTone>('default');
    /**
     * Search text.
     * @defaultValue ''
     * @group Props
     */
    readonly query = model<string>('');
    /**
     * Whether the search field is shown.
     * @defaultValue true
     * @group Props
     */
    readonly showSearch = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the category tabs are shown.
     * @defaultValue true
     * @group Props
     */
    readonly showCategories = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the skin tone button is shown.
     * @defaultValue true
     * @group Props
     */
    readonly showSkinTones = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the preview of the focused or hovered emoji is shown.
     * @defaultValue true
     * @group Props
     */
    readonly showPreview = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the frequently used emojis are recorded and shown first.
     * @defaultValue true
     * @group Props
     */
    readonly frequentlyUsed = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Most frequently used emojis shown.
     * @defaultValue 16
     * @group Props
     */
    readonly frequentLimit = input<number, unknown>(16, { transform: numberAttribute });
    /**
     * Hexcodes of the emojis shown as frequently used before any is chosen, such as `['1F44D', '2764', '1F602']`.
     * @group Props
     */
    readonly defaultFrequent = input<string[] | null | undefined>();
    /**
     * Key of the local storage entry that keeps the skin tone and the frequently used emojis. Null keeps them in memory only.
     * @defaultValue 'p-emojipicker'
     * @group Props
     */
    readonly storageKey = input<string | null>('p-emojipicker');
    /**
     * Whether the emojis that the device cannot draw are hidden, when the dataset gives the emoji versions, as emojibase-data does: newer emojis than the system font, and the country flags on systems that draw them as letters.
     * @defaultValue true
     * @group Props
     */
    readonly hideUnsupported = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the search field takes the focus once the emojis are shown. Also marks the field for the containers that focus an autofocus element when they open, such as Popover.
     * @defaultValue false
     * @group Props
     */
    readonly autofocus = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Accessible name of the picker.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Texts of the component, merged with the translation and the defaults.
     * @group Props
     */
    readonly labels = input<Partial<EmojiPickerLabels> | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when an emoji is chosen, with a click, Enter or Space.
     * @param {EmojiPickerSelectEvent} event - Select event.
     * @group Emits
     */
    readonly emojiSelect = output<EmojiPickerSelectEvent>();
    /**
     * Callback to invoke when the loader fails.
     * @param {EmojiPickerLoadErrorEvent} event - Error event.
     * @group Emits
     */
    readonly loadError = output<EmojiPickerLoadErrorEvent>();

    /******************** Templates ********************/

    /**
     * Custom content of a cell.
     * @param {EmojiPickerEmojiTemplateContext} context - emoji context.
     * @see {@link EmojiPickerEmojiTemplateContext}
     * @group Templates
     */
    readonly emojiTemplate = contentChild<TemplateRef<EmojiPickerEmojiTemplateContext>>('emoji', { descendants: false });
    /**
     * Custom content shown when the search finds nothing.
     * @param {EmojiPickerEmptyTemplateContext} context - empty context.
     * @see {@link EmojiPickerEmptyTemplateContext}
     * @group Templates
     */
    readonly emptyTemplate = contentChild<TemplateRef<EmojiPickerEmptyTemplateContext>>('empty', { descendants: false });

    /******************** View ********************/

    private readonly viewportRef = viewChild<ElementRef<HTMLDivElement>>('viewport');

    private readonly searchInputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');

    private readonly toneButtonRef = viewChild<ElementRef<HTMLButtonElement>>('toneButton');

    private readonly toneGroupRef = viewChild<ElementRef<HTMLDivElement>>('toneGroup');

    private readonly probeRef = viewChild<ElementRef<HTMLDivElement>>('probe');

    /******************** State ********************/

    readonly tones = EMOJIPICKER_SKIN_TONES;

    readonly gridId = this.$attrSelector + '_grid';

    readonly liveId = this.$attrSelector + '_live';

    private readonly isBrowser = isPlatformBrowser(this.platformId);

    /**
     * State of the dataset: `idle` before the browser loads it, `loading`, `ready`, `error`, or `empty` without data nor loader.
     */
    readonly status = signal<'idle' | 'loading' | 'ready' | 'error' | 'empty'>('idle');

    private readonly source = signal<EmojiPickerData | EmojiPickerSourceEmoji[] | null>(null);

    private loadId = 0;

    readonly cellSize = signal(DEFAULT_CELL_SIZE);

    readonly headingSize = signal(DEFAULT_HEADING_SIZE);

    private readonly scrollTop = signal(0);

    private readonly viewportHeight = signal(0);

    readonly toneOpen = signal(false);

    readonly hovered = signal<EmojiPickerCell | null>(null);

    readonly announcement = signal('');

    private announceToggle = false;

    private resizeObserver?: ResizeObserver;

    /** Use counts by hexcode: count and last use. */
    private readonly usage = new Map<string, [number, number]>();

    /** The frequently used hexcodes shown, refreshed when the focus leaves the picker so that the list does not move under the pointer. */
    private readonly frequentShown = signal<string[]>([]);

    private readonly gridFocused = signal(false);

    readonly resolvedLocale = computed(() => this.locale() || this.options?.locale || this.localeId || 'en');

    readonly columnCount = computed(() => Math.max(1, Math.floor(this.columns() || 8)));

    readonly searching = computed(() => this.query().trim().length > 0);

    /** Texts of `labels` merged over the `emojiPicker` section of the translation; the defaults and the names of the dataset come under them in `mergedLabels`. */
    private readonly ownLabels = injectLabels<Partial<EmojiPickerLabels>>('emojiPicker', {}, this.labels);

    /** Locale of the plural messages: `locale`, then the locale of provideEmojiPicker, then the `locale` of `provideExhaustive`, then the `LOCALE_ID`. */
    readonly pluralLocale = injectLocale(() => this.locale() || this.options?.locale);

    /** The texts: `labels`, then the `emojiPicker` section of the translation, then the category names of the dataset, then the English defaults. */
    readonly mergedLabels = computed<EmojiPickerLabels>(() => ({ ...EMOJIPICKER_DEFAULT_LABELS, ...this.dataNames(), ...this.ownLabels() }) as EmojiPickerLabels);

    /** The dataset, normalized and filtered. */
    readonly index = computed<EmojiPickerIndex | null>(() => {
        const source = this.source();
        if (!source) return null;
        const index = normalizeEmojiData(source, this.filter());
        if (!this.hideUnsupported() || !this.isBrowser) return index;
        const support = detectEmojiSupport(this.document, index.emojis);
        if (!support) return index;
        return filterEmojiIndex(index, (emoji) => (emoji.version === undefined || emoji.version <= support.version) && (support.flags || !isFlagSequence(emoji)));
    });

    /** Names of the categories and the skin tones from the dataset, capitalized. */
    private readonly dataNames = computed<Record<string, string>>(() => {
        const names = this.index()?.names ?? {};
        const result: Record<string, string> = {};
        for (const key of Object.keys(names)) result[key] = this.capitalize(names[key]);
        return result;
    });

    readonly searchResults = computed(() => {
        const index = this.index();
        return index && this.searching() ? searchEmojis(index, this.query()) : [];
    });

    private readonly frequentEmojis = computed<EmojiPickerEmoji[]>(() => {
        const index = this.index();
        if (!index || !this.frequentlyUsed()) return [];
        const shown = this.frequentShown();
        const hexcodes = shown.length ? shown : (this.defaultFrequent() ?? []);
        return hexcodes
            .map((hexcode) => index.byHexcode.get(hexcode))
            .filter((emoji): emoji is EmojiPickerEmoji => !!emoji)
            .slice(0, Math.max(0, this.frequentLimit()));
    });

    /** The sections of the grid: the search results, or the categories. */
    private readonly sections = computed<Omit<Section, 'top' | 'firstRow'>[]>(() => {
        if (this.searching()) {
            const results = this.searchResults();
            return results.length ? [{ key: 'search', label: this.label('searchResults'), emojis: results }] : [];
        }
        return this.categorySections();
    });

    /** The categories, in order, with their emojis. */
    private readonly categorySections = computed<Omit<Section, 'top' | 'firstRow'>[]>(() => {
        const index = this.index();
        if (!index) return [];
        const byCategory = new Map<string, EmojiPickerEmoji[]>();
        for (const emoji of index.emojis) {
            let list = byCategory.get(emoji.category);
            if (!list) byCategory.set(emoji.category, (list = []));
            list.push(emoji);
        }
        const keys = this.categories() ?? [...EMOJIPICKER_CATEGORIES.filter((key) => key !== 'component'), ...[...byCategory.keys()].filter((key) => !(EMOJIPICKER_CATEGORIES as readonly string[]).includes(key))];
        const sections: Omit<Section, 'top' | 'firstRow'>[] = [];
        const frequent = this.frequentEmojis();
        if (frequent.length) sections.push({ key: 'frequent', label: this.label('frequent'), emojis: frequent });
        for (const key of keys) {
            const emojis = byCategory.get(key);
            if (emojis?.length) sections.push({ key, label: this.label(key), emojis });
        }
        return sections;
    });

    /** The layout of the grid: categories and rows with their position. */
    private readonly layout = computed(() => {
        const columns = this.columnCount();
        const cellSize = this.cellSize();
        const headingSize = this.headingSize();
        const tone = this.skinTone();
        const sections: Section[] = [];
        const rows: Row[] = [];
        let top = 0;
        for (const [s, section] of this.sections().entries()) {
            sections.push({ ...section, top, firstRow: rows.length });
            top += headingSize;
            for (let start = 0; start < section.emojis.length; start += columns) {
                const cells = section.emojis.slice(start, start + columns).map((emoji, col) => {
                    const skin = skinOf(emoji, tone);
                    return {
                        id: `${this.gridId}_${section.key}_${emoji.hexcode}`,
                        emoji,
                        unicode: skin?.unicode ?? emoji.unicode,
                        label: skin?.label ?? emoji.label,
                        hexcode: skin?.hexcode ?? emoji.hexcode,
                        col
                    };
                });
                rows.push({ key: `${section.key}_${start}`, section: s, index: rows.length, top, cells });
                top += cellSize;
            }
        }
        return { sections, rows, height: top };
    });

    readonly rows = computed(() => this.layout().rows);

    readonly totalHeight = computed(() => this.layout().height);

    /** The focus position of the grid: row and column. */
    private readonly active = linkedSignal<Row[], { row: number; col: number }>({
        source: () => this.rows(),
        computation: (rows, previous) => {
            // keeps the position when only the skin tone or the sizes change
            if (previous && rows.length === previous.source.length && rows[0]?.key === previous.source[0]?.key && rows[previous.value.row]) return previous.value;
            return { row: 0, col: 0 };
        }
    });

    readonly activeRow = computed(() => Math.min(this.active().row, Math.max(0, this.rows().length - 1)));

    readonly activeCol = computed(() => {
        const row = this.rows()[this.activeRow()];
        return row ? Math.min(this.active().col, row.cells.length - 1) : 0;
    });

    readonly activeCell = computed(() => this.rows()[this.activeRow()]?.cells[this.activeCol()] ?? null);

    /** The categories with their rows in view, plus the row of the focus position. */
    readonly rendered = computed<RenderedSection[]>(() => {
        const { sections, rows } = this.layout();
        const cellSize = this.cellSize();
        const height = this.viewportHeight() || 320;
        const from = this.scrollTop() - OVERSCAN * cellSize;
        const to = this.scrollTop() + height + OVERSCAN * cellSize;
        const activeRow = this.activeRow();
        const result: RenderedSection[] = [];
        sections.forEach((section, s) => {
            const end = sections[s + 1]?.firstRow ?? rows.length;
            const visible: Row[] = [];
            for (let r = section.firstRow; r < end; r++) {
                const row = rows[r];
                if ((row.top + cellSize > from && row.top < to) || r === activeRow) visible.push(row);
            }
            const heading = section.top + this.headingSize() > from && section.top < to;
            if (visible.length || heading) result.push({ key: section.key, label: section.label, heading, top: section.top, rows: visible });
        });
        return result;
    });

    /** Category tabs. */
    readonly tabs = computed(() => {
        if (this.status() !== 'ready') return [];
        return this.categorySections().map((section) => ({ key: section.key, label: section.label, icon: CATEGORY_ICONS[section.key] ?? CATEGORY_ICONS['symbols'] }));
    });

    /** Category chosen with a tab, selected even when the grid cannot scroll that far. */
    private readonly chosenCategory = signal<string | null>(null);

    /** Scroll position set by the picker, to tell its own scroll events from the user's. */
    private programmaticTop = -1;

    /** Category at the top of the viewport. */
    readonly currentCategory = computed(() => {
        if (this.searching()) return null;
        const chosen = this.chosenCategory();
        if (chosen && this.layout().sections.some((section) => section.key === chosen)) return chosen;
        const sections = this.layout().sections;
        const position = this.scrollTop() + this.headingSize() / 2;
        let current = sections[0]?.key ?? null;
        for (const section of sections) {
            if (section.top <= position) current = section.key;
        }
        return current;
    });

    /** Tab in the tab order. */
    readonly tabFocus = linkedSignal(() => {
        const index = this.tabs().findIndex((tab) => tab.key === this.currentCategory());
        return Math.max(0, index);
    });

    readonly previewCell = computed(() => this.hovered() ?? (this.gridFocused() ? this.activeCell() : null));

    readonly rowPT = computed(() => this.ptm('row'));

    readonly cellPT = computed(() => this.ptm('cell'));

    readonly emojiPT = computed(() => this.ptm('emoji'));

    readonly dataP = computed(() => this.cn({ [this.status()]: true, searching: this.searching() }));

    /******************** Texts ********************/

    /**
     * Text of a label key.
     */
    label(key: keyof EmojiPickerLabels | string): string {
        const labels = this.mergedLabels() as unknown as Record<string, string>;
        return labels[key] ?? this.capitalize(key.replace(/-/g, ' '));
    }

    /** The announced number of results, with the `results` plural message; a `results` text without plural keeps the `result` text for one emoji. */
    resultsText(count: number): string {
        const text = this.label('results');
        if (!/,\s*plural\s*,/.test(text) && count === 1 && this.mergedLabels().result) return this.mergedLabels().result!;
        return formatMessage(text, { 0: count, count }, this.pluralLocale());
    }

    capitalize(text: string): string {
        return text ? text.charAt(0).toLocaleUpperCase(this.resolvedLocale()) + text.slice(1) : text;
    }

    /** The raised hand with a skin tone. */
    hand(tone: EmojiPickerSkinTone): string {
        const index = EMOJIPICKER_SKIN_TONES.indexOf(tone);
        return index > 0 ? HAND + String.fromCodePoint(0x1f3fa + index) : HAND;
    }

    emojiContext(row: Row, cell: EmojiPickerCell): EmojiPickerEmojiTemplateContext {
        return { $implicit: cell.emoji, unicode: cell.unicode, active: row.index === this.activeRow() && cell.col === this.activeCol() };
    }

    private announce(message: string) {
        // a trailing space alternates so that the same message is announced again
        this.announceToggle = !this.announceToggle;
        this.announcement.set(message + (this.announceToggle ? '' : ' '));
    }

    /******************** Loading ********************/

    private async load(data: EmojiPickerData | EmojiPickerSourceEmoji[] | null | undefined, loader: EmojiPickerLoader | null | undefined, locale: string) {
        const id = ++this.loadId;
        if (data) {
            this.source.set(data);
            this.status.set('ready');
            this.afterLoad();
            return;
        }
        if (!this.isBrowser) {
            this.status.set('idle');
            return;
        }
        if (!loader) {
            this.source.set(null);
            this.status.set('empty');
            if (typeof ngDevMode === 'undefined' || ngDevMode) {
                console.warn('p-emoji-picker: no emoji data. Give the data input, or a loader such as provideEmojiPicker({ loader: emojibase() }) from @exhaustive-ui/core/emojipicker/emojibase.');
            }
            return;
        }
        this.status.set('loading');
        try {
            const result = await loader(locale.toLowerCase());
            if (id !== this.loadId) return;
            this.source.set(result ?? null);
            this.status.set(result ? 'ready' : 'empty');
            this.afterLoad();
        } catch (error) {
            if (id !== this.loadId) return;
            this.source.set(null);
            this.status.set('error');
            this.loadError.emit({ error, locale });
        }
    }

    private afterLoad() {
        this.setScrollTop(0);
        if (this.autofocus() && this.isBrowser) {
            afterNextRender(() => this.focus(), { injector: this.injector });
        }
    }

    /**
     * Loads the emojis again, with the loader.
     * @group Method
     */
    reload() {
        this.load(this.data(), this.loader() ?? this.options?.loader, this.resolvedLocale());
    }

    /******************** Storage ********************/

    private readStorage(key: string | null) {
        if (!key) return;
        try {
            const stored = JSON.parse(this.document.defaultView?.localStorage?.getItem(key) ?? 'null') as StoredState | null;
            if (stored?.tone && EMOJIPICKER_SKIN_TONES.includes(stored.tone) && this.skinTone() === 'default') {
                this.skinTone.set(stored.tone);
            }
            for (const entry of stored?.frequent ?? []) {
                if (Array.isArray(entry) && typeof entry[0] === 'string') this.usage.set(entry[0], [Number(entry[1]) || 1, Number(entry[2]) || 0]);
            }
        } catch {
            // storage refused or entry not readable: start empty
        }
        this.refreshFrequent();
    }

    private writeStorage() {
        const key = this.storageKey();
        if (!key || !this.isBrowser) return;
        const frequent = [...this.usage.entries()]
            .sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1])
            .slice(0, STORED_FREQUENT)
            .map(([hexcode, [count, time]]) => [hexcode, count, time]);
        try {
            this.document.defaultView?.localStorage?.setItem(key, JSON.stringify({ tone: this.skinTone(), frequent }));
        } catch {
            // storage full or refused
        }
    }

    private refreshFrequent() {
        const hexcodes = [...this.usage.entries()].sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1]).map(([hexcode]) => hexcode);
        this.frequentShown.set(hexcodes);
    }

    /**
     * Forgets the frequently used emojis.
     * @group Method
     */
    clearFrequent() {
        this.usage.clear();
        this.refreshFrequent();
        this.writeStorage();
    }

    /******************** Selection ********************/

    /**
     * Chooses an emoji, with the current skin tone: emits emojiSelect and records its use.
     * @param {EmojiPickerEmoji} emoji - The emoji.
     * @param {Event} event - Browser event, optional.
     * @group Method
     */
    select(emoji: EmojiPickerEmoji, event?: Event) {
        const skin = skinOf(emoji, this.skinTone());
        if (this.frequentlyUsed()) {
            const [count] = this.usage.get(emoji.hexcode) ?? [0, 0];
            this.usage.set(emoji.hexcode, [count + 1, Date.now()]);
            if (!this.frequentShown().length && !this.gridFocused()) this.refreshFrequent();
            this.writeStorage();
        }
        this.emojiSelect.emit({
            emoji,
            unicode: skin?.unicode ?? emoji.unicode,
            hexcode: skin?.hexcode ?? emoji.hexcode,
            label: skin?.label ?? emoji.label,
            shortcodes: emoji.shortcodes,
            skinTone: skin ? skin.tone : 'default',
            originalEvent: event
        });
    }

    onCellClick(row: Row, cell: EmojiPickerCell, event: MouseEvent) {
        this.active.set({ row: row.index, col: cell.col });
        this.select(cell.emoji, event);
    }

    onCellFocus(row: Row, cell: EmojiPickerCell) {
        this.gridFocused.set(true);
        if (row.index !== this.activeRow() || cell.col !== this.activeCol()) this.active.set({ row: row.index, col: cell.col });
    }

    onFocusOut(event: FocusEvent) {
        const next = event.relatedTarget as Node | null;
        const host = this.el.nativeElement as HTMLElement;
        const grid = this.document.getElementById(this.gridId);
        if (!next || !grid?.contains(next)) this.gridFocused.set(false);
        if (!next || !host.contains(next)) {
            // the list is refreshed once the user is done, so that it does not move under the pointer
            this.refreshFrequent();
            if (this.toneOpen()) this.toneOpen.set(false);
        }
    }

    /******************** Search ********************/

    onSearchInput(event: Event) {
        this.query.set((event.target as HTMLInputElement).value);
        this.hovered.set(null);
        this.setScrollTop(0);
    }

    onSearchKeydown(event: KeyboardEvent) {
        switch (event.key) {
            case 'ArrowDown':
                if (this.rows().length) {
                    event.preventDefault();
                    this.moveTo(0, 0);
                }
                break;
            case 'Enter': {
                const first = this.searching() ? this.searchResults()[0] : null;
                if (first) {
                    event.preventDefault();
                    this.select(first, event);
                }
                break;
            }
            case 'Escape':
                if (this.query()) {
                    event.preventDefault();
                    event.stopPropagation();
                    this.clearSearch(false);
                }
                break;
        }
    }

    /**
     * Empties the search.
     * @param {boolean} focus - Whether the search field takes the focus.
     * @group Method
     */
    clearSearch(focus = false) {
        this.query.set('');
        this.setScrollTop(0);
        if (focus) this.focus();
    }

    /**
     * Moves the focus to the search field, or to the grid without search.
     * @group Method
     */
    focus() {
        const input = this.searchInputRef()?.nativeElement;
        if (input) {
            input.focus();
        } else if (this.rows().length) {
            this.moveTo(this.activeRow(), this.activeCol());
        }
    }

    /******************** Grid ********************/

    private isRtl(): boolean {
        const element = this.el.nativeElement as HTMLElement;
        return this.isBrowser && !!element.isConnected && this.document.defaultView?.getComputedStyle(element).direction === 'rtl';
    }

    private rowsPerPage(): number {
        return Math.max(1, Math.floor(((this.viewportHeight() || 320) - this.headingSize()) / this.cellSize()));
    }

    onGridKeydown(event: KeyboardEvent) {
        const rows = this.rows();
        if (!rows.length) return;
        const row = this.activeRow();
        const col = this.activeCol();
        const last = rows.length - 1;
        const rtl = this.isRtl();
        const key = rtl && event.key === 'ArrowLeft' ? 'ArrowRight' : rtl && event.key === 'ArrowRight' ? 'ArrowLeft' : event.key;
        const length = (index: number) => rows[index].cells.length;
        switch (key) {
            case 'ArrowRight':
                if (col < length(row) - 1) this.moveTo(row, col + 1);
                else if (row < last) this.moveTo(row + 1, 0);
                break;
            case 'ArrowLeft':
                if (col > 0) this.moveTo(row, col - 1);
                else if (row > 0) this.moveTo(row - 1, length(row - 1) - 1);
                break;
            case 'ArrowDown':
                if (row < last) this.moveTo(row + 1, col);
                break;
            case 'ArrowUp':
                if (row > 0) this.moveTo(row - 1, col);
                else if (this.showSearch() && !this.toneOpen()) this.searchInputRef()?.nativeElement.focus();
                break;
            case 'Home':
                this.moveTo(event.ctrlKey || event.metaKey ? 0 : row, 0);
                break;
            case 'End':
                if (event.ctrlKey || event.metaKey) this.moveTo(last, length(last) - 1);
                else this.moveTo(row, length(row) - 1);
                break;
            case 'PageDown':
                this.moveTo(Math.min(last, row + this.rowsPerPage()), col);
                break;
            case 'PageUp':
                this.moveTo(Math.max(0, row - this.rowsPerPage()), col);
                break;
            case 'Enter':
            case ' ': {
                const cell = this.activeCell();
                if (cell) this.select(cell.emoji, event);
                break;
            }
            default:
                // typing goes to the search field
                if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && this.searchInputRef()) {
                    this.searchInputRef()!.nativeElement.focus();
                }
                return;
        }
        event.preventDefault();
    }

    /**
     * Moves the focus position of the grid, scrolls it into view and focuses the cell.
     */
    private moveTo(row: number, col: number, focus = true) {
        const rows = this.rows();
        const target = rows[row];
        if (!target) return;
        this.active.set({ row, col: Math.min(col, target.cells.length - 1) });
        this.hovered.set(null);
        const viewport = this.viewportRef()?.nativeElement;
        if (viewport) {
            const height = this.viewportHeight() || viewport.clientHeight;
            const section = this.layout().sections[target.section];
            // the heading of a category stays visible above its first row
            const top = section && section.firstRow === row ? section.top : target.top;
            if (top < viewport.scrollTop) this.setScrollTop(top);
            else if (target.top + this.cellSize() > viewport.scrollTop + height) this.setScrollTop(target.top + this.cellSize() - height);
            // the tab of the focused category is selected, even when the grid cannot scroll to its heading
            if (section && !this.searching()) this.chosenCategory.set(section.key);
        }
        if (focus) {
            const id = this.activeCell()?.id;
            afterNextRender(
                () => {
                    const element = id ? this.document.getElementById(id) : null;
                    element?.focus({ preventScroll: true });
                },
                { injector: this.injector }
            );
        }
    }

    /**
     * Scrolls the grid to a category and moves the focus position of the grid to its first emoji. A search is emptied first.
     * @param {string} key - Key of the category, such as `food-drink` or `frequent`.
     * @group Method
     */
    scrollToCategory(key: string) {
        if (this.searching()) this.query.set('');
        const section = this.layout().sections.find((item) => item.key === key);
        if (!section) return;
        this.active.set({ row: section.firstRow, col: 0 });
        this.setScrollTop(section.top);
        this.chosenCategory.set(key);
        const index = this.tabs().findIndex((tab) => tab.key === key);
        if (index >= 0) this.tabFocus.set(index);
    }

    onScroll() {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        this.scrollTop.set(viewport.scrollTop);
        if (Math.abs(viewport.scrollTop - this.programmaticTop) > 1) this.chosenCategory.set(null);
    }

    private setScrollTop(value: number) {
        this.scrollTop.set(Math.max(0, value));
        this.chosenCategory.set(null);
        const viewport = this.viewportRef()?.nativeElement;
        if (viewport) {
            viewport.scrollTop = value;
            this.programmaticTop = viewport.scrollTop;
            // the grid may be drawn on the next render only
            if (viewport.scrollTop !== value) {
                afterNextRender(
                    () => {
                        viewport.scrollTop = value;
                        this.programmaticTop = viewport.scrollTop;
                        this.scrollTop.set(viewport.scrollTop);
                    },
                    { injector: this.injector }
                );
            }
        }
    }

    /******************** Tabs ********************/

    onTabKeydown(event: KeyboardEvent) {
        const tabs = this.tabs();
        if (!tabs.length) return;
        const rtl = this.isRtl();
        const current = this.tabFocus();
        let next = current;
        switch (event.key) {
            case 'ArrowRight':
                next = rtl ? current - 1 : current + 1;
                break;
            case 'ArrowLeft':
                next = rtl ? current + 1 : current - 1;
                break;
            case 'Home':
                next = 0;
                break;
            case 'End':
                next = tabs.length - 1;
                break;
            default:
                return;
        }
        event.preventDefault();
        next = (next + tabs.length) % tabs.length;
        this.tabFocus.set(next);
        const list = event.currentTarget as HTMLElement;
        (list.querySelectorAll('[role="tab"]')[next] as HTMLElement | undefined)?.focus();
    }

    /******************** Skin tones ********************/

    toggleTones() {
        const open = !this.toneOpen();
        this.toneOpen.set(open);
        if (open) {
            afterNextRender(() => (this.toneGroupRef()?.nativeElement.querySelector('[aria-checked="true"]') as HTMLElement | null)?.focus(), { injector: this.injector });
        }
    }

    /**
     * Sets the skin tone and remembers it.
     * @param {EmojiPickerSkinTone} tone - The skin tone.
     * @param {boolean} close - Whether the skin tones are closed and the focus goes back to their button.
     * @group Method
     */
    chooseTone(tone: EmojiPickerSkinTone, close = false) {
        this.skinTone.set(tone);
        this.writeStorage();
        if (close) this.closeTones();
    }

    private closeTones() {
        this.toneOpen.set(false);
        afterNextRender(() => this.toneButtonRef()?.nativeElement.focus(), { injector: this.injector });
    }

    onToneKeydown(event: KeyboardEvent) {
        const index = EMOJIPICKER_SKIN_TONES.indexOf(this.skinTone());
        const rtl = this.isRtl();
        let next = index;
        switch (event.key) {
            case 'ArrowRight':
                next = rtl ? index - 1 : index + 1;
                break;
            case 'ArrowDown':
                next = index + 1;
                break;
            case 'ArrowLeft':
                next = rtl ? index + 1 : index - 1;
                break;
            case 'ArrowUp':
                next = index - 1;
                break;
            case 'Home':
                next = 0;
                break;
            case 'End':
                next = EMOJIPICKER_SKIN_TONES.length - 1;
                break;
            case 'Escape':
                event.preventDefault();
                event.stopPropagation();
                this.closeTones();
                return;
            case 'Enter':
            case ' ':
                event.preventDefault();
                this.chooseTone(this.skinTone(), true);
                return;
            default:
                return;
        }
        event.preventDefault();
        const count = EMOJIPICKER_SKIN_TONES.length;
        const tone = EMOJIPICKER_SKIN_TONES[(next + count) % count];
        this.chooseTone(tone);
        afterNextRender(() => (this.toneGroupRef()?.nativeElement.querySelector(`[data-p-tone="${tone}"]`) as HTMLElement | null)?.focus(), { injector: this.injector });
    }

    /******************** Sizes ********************/

    private observe() {
        this.measure();
        const viewport = this.viewportRef()?.nativeElement;
        const view = this.document.defaultView as (Window & typeof globalThis) | null;
        if (viewport && view && 'ResizeObserver' in view) {
            this.resizeObserver = new view.ResizeObserver(() => this.measure());
            this.resizeObserver.observe(viewport);
            const probe = this.probeRef()?.nativeElement;
            if (probe) this.resizeObserver.observe(probe);
        }
    }

    private measure() {
        const viewport = this.viewportRef()?.nativeElement;
        if (viewport) this.viewportHeight.set(viewport.clientHeight);
        const probe = this.probeRef()?.nativeElement;
        const heading = probe?.children[0] as HTMLElement | undefined;
        const cell = probe?.children[1] as HTMLElement | undefined;
        if (heading?.offsetHeight) this.headingSize.set(heading.offsetHeight);
        if (cell?.offsetHeight) this.cellSize.set(cell.offsetHeight);
    }

    onDestroy() {
        this.resizeObserver?.disconnect();
        this.loadId++;
    }
}

@NgModule({
    imports: [EmojiPicker, SharedModule],
    exports: [EmojiPicker, SharedModule]
})
export class EmojiPickerModule {}
