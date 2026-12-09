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
    inject,
    input,
    linkedSignal,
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
import { Router } from '@angular/router';
import { ScrollerOptions, SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { formatMessage, injectKeyNames, injectLabels, injectLocale, injectTranslation, keyName } from '@exhaustive-ui/core/config';
import { Dialog } from '@exhaustive-ui/core/dialog';
import { iconData, SvgIcon } from '@exhaustive-ui/core/icon';
import { ChevronRightIcon, SearchIcon, SpinnerIcon } from '@exhaustive-ui/core/icons';
import { Scroller } from '@exhaustive-ui/core/scroller';
import type {
    CommandPaletteFilter,
    CommandPaletteGroupTemplateContext,
    CommandPaletteItem,
    CommandPaletteItemTemplateContext,
    CommandPaletteLabels,
    CommandPaletteLabelSegment,
    CommandPalettePageChangeEvent,
    CommandPalettePanelTemplateContext,
    CommandPalettePassThrough,
    CommandPaletteSearchEvent,
    CommandPaletteSelectEvent
} from '@exhaustive-ui/core/types/commandpalette';
import { MotionOptions } from '@exhaustive-ui/motion';
import { uuid } from '@exhaustive-ui/utils';
import { CommandPaletteStyle } from './style/commandpalettestyle';
import { foldText } from '@exhaustive-ui/core/utils';

/**
 * Default texts of CommandPalette.
 * @group Constants
 */
export const COMMANDPALETTE_DEFAULT_LABELS: CommandPaletteLabels = {
    title: 'Command palette',
    placeholder: 'Type a command or search…',
    inputLabel: 'Search commands',
    listLabel: 'Commands',
    recent: 'Recent',
    root: 'Home',
    breadcrumb: 'Pages',
    emptyMessage: 'No results found',
    loadingMessage: 'Loading…',
    resultsMessage: '{count, plural, one {# result} other {# results}}',
    pageMessage: '{0} page',
    navigateHint: 'to navigate',
    selectHint: 'to select',
    closeHint: 'to close',
    backHint: 'to go back',
    escapeKey: 'esc'
};

/**
 * Result of the fuzzy matching of a text against a query.
 * @group Interface
 */
export interface CommandPaletteMatch {
    /** Score of the match: higher is better. */
    score: number;
    /** Indexes of the matched characters in the text. */
    matches: number[];
}

const MAX_MATCH_LENGTH = 256;

const foldChar = (char: string, locale?: string) => foldText(char, locale).charAt(0) || char.toLowerCase();

const isSeparator = (char: string) => /[\s\-_/.:,()[\]]/.test(char);

const wordStartBonus = (text: string, index: number) => {
    if (index === 0) return 10;
    const previous = text[index - 1];
    if (isSeparator(previous)) return 8;
    const char = text[index];
    // camelCase boundary
    if (char !== char.toLowerCase() && previous === previous.toLowerCase() && previous !== previous.toUpperCase()) return 6;
    return 0;
};

/**
 * Fuzzy matching of CommandPalette: the characters of the query, spaces left out, must appear in the text in order,
 * case and accents ignored. Consecutive characters, the start of words and an early first match score higher.
 * @param {string} text - The searched text, a label for instance.
 * @param {string} query - The typed query.
 * @param {string} locale - The locale of the case rules, such as `tr` for the dotted and dotless i. The default locale of the runtime when not given.
 * @returns The score and the indexes of the matched characters, or null when the text does not match.
 * @group Functions
 */
export function commandPaletteFuzzyMatch(text: string | null | undefined, query: string | null | undefined, locale?: string): CommandPaletteMatch | null {
    const q = Array.from(query ?? '')
        .filter((char) => !/\s/.test(char))
        .map((char) => foldChar(char, locale));
    if (!q.length) {
        return { score: 0, matches: [] };
    }
    const t = (text ?? '').slice(0, MAX_MATCH_LENGTH);
    const n = t.length;
    const m = q.length;
    if (!n || m > n) {
        return null;
    }
    const folded: string[] = [];
    for (let j = 0; j < n; j++) {
        folded.push(foldChar(t[j], locale));
    }
    const back = new Int32Array(m * n).fill(-1);
    let previous = new Float64Array(n).fill(-Infinity);
    for (let j = 0; j < n; j++) {
        if (folded[j] === q[0]) {
            previous[j] = 1 + wordStartBonus(t, j) - j * 0.1;
        }
    }
    for (let i = 1; i < m; i++) {
        const current = new Float64Array(n).fill(-Infinity);
        let gapBest = -Infinity;
        let gapFrom = -1;
        for (let j = i; j < n; j++) {
            // Best earlier match that leaves a gap: max over k <= j - 2 of previous[k] - 0.2 * (j - 1 - k).
            const k = j - 2;
            if (k >= 0 && previous[k] + 0.2 * k > gapBest) {
                gapBest = previous[k] + 0.2 * k;
                gapFrom = k;
            }
            if (folded[j] !== q[i]) {
                continue;
            }
            let score = -Infinity;
            let from = -1;
            if (previous[j - 1] > -Infinity) {
                score = previous[j - 1] + 6;
                from = j - 1;
            }
            if (gapFrom >= 0 && gapBest > -Infinity) {
                const gapScore = gapBest - 0.2 * (j - 1);
                if (gapScore > score) {
                    score = gapScore;
                    from = gapFrom;
                }
            }
            if (from < 0) {
                continue;
            }
            current[j] = score + 1 + wordStartBonus(t, j);
            back[i * n + j] = from;
        }
        previous = current;
    }
    let best = -1;
    for (let j = 0; j < n; j++) {
        if (previous[j] > -Infinity && (best < 0 || previous[j] > previous[best])) {
            best = j;
        }
    }
    if (best < 0) {
        return null;
    }
    const matches: number[] = new Array(m);
    for (let i = m - 1, j = best; i >= 0; i--) {
        matches[i] = j;
        j = back[i * n + j];
    }
    const compactText = folded.join('');
    const compactQuery = q.join('');
    let score = previous[best];
    if (compactText === compactQuery) {
        score += 20;
    } else if (compactText.startsWith(compactQuery)) {
        score += 10;
    }
    return { score, matches };
}

/**
 * The symbols that Apple devices write for some keys of a shortcut. They are not translated.
 */
const MAC_KEY_SYMBOLS: Record<string, string> = {
    mod: '⌘',
    cmd: '⌘',
    command: '⌘',
    meta: '⌘',
    ctrl: '⌃',
    control: '⌃',
    alt: '⌥',
    option: '⌥',
    shift: '⇧',
    backspace: '⌫'
};

/** The entries of an object whose value is defined. */
const definedEntries = <T extends object>(value: T | null | undefined): Partial<T> => Object.fromEntries(Object.entries(value ?? {}).filter(([, entry]) => entry !== undefined)) as Partial<T>;

/** Splits a shortcut such as `mod+shift+p` or `ctrl++` into its keys. */
const splitShortcut = (shortcut: string): string[] => {
    const value = shortcut.trim();
    if (!value) return [];
    if (value === '+') return ['+'];
    if (value.endsWith('++')) {
        return [...value.slice(0, -2).split('+').filter(Boolean), '+'];
    }
    return value.split('+').filter(Boolean);
};

interface ParsedShortcut {
    key: string;
    mod: boolean;
    ctrl: boolean;
    meta: boolean;
    alt: boolean;
    shift: boolean;
}

const parseShortcut = (shortcut: string): ParsedShortcut | null => {
    const parts = splitShortcut(shortcut).map((part) => part.toLowerCase());
    const key = parts.pop();
    if (!key) return null;
    return {
        key: key === 'space' ? ' ' : key === 'esc' ? 'escape' : key,
        mod: parts.includes('mod'),
        ctrl: parts.includes('ctrl') || parts.includes('control'),
        meta: parts.includes('meta') || parts.includes('cmd') || parts.includes('command'),
        alt: parts.includes('alt') || parts.includes('option'),
        shift: parts.includes('shift')
    };
};

/** An option shown in the list. */
export interface CommandPaletteOption {
    item: CommandPaletteItem;
    /** Unique key of the option, stable while the items do not change. */
    key: string;
    /** Index among the shown options. */
    index: number;
    score: number;
    segments: CommandPaletteLabelSegment[];
    shortcut: string[];
    disabled: boolean;
}

/** A group of options shown in the list, or the options outside of any group. */
export interface CommandPaletteSection {
    key: string;
    group: CommandPaletteItem | undefined;
    label: string | undefined;
    options: CommandPaletteOption[];
}

/** A row of the virtual scroll: a group heading or an option. */
export interface CommandPaletteRow {
    key: string;
    section: CommandPaletteSection;
    option: CommandPaletteOption | undefined;
}

interface RawSection {
    key: string;
    group: CommandPaletteItem | undefined;
    label: string | undefined;
    items: CommandPaletteItem[];
}

const isVisible = (item: CommandPaletteItem) => item.visible !== false;

const itemKey = (item: CommandPaletteItem) => item.id ?? item.label ?? '';

/**
 * CommandPalette is a command menu opened with a keyboard shortcut, Ctrl+K or ⌘K by default: a search input above a list of
 * commands, filtered with fuzzy matching as the user types, with groups, nested pages, a recent group and full keyboard support.
 * It opens in a modal dialog, or in place with the inline mode.
 * @group Components
 */
@Component({
    selector: 'p-command-palette, p-commandpalette',
    standalone: true,
    imports: [NgTemplateOutlet, Dialog, Scroller, SearchIcon, SpinnerIcon, ChevronRightIcon, SharedModule, BindModule, SvgIcon],
    template: `
        @if (inline()) {
            <ng-container *ngTemplateOutlet="panel" />
        } @else {
            <p-dialog
                [visible]="visible()"
                (visibleChange)="onDialogVisibleChange($event)"
                [modal]="true"
                [draggable]="false"
                [resizable]="false"
                [showHeader]="false"
                [closable]="true"
                [closeOnEscape]="true"
                [dismissableMask]="dismissableMask()"
                [blockScroll]="blockScroll()"
                [focusOnShow]="false"
                position="top"
                [ariaLabelledBy]="titleId"
                [appendTo]="appendTo()"
                [styleClass]="cn(cx('dialog'), panelStyleClass())"
                [maskStyleClass]="cn(cx('mask'), maskStyleClass())"
                [motionOptions]="motionOptions()"
                [maskMotionOptions]="maskMotionOptions()"
                [headlessTemplate]="panel"
                [unstyled]="unstyled()"
                [pt]="ptm('pcDialog')"
                (onShow)="onDialogShow()"
                (onHide)="onDialogHide()"
            />
        }

        <ng-template #panel>
            <div #panelEl [class]="cx('panel')" [pBind]="ptm('panel')" [attr.data-p]="dataP()">
                @if (!inline()) {
                    <span [attr.id]="titleId" class="p-hidden-accessible">{{ label('title') }}</span>
                }
                @if (headerTemplate()) {
                    <ng-container *ngTemplateOutlet="headerTemplate()!; context: panelContext()" />
                }
                @if (path().length) {
                    <nav [class]="cx('breadcrumb')" [pBind]="ptm('breadcrumb')" [attr.aria-label]="label('breadcrumb')">
                        <ol [class]="cx('breadcrumbList')" [pBind]="ptm('breadcrumbList')">
                            <li [class]="cx('breadcrumbItem')" [pBind]="ptm('breadcrumbItem')">
                                <button type="button" [class]="cx('breadcrumbButton')" [pBind]="ptm('breadcrumbButton')" tabindex="-1" (mousedown)="$event.preventDefault()" (click)="goTo(0)">{{ label('root') }}</button>
                            </li>
                            @for (page of path(); track $index; let i = $index; let last = $last) {
                                <li [class]="cx('breadcrumbItem')" [pBind]="ptm('breadcrumbItem')">
                                    <svg data-p-icon="chevron-right" [class]="cx('breadcrumbSeparator')" aria-hidden="true" />
                                    @if (last) {
                                        <span [class]="cx('breadcrumbCurrent')" aria-current="page">{{ page.label }}</span>
                                    } @else {
                                        <button type="button" [class]="cx('breadcrumbButton')" [pBind]="ptm('breadcrumbButton')" tabindex="-1" (mousedown)="$event.preventDefault()" (click)="goTo(i + 1)">{{ page.label }}</button>
                                    }
                                </li>
                            }
                        </ol>
                    </nav>
                }
                <div [class]="cx('search')" [pBind]="ptm('search')">
                    <svg data-p-icon="search" [class]="cx('searchIcon')" [pBind]="ptm('searchIcon')" aria-hidden="true" />
                    <input
                        #input
                        type="text"
                        [class]="cx('input')"
                        [pBind]="ptm('input')"
                        [value]="query()"
                        [attr.id]="inputId()"
                        [attr.placeholder]="placeholderText()"
                        [attr.aria-label]="ariaLabelledBy() ? undefined : ariaLabel() || label('inputLabel')"
                        [attr.aria-labelledby]="ariaLabelledBy()"
                        role="combobox"
                        aria-autocomplete="list"
                        [attr.aria-expanded]="hasOptions()"
                        [attr.aria-controls]="hasOptions() ? listId : undefined"
                        [attr.aria-activedescendant]="activeOptionId()"
                        [attr.aria-busy]="loading() || undefined"
                        autocomplete="off"
                        autocorrect="off"
                        autocapitalize="off"
                        spellcheck="false"
                        (input)="onInput($event)"
                        (keydown)="onKeyDown($event)"
                    />
                    @if (loading()) {
                        <svg data-p-icon="spinner" [class]="cx('loaderIcon')" [pBind]="ptm('loaderIcon')" [spin]="true" aria-hidden="true" />
                    }
                </div>
                <div #listContainer [class]="cx('listContainer')" [pBind]="ptm('listContainer')" [style.max-height]="virtualScroll() ? null : scrollHeight()">
                    @if (hasOptions()) {
                        @if (virtualScroll()) {
                            <p-scroller #scroller [tabindex]="-1" [pt]="ptm('pcScroller')" [items]="rows()" [style]="{ height: scrollHeight() }" [itemSize]="virtualScrollItemSize()!" [autoSize]="true" [options]="virtualScrollOptions()">
                                <ng-template #content let-items let-scrollerOptions="options">
                                    <div #items role="listbox" [attr.id]="listId" [attr.aria-label]="label('listLabel')" [class]="cn(cx('list'), scrollerOptions.contentStyleClass)" [style]="scrollerOptions.contentStyle" [pBind]="ptm('list')">
                                        @for (row of items; track row.key) {
                                            @if (row.option) {
                                                <ng-container *ngTemplateOutlet="optionTemplate; context: { $implicit: row.option, height: scrollerOptions.itemSize }" />
                                            } @else {
                                                <div [class]="cx('groupHeading')" [pBind]="ptm('groupHeading')" aria-hidden="true" [style.height.px]="scrollerOptions.itemSize">
                                                    <ng-container *ngTemplateOutlet="headingTemplate; context: { $implicit: row.section }" />
                                                </div>
                                            }
                                        }
                                    </div>
                                </ng-template>
                            </p-scroller>
                        } @else {
                            <div #items role="listbox" [attr.id]="listId" [attr.aria-label]="label('listLabel')" [class]="cx('list')" [pBind]="ptm('list')">
                                @for (section of sections(); track section.key) {
                                    @if (section.label != null) {
                                        <div role="presentation" [class]="cx('group')" [pBind]="ptm('group')">
                                            <div [class]="cx('groupHeading')" [pBind]="ptm('groupHeading')" [attr.id]="groupId(section)" aria-hidden="true">
                                                <ng-container *ngTemplateOutlet="headingTemplate; context: { $implicit: section }" />
                                            </div>
                                            <div role="group" [class]="cx('groupItems')" [pBind]="ptm('groupItems')" [attr.aria-labelledby]="groupId(section)">
                                                @for (option of section.options; track option.key) {
                                                    <ng-container *ngTemplateOutlet="optionTemplate; context: { $implicit: option }" />
                                                }
                                            </div>
                                        </div>
                                    } @else {
                                        @for (option of section.options; track option.key) {
                                            <ng-container *ngTemplateOutlet="optionTemplate; context: { $implicit: option }" />
                                        }
                                    }
                                }
                            </div>
                        }
                    } @else if (loading()) {
                        <div [class]="cx('loader')" [pBind]="ptm('loader')">{{ label('loadingMessage') }}</div>
                    } @else {
                        <div [class]="cx('emptyMessage')" [pBind]="ptm('emptyMessage')">
                            @if (emptyTemplate()) {
                                <ng-container *ngTemplateOutlet="emptyTemplate()!; context: panelContext()" />
                            } @else {
                                {{ label('emptyMessage') }}
                            }
                        </div>
                    }
                </div>
                @if (footerTemplate()) {
                    <div [class]="cx('footer')" [pBind]="ptm('footer')">
                        <ng-container *ngTemplateOutlet="footerTemplate()!; context: panelContext()" />
                    </div>
                } @else if (showHints()) {
                    <div [class]="cx('footer')" [pBind]="ptm('footer')" aria-hidden="true">
                        <span [class]="cx('hint')"
                            ><kbd [class]="cx('kbd')">{{ keyNames().arrowUp }}</kbd
                            ><kbd [class]="cx('kbd')">{{ keyNames().arrowDown }}</kbd> {{ label('navigateHint') }}</span
                        >
                        <span [class]="cx('hint')"><kbd [class]="cx('kbd')">↵</kbd> {{ label('selectHint') }}</span>
                        @if (path().length) {
                            <span [class]="cx('hint')"><kbd [class]="cx('kbd')">⌫</kbd> {{ label('backHint') }}</span>
                        }
                        @if (!inline()) {
                            <span [class]="cx('hint')"
                                ><kbd [class]="cx('kbd')">{{ label('escapeKey') }}</kbd> {{ label('closeHint') }}</span
                            >
                        }
                    </div>
                }
                <span role="status" aria-live="polite" aria-atomic="true" class="p-hidden-accessible">{{ liveMessage() }}</span>
            </div>
        </ng-template>

        <ng-template #headingTemplate let-section>
            @if (groupTemplate()) {
                <ng-container *ngTemplateOutlet="groupTemplate()!; context: groupContext(section)" />
            } @else {
                {{ section.label }}
            }
        </ng-template>

        <ng-template #optionTemplate let-option let-height="height">
            <div
                role="option"
                tabindex="-1"
                [attr.id]="optionId(option.index)"
                [class]="cn(cx('option', { option }), option.item.styleClass)"
                [pBind]="getPTOptions(option)"
                [style.height.px]="height"
                [attr.aria-selected]="activeIndex() === option.index"
                [attr.aria-disabled]="option.disabled || undefined"
                [attr.aria-haspopup]="option.item.children ? 'listbox' : undefined"
                [attr.data-p-active]="activeIndex() === option.index"
                [attr.data-p-disabled]="option.disabled"
                (mousedown)="$event.preventDefault()"
                (click)="onOptionClick($event, option)"
                (mousemove)="onOptionMouseMove($event, option)"
            >
                @if (itemTemplate()) {
                    <ng-container *ngTemplateOutlet="itemTemplate()!; context: itemContext(option)" />
                } @else {
                    @if (option.item.icon) {
                        @if (iconData(option.item.icon); as data) {
                            <svg pIcon [icon]="data" [class]="cx('optionIcon')" [pBind]="ptm('optionIcon')"></svg>
                        } @else {
                            <span [class]="cn(cx('optionIcon'), option.item.icon)" [pBind]="ptm('optionIcon')" aria-hidden="true"></span>
                        }
                    }
                    <span [class]="cx('optionContent')" [pBind]="ptm('optionContent')">
                        <span [class]="cx('optionLabel')" [pBind]="ptm('optionLabel')">
                            @for (segment of option.segments; track $index) {
                                @if (segment.match) {
                                    <mark [class]="cx('highlight')">{{ segment.text }}</mark>
                                } @else {
                                    <span>{{ segment.text }}</span>
                                }
                            }
                        </span>
                        @if (option.item.description) {
                            <span [class]="cx('optionDescription')" [pBind]="ptm('optionDescription')">{{ option.item.description }}</span>
                        }
                    </span>
                    @if (option.shortcut.length) {
                        <span [class]="cx('optionShortcut')" [pBind]="ptm('optionShortcut')">
                            @for (key of option.shortcut; track $index) {
                                <kbd [class]="cx('kbd')">{{ key }}</kbd>
                            }
                        </span>
                    }
                    @if (option.item.children) {
                        <svg data-p-icon="chevron-right" [class]="cx('optionChevron')" [pBind]="ptm('optionChevron')" aria-hidden="true" />
                    }
                }
            </div>
        </ng-template>
    `,
    providers: [CommandPaletteStyle, { provide: PARENT_INSTANCE, useExisting: CommandPalette }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class CommandPalette extends BaseComponent<CommandPalettePassThrough> {
    protected readonly iconData = iconData;

    componentName = 'CommandPalette';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(CommandPaletteStyle);

    private router = inject(Router, { optional: true });

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // A new list starts at its top (its first enabled option is activated by activeIndex).
        effect(() => {
            this.options();
            untracked(() => {
                const container = this.listContainerViewChild()?.nativeElement;
                if (container) {
                    container.scrollTop = 0;
                }
                if (this.virtualScroll()) {
                    this.scroller()?.scrollToIndex(0);
                }
            });
        });

        // The palette takes the focus when it opens, before the dialog animation ends.
        effect(() => {
            if (this.visible() && !this.inline()) {
                untracked(() => {
                    if (!this.opened) {
                        this.opened = true;
                        this.previouslyFocused ??= isPlatformBrowser(this.platformId) ? (this.document.activeElement as HTMLElement | null) : null;
                    }
                    afterNextRender(() => this.focus(), { injector: this.injector });
                });
            }
        });

        afterNextRender(() => {
            const nav = this.document.defaultView?.navigator as (Navigator & { userAgentData?: { platform?: string } }) | undefined;
            const platform = nav?.userAgentData?.platform || nav?.platform || nav?.userAgent || '';
            this.isMac.set(/mac|iphone|ipad|ipod/i.test(platform));
            this.loadRecent();
        });
    }

    /******************** Inputs ********************/

    /**
     * The commands. An item with `items` is a group, rendered as a heading followed by its commands; an item with `children` opens a nested page.
     * @group Props
     */
    readonly items = input<CommandPaletteItem[] | null | undefined>();
    /**
     * Whether the palette is open, in the modal mode.
     * @defaultValue false
     * @group Props
     */
    readonly visible = model<boolean>(false);
    /**
     * The text of the search input.
     * @defaultValue ''
     * @group Props
     */
    readonly query = model<string>('');
    /**
     * Whether the palette is rendered in place, without the dialog. The shortcut then gives the focus to its search input.
     * @defaultValue false
     * @group Props
     */
    readonly inline = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Global keyboard shortcut that opens the palette, `mod+k` by default: Ctrl+K, and ⌘K on Apple devices. Keys are joined
     * with `+`, such as `ctrl+shift+p` or `/`; a shortcut without modifier is ignored while the user types in a field. An empty
     * string or false disables it.
     * @defaultValue 'mod+k'
     * @group Props
     */
    readonly shortcut = input<string | false | null | undefined>('mod+k');
    /**
     * Placeholder of the search input. Defaults to the placeholder of the open page, then to the placeholder label.
     * @group Props
     */
    readonly placeholder = input<string | undefined>();
    /**
     * Filter that replaces the built-in fuzzy matching: it receives an item and the query and returns false or 0 to hide it,
     * true or a score to show it, higher scores first. Labels are not highlighted with a custom filter.
     * @group Props
     */
    readonly filter = input<CommandPaletteFilter | undefined>();
    /**
     * Whether the items are filtered by the query. Set it to false when the items come from a server search that already
     * matches the query, in the onSearch handler.
     * @defaultValue true
     * @group Props
     */
    readonly shouldFilter = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Delay in milliseconds between the last keystroke and the onSearch event.
     * @defaultValue 0
     * @group Props
     */
    readonly delay = input<number, unknown>(0, { transform: numberAttribute });
    /**
     * Whether results are being loaded. A spinner shows in the search row and, while there is no result, a loading message replaces the empty message.
     * @defaultValue false
     * @group Props
     */
    readonly loading = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the arrow keys wrap from the last option to the first and back.
     * @defaultValue true
     * @group Props
     */
    readonly loop = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the palette closes after a command runs. An item can override it with its own closeOnSelect.
     * @defaultValue true
     * @group Props
     */
    readonly closeOnSelect = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the recently run commands are shown in a group at the top of the root page while the query is empty.
     * @defaultValue false
     * @group Props
     */
    readonly recent = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Maximum number of recent commands.
     * @defaultValue 5
     * @group Props
     */
    readonly recentLimit = input<number, unknown>(5, { transform: numberAttribute });
    /**
     * Key of the local storage entry that keeps the recent commands between visits. Without it they are kept in memory only.
     * Commands are remembered by their id, or their label.
     * @group Props
     */
    readonly recentStorageKey = input<string | undefined>();
    /**
     * Whether the footer shows the keys of the palette, when there is no footer template.
     * @defaultValue true
     * @group Props
     */
    readonly showHints = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Texts of the palette, merged with the `commandPalette` section of the translation and the default ones.
     * @group Props
     */
    readonly labels = input<Partial<CommandPaletteLabels> | undefined>();
    /**
     * Identifier of the search input.
     * @group Props
     */
    readonly inputId = input<string | undefined>();
    /**
     * Accessible name of the search input. Defaults to the inputLabel label.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the search input.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Maximum height of the list.
     * @defaultValue '20rem'
     * @group Props
     */
    readonly scrollHeight = input<string>('20rem');
    /**
     * Whether the list is rendered with a virtual scroll, for long lists. Requires virtualScrollItemSize; group headings take one row each.
     * @defaultValue false
     * @group Props
     */
    readonly virtualScroll = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Height of a row in pixels, for the virtual scroll.
     * @group Props
     */
    readonly virtualScrollItemSize = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
    /**
     * Options of the virtual scroller.
     * @group Props
     */
    readonly virtualScrollOptions = input<ScrollerOptions | undefined>();
    /**
     * Whether a click on the mask closes the palette.
     * @defaultValue true
     * @group Props
     */
    readonly dismissableMask = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the page behind the palette cannot scroll while it is open.
     * @defaultValue true
     * @group Props
     */
    readonly blockScroll = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Style class of the dialog, in the modal mode.
     * @group Props
     */
    readonly panelStyleClass = input<string | undefined>();
    /**
     * Style class of the mask, in the modal mode.
     * @group Props
     */
    readonly maskStyleClass = input<string | undefined>();
    /**
     * Target element to attach the dialog to, "body" or a template variable of another element.
     * @group Props
     */
    readonly appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
    /**
     * The motion options of the dialog.
     * @group Props
     */
    readonly motionOptions = input<MotionOptions | undefined>(undefined);
    /**
     * The motion options of the mask.
     * @group Props
     */
    readonly maskMotionOptions = input<MotionOptions | undefined>(undefined);

    /******************** Outputs ********************/

    /**
     * Emitted when a command runs, after its command callback.
     * @param {CommandPaletteSelectEvent} event - Custom select event.
     * @group Emits
     */
    readonly onSelect = output<CommandPaletteSelectEvent>();
    /**
     * Emitted when the query changes, once the delay has passed, and when a page opens or closes. Answer it by setting items for a server-side search.
     * @param {CommandPaletteSearchEvent} event - Custom search event.
     * @group Emits
     */
    readonly onSearch = output<CommandPaletteSearchEvent>();
    /**
     * Emitted when a nested page opens or the user goes back.
     * @param {CommandPalettePageChangeEvent} event - Custom page change event.
     * @group Emits
     */
    readonly onPageChange = output<CommandPalettePageChangeEvent>();
    /**
     * Emitted when the palette has opened.
     * @group Emits
     */
    readonly onShow = output<void>();
    /**
     * Emitted when the palette has closed.
     * @group Emits
     */
    readonly onHide = output<void>();

    /******************** Templates ********************/

    /**
     * Custom option content.
     * @param {CommandPaletteItemTemplateContext} context - item context.
     * @group Templates
     */
    readonly itemTemplate = contentChild<TemplateRef<CommandPaletteItemTemplateContext>>('item', { descendants: false });
    /**
     * Custom group heading.
     * @param {CommandPaletteGroupTemplateContext} context - group context.
     * @group Templates
     */
    readonly groupTemplate = contentChild<TemplateRef<CommandPaletteGroupTemplateContext>>('group', { descendants: false });
    /**
     * Custom content shown when there is no result.
     * @param {CommandPalettePanelTemplateContext} context - panel context.
     * @group Templates
     */
    readonly emptyTemplate = contentChild<TemplateRef<CommandPalettePanelTemplateContext>>('empty', { descendants: false });
    /**
     * Custom content above the search input.
     * @param {CommandPalettePanelTemplateContext} context - panel context.
     * @group Templates
     */
    readonly headerTemplate = contentChild<TemplateRef<CommandPalettePanelTemplateContext>>('header', { descendants: false });
    /**
     * Custom footer, in place of the key hints.
     * @param {CommandPalettePanelTemplateContext} context - panel context.
     * @group Templates
     */
    readonly footerTemplate = contentChild<TemplateRef<CommandPalettePanelTemplateContext>>('footer', { descendants: false });

    /******************** View ********************/

    readonly inputViewChild = viewChild<ElementRef<HTMLInputElement>>('input');

    readonly panelViewChild = viewChild<ElementRef<HTMLDivElement>>('panelEl');

    readonly listContainerViewChild = viewChild<ElementRef<HTMLDivElement>>('listContainer');

    readonly itemsViewChild = viewChild<ElementRef<HTMLDivElement>>('items');

    readonly scroller = viewChild<Scroller>('scroller');

    readonly dialogViewChild = viewChild(Dialog);

    /******************** State ********************/

    /** Index of the active option, -1 when none. */
    readonly activeIndex = linkedSignal<CommandPaletteOption[], number>({
        // A new list activates its first enabled option, at once: a key pressed right after typing acts on the new list.
        source: () => this.options(),
        computation: (options) => options.find((option) => !option.disabled)?.index ?? -1
    });

    /** The items whose pages are open, from the root page. */
    readonly path = signal<CommandPaletteItem[]>([]);

    /** Keys of the recently run commands, most recent first. */
    readonly recentKeys = signal<string[]>([]);

    /** Whether the device is an Apple one, for the shortcut hints. */
    readonly isMac = signal<boolean>(false);

    private opened = false;

    private previouslyFocused: HTMLElement | null = null;

    private searchTimeout: ReturnType<typeof setTimeout> | undefined;

    private documentKeydownListener: (() => void) | null = null;

    /** Last pointer position, to tell a real mouse move from one caused by the list moving under a still pointer. */
    private pointer: [number, number] | null = null;

    readonly translation = injectTranslation();

    private readonly locale = injectLocale();

    readonly _id = uuid('pn_id_');

    readonly titleId = `${this._id}_title`;

    readonly listId = `${this._id}_list`;

    /**
     * Names of the keyboard keys of the shortcut hints, from the `keyNames` group of the translation.
     */
    readonly keyNames = injectKeyNames();

    /**
     * Texts of the palette: the labels input, then the `commandPalette` section of the translation, then the emptySearchMessage of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<CommandPaletteLabels>('commandPalette', COMMANDPALETTE_DEFAULT_LABELS, () => {
        const translation = this.translation();
        const legacy: Partial<CommandPaletteLabels> = translation.emptySearchMessage && translation.commandPalette?.['emptyMessage'] === undefined ? { emptyMessage: translation.emptySearchMessage } : {};
        // The escape key cap takes the shared name of the key unless the commandPalette section names it.
        const escape: Partial<CommandPaletteLabels> = translation.commandPalette?.['escapeKey'] === undefined ? { escapeKey: this.keyNames().escape } : {};
        return { ...legacy, ...escape, ...definedEntries(this.labels()) };
    });

    /** The item whose page is open, null on the root page. */
    readonly page = computed<CommandPaletteItem | null>(() => this.path().at(-1) ?? null);

    readonly currentItems = computed<CommandPaletteItem[]>(() => {
        const page = this.page();
        return (page ? page.children : this.items()) ?? [];
    });

    readonly placeholderText = computed(() => this.page()?.placeholder || this.placeholder() || this.label('placeholder'));

    readonly recentItems = computed<CommandPaletteItem[]>(() => {
        const keys = this.recentKeys();
        if (!keys.length) {
            return [];
        }
        const all = new Map<string, CommandPaletteItem>();
        const walk = (items: CommandPaletteItem[] | null | undefined) => {
            for (const item of items ?? []) {
                if (!isVisible(item)) continue;
                if (item.items) {
                    walk(item.items);
                } else {
                    const key = itemKey(item);
                    if (key && !item.children && !all.has(key)) {
                        all.set(key, item);
                    }
                    walk(item.children);
                }
            }
        };
        walk(this.items());
        return keys
            .map((key) => all.get(key))
            .filter((item): item is CommandPaletteItem => !!item)
            .slice(0, this.recentLimit());
    });

    readonly sections = computed<CommandPaletteSection[]>(() => {
        const query = this.query().trim();
        const filtering = !!query && this.shouldFilter();
        const filter = this.filter();
        const raw: RawSection[] = [];

        if (this.recent() && !query && !this.path().length && this.recentItems().length) {
            raw.push({ key: 'recent', group: undefined, label: this.label('recent'), items: this.recentItems() });
        }
        let loose: RawSection | null = null;
        this.currentItems().forEach((item, i) => {
            if (!isVisible(item)) return;
            if (item.items) {
                loose = null;
                raw.push({ key: `g${i}`, group: item, label: item.label ?? '', items: item.items });
            } else {
                if (!loose) {
                    loose = { key: `l${i}`, group: undefined, label: undefined, items: [] };
                    raw.push(loose);
                }
                loose.items.push(item);
            }
        });

        let sections = raw.map<CommandPaletteSection & { best: number }>((section) => {
            const options: CommandPaletteOption[] = [];
            section.items.forEach((item, i) => {
                if (!isVisible(item) || item.items) return;
                let score = 0;
                let matches: number[] | null = null;
                if (filtering) {
                    if (filter) {
                        const result = filter(item, query);
                        if (result === false || (typeof result === 'number' && !(result > 0))) return;
                        score = result === true ? 1 : (result as number);
                    } else {
                        const labelMatch = commandPaletteFuzzyMatch(item.label, query, this.locale());
                        let keywordScore = -Infinity;
                        for (const keyword of item.keywords ?? []) {
                            const match = commandPaletteFuzzyMatch(keyword, query, this.locale());
                            if (match) keywordScore = Math.max(keywordScore, match.score * 0.8);
                        }
                        if (!labelMatch && keywordScore === -Infinity) return;
                        score = Math.max(labelMatch?.score ?? -Infinity, keywordScore);
                        matches = labelMatch && labelMatch.score >= keywordScore ? labelMatch.matches : null;
                    }
                }
                options.push({
                    item,
                    key: `${section.key}_${i}`,
                    index: -1,
                    score,
                    segments: this.toSegments(item.label ?? '', matches),
                    shortcut: this.shortcutKeys(item),
                    disabled: !!item.disabled
                });
            });
            if (filtering) {
                options.sort((a, b) => b.score - a.score);
            }
            return { ...section, options, best: options.reduce((best, option) => Math.max(best, option.score), -Infinity) };
        });
        sections = sections.filter((section) => section.options.length);
        if (filtering) {
            sections.sort((a, b) => b.best - a.best);
        }
        let index = 0;
        return sections.map(({ key, group, label, options }) => ({ key, group, label, options: options.map((option) => ({ ...option, index: index++ })) }));
    });

    readonly options = computed<CommandPaletteOption[]>(() => this.sections().flatMap((section) => section.options));

    readonly rows = computed<CommandPaletteRow[]>(() =>
        this.sections().flatMap((section) => [...(section.label != null ? [{ key: `h_${section.key}`, section, option: undefined }] : []), ...section.options.map((option) => ({ key: option.key, section, option }))])
    );

    readonly hasOptions = computed(() => this.options().length > 0);

    readonly activeOption = computed(() => this.options()[this.activeIndex()]);

    readonly activeOptionId = computed(() => (this.activeOption() ? this.optionId(this.activeIndex()) : undefined));

    readonly isOpen = computed(() => this.inline() || this.visible());

    readonly liveMessage = computed(() => {
        if (!this.isOpen()) {
            return '';
        }
        const count = this.options().length;
        const results = count ? formatMessage(this.label('resultsMessage'), { 0: count, count }, this.locale()) : this.loading() ? this.label('loadingMessage') : this.label('emptyMessage');
        const page = this.page();
        return page && !this.query() ? `${formatMessage(this.label('pageMessage'), [page.label ?? ''], this.locale())}, ${results}` : results;
    });

    readonly panelContext = computed<CommandPalettePanelTemplateContext>(() => ({
        query: this.query(),
        page: this.page(),
        path: this.path(),
        count: this.options().length,
        loading: this.loading()
    }));

    readonly dataP = computed(() =>
        this.cn({
            inline: this.inline(),
            open: this.isOpen(),
            loading: this.loading()
        })
    );

    /******************** Public API ********************/

    /**
     * Opens the palette, or gives the focus to its search input in the inline mode.
     * @group Method
     */
    show() {
        if (this.inline()) {
            this.focus();
            return;
        }
        if (!this.visible()) {
            if (isPlatformBrowser(this.platformId)) {
                this.previouslyFocused = this.document.activeElement as HTMLElement | null;
            }
            this.visible.set(true);
        }
    }

    /**
     * Closes the palette. The focus goes back to the element that had it before.
     * @group Method
     */
    hide() {
        if (!this.inline() && this.visible()) {
            this.visible.set(false);
        }
    }

    /**
     * Opens the palette when it is closed, closes it when it is open.
     * @group Method
     */
    toggle() {
        if (this.visible() && !this.inline()) {
            this.hide();
        } else {
            this.show();
        }
    }

    /**
     * Gives the focus to the search input.
     * @group Method
     */
    focus() {
        this.inputViewChild()?.nativeElement.focus();
    }

    /**
     * Opens the page of an item that has children.
     * @param {CommandPaletteItem} item - The item.
     * @group Method
     */
    openPage(item: CommandPaletteItem) {
        if (!item.children) {
            return;
        }
        this.setPath([...this.path(), item]);
    }

    /**
     * Goes back to the previous page.
     * @returns Whether there was a page to leave.
     * @group Method
     */
    back(): boolean {
        if (!this.path().length) {
            return false;
        }
        this.setPath(this.path().slice(0, -1));
        return true;
    }

    /**
     * Goes back to a page of the breadcrumb: 0 for the root page.
     * @param {number} depth - Number of pages to keep open.
     * @group Method
     */
    goTo(depth: number) {
        if (depth < this.path().length) {
            this.setPath(this.path().slice(0, Math.max(0, depth)));
        }
        this.focus();
    }

    /**
     * Runs a command as if it had been chosen: opens its page when it has children, runs its command callback, navigates to its
     * routerLink or url, remembers it in the recent group and closes the palette unless closeOnSelect is false.
     * @param {CommandPaletteItem} item - The command.
     * @param {Event} event - Browser event.
     * @group Method
     */
    select(item: CommandPaletteItem, event: Event = new Event('select')) {
        if (!item || item.disabled) {
            return;
        }
        if (item.children) {
            this.openPage(item);
            return;
        }
        const query = this.query();
        const path = this.path();
        this.addRecent(item);
        item.command?.({ originalEvent: event, item });
        this.onSelect.emit({ originalEvent: event, item, query, path });
        this.navigate(item);
        if (!this.inline() && (item.closeOnSelect ?? this.closeOnSelect())) {
            this.hide();
        }
    }

    /**
     * Forgets the recent commands.
     * @group Method
     */
    clearRecent() {
        this.recentKeys.set([]);
        this.saveRecent();
    }

    /******************** Template helpers ********************/

    label(key: keyof CommandPaletteLabels): string {
        return this.mergedLabels()[key];
    }

    optionId(index: number) {
        return `${this._id}_option_${index}`;
    }

    groupId(section: CommandPaletteSection) {
        return `${this._id}_group_${section.key}`;
    }

    itemContext(option: CommandPaletteOption): CommandPaletteItemTemplateContext {
        return { $implicit: option.item, index: option.index, active: this.activeIndex() === option.index, query: this.query(), segments: option.segments, shortcut: option.shortcut };
    }

    groupContext(section: CommandPaletteSection): CommandPaletteGroupTemplateContext {
        return { $implicit: section.group, label: section.label ?? '', count: section.options.length };
    }

    getPTOptions(option: CommandPaletteOption) {
        return this.ptm('option', { context: { item: option.item, index: option.index, active: this.activeIndex() === option.index, disabled: option.disabled } });
    }

    /** The keys of the shortcut hint of an item. */
    shortcutKeys(item: CommandPaletteItem): string[] {
        const shortcut = item.shortcut;
        if (!shortcut) return [];
        if (Array.isArray(shortcut)) return shortcut;
        const mac = this.isMac();
        const names = this.keyNames();
        return splitShortcut(shortcut).map((part) => {
            const lower = part.toLowerCase();
            // The Enter key is written as a symbol on every platform, as in the footer hints.
            if (lower === 'enter' || lower === 'return') return '↵';
            if (mac && MAC_KEY_SYMBOLS[lower]) return MAC_KEY_SYMBOLS[lower];
            const name = keyName(lower === 'mod' ? 'ctrl' : part, names);
            if (name) return name;
            return part.length === 1 ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1);
        });
    }

    /******************** Events ********************/

    onInput(event: Event) {
        const value = (event.target as HTMLInputElement).value;
        this.query.set(value);
        this.scheduleSearch();
    }

    onKeyDown(event: KeyboardEvent) {
        // keyCode 229: Safari sends the key that ends an IME composition after compositionend, with isComposing false.
        if (event.isComposing || event.keyCode === 229) {
            return;
        }
        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                this.move(1);
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.move(-1);
                break;
            case 'Home':
                if (this.hasOptions()) {
                    event.preventDefault();
                    this.moveTo(this.enabledIndexes()[0]);
                }
                break;
            case 'End':
                if (this.hasOptions()) {
                    event.preventDefault();
                    this.moveTo(this.enabledIndexes().at(-1));
                }
                break;
            case 'PageDown':
                if (this.hasOptions()) {
                    event.preventDefault();
                    this.move(this.pageSize(), false);
                }
                break;
            case 'PageUp':
                if (this.hasOptions()) {
                    event.preventDefault();
                    this.move(-this.pageSize(), false);
                }
                break;
            case 'Enter': {
                const option = this.activeOption();
                event.preventDefault();
                if (option) {
                    this.select(option.item, event);
                }
                break;
            }
            case 'Backspace':
                if (!(event.target as HTMLInputElement).value && this.path().length) {
                    event.preventDefault();
                    this.back();
                }
                break;
            case 'Escape':
                // The dialog closes on Escape; in place, Escape clears the query, then leaves the page.
                if (this.inline()) {
                    if (this.query()) {
                        event.preventDefault();
                        this.setQuery('');
                    } else if (this.back()) {
                        event.preventDefault();
                    }
                }
                break;
        }
    }

    onOptionClick(event: MouseEvent, option: CommandPaletteOption) {
        if (option.disabled) {
            return;
        }
        this.activeIndex.set(option.index);
        this.select(option.item, event);
        this.focus();
    }

    onOptionMouseMove(event: MouseEvent, option: CommandPaletteOption) {
        // Browsers send a mousemove when the list changes under a still pointer: only a real move activates an option.
        const moved = !this.pointer || this.pointer[0] !== event.clientX || this.pointer[1] !== event.clientY;
        this.pointer = [event.clientX, event.clientY];
        if (moved && !option.disabled && this.activeIndex() !== option.index) {
            this.activeIndex.set(option.index);
        }
    }

    onDialogVisibleChange(visible: boolean) {
        this.visible.set(visible);
    }

    onDialogShow() {
        this.focus();
        this.onShow.emit();
    }

    onDialogHide() {
        this.opened = false;
        const previous = this.previouslyFocused;
        this.previouslyFocused = null;
        const active = this.document.activeElement;
        const panel = this.panelViewChild()?.nativeElement;
        // Back to the element that had the focus, unless the command moved it elsewhere.
        if (previous?.isConnected && (!active || active === this.document.body || panel?.contains(active))) {
            previous.focus();
        }
        clearTimeout(this.searchTimeout);
        this.path.set([]);
        this.query.set('');
        this.pointer = null;
        this.onHide.emit();
    }

    onAfterViewInit() {
        if (isPlatformBrowser(this.platformId)) {
            this.documentKeydownListener = this.renderer.listen(this.document, 'keydown', (event: KeyboardEvent) => this.onDocumentKeyDown(event));
        }
    }

    onDestroy() {
        clearTimeout(this.searchTimeout);
        this.documentKeydownListener?.();
        this.documentKeydownListener = null;
    }

    /******************** Internals ********************/

    private onDocumentKeyDown(event: KeyboardEvent) {
        const shortcut = this.shortcut();
        if (!shortcut || event.defaultPrevented || event.repeat || event.isComposing) {
            return;
        }
        const parsed = parseShortcut(shortcut);
        if (!parsed || !this.matchesShortcut(event, parsed)) {
            return;
        }
        const modified = parsed.mod || parsed.ctrl || parsed.meta || parsed.alt;
        if (!modified && this.isEditable(event.target)) {
            return;
        }
        event.preventDefault();
        this.toggle();
    }

    private matchesShortcut(event: KeyboardEvent, shortcut: ParsedShortcut) {
        const key = event.key?.toLowerCase();
        if (key !== shortcut.key) {
            return false;
        }
        if (shortcut.mod) {
            if (!(event.ctrlKey || event.metaKey)) return false;
        } else if (event.ctrlKey !== shortcut.ctrl || event.metaKey !== shortcut.meta) {
            return false;
        }
        if (event.altKey !== shortcut.alt) {
            return false;
        }
        // Shift is part of keys such as ? or + on many layouts: it only has to match when the shortcut is a letter or names it.
        return shortcut.shift ? event.shiftKey : !event.shiftKey || !/^[a-z0-9]$/.test(shortcut.key);
    }

    private isEditable(target: EventTarget | null) {
        const element = target as HTMLElement | null;
        if (!element || !element.tagName) return false;
        return element.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName);
    }

    private enabledIndexes(): number[] {
        return this.options()
            .filter((option) => !option.disabled)
            .map((option) => option.index);
    }

    private move(delta: number, wrap = this.loop()) {
        const enabled = this.enabledIndexes();
        if (!enabled.length) {
            return;
        }
        const position = enabled.indexOf(this.activeIndex());
        let next: number;
        if (position === -1) {
            next = delta > 0 ? 0 : enabled.length - 1;
        } else {
            next = position + delta;
            if (next < 0 || next >= enabled.length) {
                next = wrap && Math.abs(delta) === 1 ? (next + enabled.length) % enabled.length : Math.max(0, Math.min(enabled.length - 1, next));
            }
        }
        this.moveTo(enabled[next]);
    }

    private moveTo(index: number | undefined) {
        if (index === undefined) {
            return;
        }
        this.activeIndex.set(index);
        this.scrollInView(index);
    }

    private pageSize() {
        const container = this.listContainerViewChild()?.nativeElement;
        const option = container?.querySelector<HTMLElement>('[role="option"]');
        const height = this.virtualScroll() ? this.virtualScrollItemSize() : option?.offsetHeight;
        const viewport = this.virtualScroll() ? container?.querySelector<HTMLElement>('.p-virtualscroller')?.clientHeight : container?.clientHeight;
        return height && viewport ? Math.max(1, Math.floor(viewport / height) - 1) : 10;
    }

    private scrollInView(index: number) {
        const element = this.listContainerViewChild()?.nativeElement.querySelector<HTMLElement>(`[id="${this.optionId(index)}"]`);
        if (element) {
            element.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
        } else if (this.virtualScroll()) {
            const row = this.rows().findIndex((r) => r.option?.index === index);
            if (row >= 0) this.scroller()?.scrollToIndex(row);
        }
    }

    private setPath(path: CommandPaletteItem[]) {
        this.path.set(path);
        this.setQuery('');
        const page = path.at(-1) ?? null;
        this.onPageChange.emit({ page, path });
    }

    private setQuery(query: string) {
        const input = this.inputViewChild()?.nativeElement;
        if (input) {
            input.value = query;
        }
        this.query.set(query);
        clearTimeout(this.searchTimeout);
        this.onSearch.emit({ query, page: this.page() });
    }

    private scheduleSearch() {
        clearTimeout(this.searchTimeout);
        const emit = () => this.onSearch.emit({ query: this.query(), page: this.page() });
        if (this.delay() > 0) {
            this.searchTimeout = setTimeout(emit, this.delay());
        } else {
            emit();
        }
    }

    private navigate(item: CommandPaletteItem) {
        if (item.routerLink != null && this.router) {
            const commands = Array.isArray(item.routerLink) ? item.routerLink : [item.routerLink];
            this.router.navigate(commands, { queryParams: item.queryParams, fragment: item.fragment });
        } else if (item.url && isPlatformBrowser(this.platformId)) {
            const view = this.document.defaultView;
            if (item.target && item.target !== '_self') {
                view?.open(item.url, item.target, 'noopener');
            } else {
                view?.location.assign(item.url);
            }
        }
    }

    private toSegments(label: string, matches: number[] | null): CommandPaletteLabelSegment[] {
        if (!matches?.length) {
            return label ? [{ text: label, match: false }] : [];
        }
        const matched = new Set(matches);
        const segments: CommandPaletteLabelSegment[] = [];
        for (let i = 0; i < label.length; i++) {
            const match = matched.has(i);
            const last = segments.at(-1);
            if (last && last.match === match) {
                last.text += label[i];
            } else {
                segments.push({ text: label[i], match });
            }
        }
        return segments;
    }

    private addRecent(item: CommandPaletteItem) {
        if (!this.recent()) {
            return;
        }
        const key = itemKey(item);
        if (!key) {
            return;
        }
        this.recentKeys.update((keys) => [key, ...keys.filter((k) => k !== key)].slice(0, Math.max(this.recentLimit(), 0) * 2 || 10));
        this.saveRecent();
    }

    private loadRecent() {
        const key = this.recentStorageKey();
        if (!key || !isPlatformBrowser(this.platformId)) {
            return;
        }
        try {
            const stored = JSON.parse(this.document.defaultView?.localStorage.getItem(key) ?? '[]');
            if (Array.isArray(stored)) {
                this.recentKeys.set(stored.filter((value) => typeof value === 'string'));
            }
        } catch {
            // Storage blocked or invalid content: the recent group starts empty.
        }
    }

    private saveRecent() {
        const key = this.recentStorageKey();
        if (!key || !isPlatformBrowser(this.platformId)) {
            return;
        }
        try {
            this.document.defaultView?.localStorage.setItem(key, JSON.stringify(this.recentKeys()));
        } catch {
            // Storage blocked or full: the recent commands stay in memory.
        }
    }
}

@NgModule({
    imports: [CommandPalette, SharedModule],
    exports: [CommandPalette, SharedModule]
})
export class CommandPaletteModule {}
