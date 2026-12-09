import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { DialogPassThrough } from '@exhaustive-ui/core/types/dialog';
import type { VirtualScrollerPassThrough } from '@exhaustive-ui/core/types/scroller';
import type { IconValue } from '@exhaustive-ui/core/types/icon';

/**
 * Custom pass-through(pt) options.
 * @template I Type of instance.
 *
 * @see {@link CommandPalette.pt}
 * @group Interface
 */
export interface CommandPalettePassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the Dialog component of the modal mode.
     * @see {@link DialogPassThrough}
     */
    pcDialog?: DialogPassThrough;
    /**
     * Used to pass attributes to the panel's DOM element, inside the dialog or in place in the inline mode.
     */
    panel?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the breadcrumb navigation of the nested pages.
     */
    breadcrumb?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the list of the breadcrumb.
     */
    breadcrumbList?: PassThroughOption<HTMLOListElement, I>;
    /**
     * Used to pass attributes to an item of the breadcrumb.
     */
    breadcrumbItem?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the button of a breadcrumb item.
     */
    breadcrumbButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the search row.
     */
    search?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the search icon.
     */
    searchIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the search input.
     */
    input?: PassThroughOption<HTMLInputElement, I>;
    /**
     * Used to pass attributes to the loading icon of the search row.
     */
    loaderIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the list container's DOM element.
     */
    listContainer?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the Scroller component of the virtual scroll.
     * @see {@link VirtualScrollerPassThrough}
     */
    pcScroller?: VirtualScrollerPassThrough;
    /**
     * Used to pass attributes to the listbox's DOM element.
     */
    list?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a group's DOM element.
     */
    group?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the heading of a group.
     */
    groupHeading?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the element that holds the options of a group.
     */
    groupItems?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to an option's DOM element.
     */
    option?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the icon of an option.
     */
    optionIcon?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the element that holds the label and the description of an option.
     */
    optionContent?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the label of an option.
     */
    optionLabel?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the description of an option.
     */
    optionDescription?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the shortcut hint of an option.
     */
    optionShortcut?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the arrow of an option that opens a page.
     */
    optionChevron?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the empty message's DOM element.
     */
    emptyMessage?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the loading message's DOM element, shown while loading without results.
     */
    loader?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the footer's DOM element.
     */
    footer?: PassThroughOption<HTMLDivElement, I>;
}

/**
 * Defines valid pass-through options in CommandPalette.
 * @see {@link CommandPalettePassThroughOptions}
 *
 * @template I Type of instance.
 */
export type CommandPalettePassThrough<I = unknown> = PassThrough<I, CommandPalettePassThroughOptions<I>>;

/**
 * A command of the palette, a group of commands or a command that opens a page of other commands.
 * @group Interface
 */
export interface CommandPaletteItem {
    /**
     * Unique identifier of the command, used to remember it in the recent group. Defaults to the label.
     */
    id?: string;
    /**
     * Text of the command, searched and highlighted. For a group, the text of its heading.
     */
    label?: string;
    /**
     * Secondary text shown under the label.
     */
    description?: string;
    /**
     * Icon of the command: a CSS class such as `pi pi-file`, or an icon of `@exhaustive-ui/icons` such as `file`, drawn inline as an svg.
     */
    icon?: IconValue;
    /**
     * Other words that find the command, such as synonyms. They are searched but not shown.
     */
    keywords?: string[];
    /**
     * Shortcut hint shown at the end of the command, rendered as keys: `mod+shift+p`, or the keys themselves such as `['⌘', 'K']`.
     * `mod` reads ⌘ on Apple devices and Ctrl elsewhere. The palette only shows it; the application handles the shortcut.
     */
    shortcut?: string | string[];
    /**
     * Whether the command cannot be run. It is skipped by the keyboard.
     */
    disabled?: boolean;
    /**
     * Whether the command or the group is shown.
     */
    visible?: boolean;
    /**
     * Callback run when the command is chosen.
     */
    command?(event: CommandPaletteCommandEvent): void;
    /**
     * Route the router navigates to when the command is chosen.
     */
    routerLink?: any;
    /**
     * Query parameters of the routerLink navigation.
     */
    queryParams?: { [k: string]: any };
    /**
     * Fragment of the routerLink navigation.
     */
    fragment?: string;
    /**
     * External link opened when the command is chosen.
     */
    url?: string;
    /**
     * Target of the url, `_blank` to open it in a new tab.
     */
    target?: string;
    /**
     * The commands of a group: the item is rendered as a heading followed by them.
     */
    items?: CommandPaletteItem[];
    /**
     * The commands of a nested page: choosing the item opens them in place of the current list.
     */
    children?: CommandPaletteItem[];
    /**
     * Placeholder of the search input on the page opened by the item.
     */
    placeholder?: string;
    /**
     * Whether the palette closes after the command runs. Defaults to the closeOnSelect input.
     */
    closeOnSelect?: boolean;
    /**
     * Style class of the option.
     */
    styleClass?: string;
    /**
     * Any data the application attaches to the command.
     */
    data?: any;
}

/**
 * Event given to the command callback of an item.
 * @group Events
 */
export interface CommandPaletteCommandEvent {
    /**
     * Browser event.
     */
    originalEvent: Event;
    /**
     * The command that was chosen.
     */
    item: CommandPaletteItem;
}

/**
 * Custom select event, emitted when a command runs.
 * @see {@link CommandPalette.onSelect}
 * @group Events
 */
export interface CommandPaletteSelectEvent {
    /**
     * Browser event.
     */
    originalEvent: Event;
    /**
     * The command that was chosen.
     */
    item: CommandPaletteItem;
    /**
     * The query typed when it was chosen.
     */
    query: string;
    /**
     * The items that opened the current page, from the root page.
     */
    path: CommandPaletteItem[];
}

/**
 * Custom search event, emitted after the query changes, once the delay has passed.
 * @see {@link CommandPalette.onSearch}
 * @group Events
 */
export interface CommandPaletteSearchEvent {
    /**
     * The query typed in the search input.
     */
    query: string;
    /**
     * The item whose page is open, null on the root page.
     */
    page: CommandPaletteItem | null;
}

/**
 * Custom page change event, emitted when a nested page opens or the user goes back.
 * @see {@link CommandPalette.onPageChange}
 * @group Events
 */
export interface CommandPalettePageChangeEvent {
    /**
     * The item whose page is open, null on the root page.
     */
    page: CommandPaletteItem | null;
    /**
     * The items that opened the current page, from the root page.
     */
    path: CommandPaletteItem[];
}

/**
 * Filter that replaces the built-in fuzzy matching. It returns false or 0 to hide the item, true or a positive score to show it; items with a higher score come first.
 * @group Types
 */
export type CommandPaletteFilter = (item: CommandPaletteItem, query: string) => boolean | number;

/**
 * A part of a label, matched by the query or not.
 * @group Interface
 */
export interface CommandPaletteLabelSegment {
    /**
     * Text of the part.
     */
    text: string;
    /**
     * Whether the characters were matched by the query.
     */
    match: boolean;
}

/**
 * Texts of CommandPalette, replaceable through the labels input.
 * @group Interface
 */
export interface CommandPaletteLabels {
    /** Accessible name of the dialog. */
    title: string;
    /** Placeholder of the search input. */
    placeholder: string;
    /** Accessible name of the search input. */
    inputLabel: string;
    /** Accessible name of the listbox. */
    listLabel: string;
    /** Heading of the recent group. */
    recent: string;
    /** First item of the breadcrumb, the root page. */
    root: string;
    /** Accessible name of the breadcrumb. */
    breadcrumb: string;
    /** Shown and announced when there is no result. Defaults to the emptySearchMessage of the translation. */
    emptyMessage: string;
    /** Shown and announced while loading without results. */
    loadingMessage: string;
    /**
     * Announced when results are shown. `{count}` (or `{0}`) is their number, as an ICU plural message:
     * `{count, plural, one {# result} other {# results}}`.
     */
    resultsMessage: string;
    /** Announced when a page opens, `{0}` being its label. */
    pageMessage: string;
    /** Footer hint of the arrow keys. */
    navigateHint: string;
    /** Footer hint of the enter key. */
    selectHint: string;
    /** Footer hint of the escape key. */
    closeHint: string;
    /** Footer hint of the backspace key on a nested page. */
    backHint: string;
    /** Footer key cap of the escape key, shown before the closeHint. Defaults to `escape` of the `keyNames` group of the translation. */
    escapeKey: string;
}

/**
 * Context of the item template.
 * @group Interface
 */
export interface CommandPaletteItemTemplateContext {
    /**
     * The command.
     */
    $implicit: CommandPaletteItem;
    /**
     * Index of the option among the shown options.
     */
    index: number;
    /**
     * Whether the option is the active one, highlighted by the keyboard or the mouse.
     */
    active: boolean;
    /**
     * The current query.
     */
    query: string;
    /**
     * The label split into matched and unmatched parts, to render the highlights.
     */
    segments: CommandPaletteLabelSegment[];
    /**
     * The keys of the shortcut hint.
     */
    shortcut: string[];
}

/**
 * Context of the group template.
 * @group Interface
 */
export interface CommandPaletteGroupTemplateContext {
    /**
     * The group item, undefined for the recent group.
     */
    $implicit: CommandPaletteItem | undefined;
    /**
     * Text of the heading.
     */
    label: string;
    /**
     * Number of options shown in the group.
     */
    count: number;
}

/**
 * Context of the header, footer and empty templates.
 * @group Interface
 */
export interface CommandPalettePanelTemplateContext {
    /**
     * The current query.
     */
    query: string;
    /**
     * The item whose page is open, null on the root page.
     */
    page: CommandPaletteItem | null;
    /**
     * The items that opened the current page, from the root page.
     */
    path: CommandPaletteItem[];
    /**
     * Number of options shown.
     */
    count: number;
    /**
     * Whether results are loading.
     */
    loading: boolean;
}

/**
 * Defines valid templates in CommandPalette.
 * @group Templates
 */
export interface CommandPaletteTemplates {
    /**
     * Custom option content.
     * @param {CommandPaletteItemTemplateContext} context - item context.
     */
    item(context: CommandPaletteItemTemplateContext): TemplateRef<CommandPaletteItemTemplateContext>;
    /**
     * Custom group heading.
     * @param {CommandPaletteGroupTemplateContext} context - group context.
     */
    group(context: CommandPaletteGroupTemplateContext): TemplateRef<CommandPaletteGroupTemplateContext>;
    /**
     * Custom content shown when there is no result.
     * @param {CommandPalettePanelTemplateContext} context - panel context.
     */
    empty(context: CommandPalettePanelTemplateContext): TemplateRef<CommandPalettePanelTemplateContext>;
    /**
     * Custom content above the search input.
     * @param {CommandPalettePanelTemplateContext} context - panel context.
     */
    header(context: CommandPalettePanelTemplateContext): TemplateRef<CommandPalettePanelTemplateContext>;
    /**
     * Custom footer, in place of the key hints.
     * @param {CommandPalettePanelTemplateContext} context - panel context.
     */
    footer(context: CommandPalettePanelTemplateContext): TemplateRef<CommandPalettePanelTemplateContext>;
}
