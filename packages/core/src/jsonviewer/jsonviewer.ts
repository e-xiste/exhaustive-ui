import { Clipboard } from '@angular/cdk/clipboard';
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
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { formatMessage, injectLabels, injectLocale, injectTextMatcher, injectTranslation } from '@exhaustive-ui/core/config';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { DateAdapter, parseIso } from '@exhaustive-ui/core/date';
import type {
    JsonViewerCopyEvent,
    JsonViewerErrorTemplateContext,
    JsonViewerFilterMode,
    JsonViewerKey,
    JsonViewerKeyTemplateContext,
    JsonViewerLabels,
    JsonViewerNode,
    JsonViewerNodeSelectEvent,
    JsonViewerNodeToggleEvent,
    JsonViewerParseError,
    JsonViewerPassThrough,
    JsonViewerPathFormat,
    JsonViewerValueTemplateContext,
    JsonViewerValueType
} from '@exhaustive-ui/core/types/jsonviewer';
import { uuid } from '@exhaustive-ui/utils';
import { escapeJsonPointerSegment, formatJsonViewerPath, jsonViewerRanges, jsonViewerTypeOf, parseJsonViewerText, splitJsonViewerMatches, stringifyJsonViewerValue } from './jsonviewer.utils';
import { JsonViewerStyle } from './style/jsonviewerstyle';

/**
 * Default texts of JsonViewer.
 * @group Constants
 */
export const JSONVIEWER_DEFAULT_LABELS: JsonViewerLabels = {
    tree: 'JSON',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    filter: 'Search keys and values',
    matchCount: '{0} of {1}',
    noMatches: 'No results found',
    matchesAnnouncement: '{count, plural, one {{total} match} other {{total} matches}}',
    previousMatch: 'Previous match',
    nextMatch: 'Next match',
    copyValue: 'Copy value of {0}',
    copyPath: 'Copy path of {0}',
    valueCopied: 'Value copied',
    pathCopied: 'Path {0} copied',
    copyFailed: 'The text could not be copied',
    showMore: '{count, plural, one {Show # more character} other {Show # more characters}}',
    showLess: 'Show less',
    keys: '{count, plural, one {# key} other {# keys}}',
    items: '{count, plural, one {# item} other {# items}}',
    range: '[{0} … {1}]',
    circular: '[Circular]',
    invalidDate: 'Invalid Date',
    anonymousFunction: 'anonymous',
    parseError: 'Invalid JSON',
    parseErrorPosition: 'Line {0}, column {1}',
    empty: 'No data'
};

/**
 * A visible row of the JsonViewer, with its texts.
 * @internal Rendering detail of JsonViewer, not part of the public API.
 */
export interface JsonViewerRow extends JsonViewerNode {
    /** Text of the key, null when no key is shown. */
    keyText: string | null;
    /** Text of the value, the summary of an object or array, or the label of a group. */
    text: string;
    /** Number of characters of a long string that are hidden, 0 when it is shown whole. */
    hidden: number;
    /** Whether a long string is shown whole after a click on show more. */
    full: boolean;
    keyMatch: boolean;
    valueMatch: boolean;
}

interface JsonViewerSearch {
    query: string;
    /** Identifiers of the matching nodes, in the order of the tree. */
    matches: string[];
    /** Whether a match is on the key (1), the value (2) or both. */
    info: Map<string, number>;
    /** Ancestors, groups included, of each match. */
    ancestors: Map<string, string[]>;
    /** Ancestors of every match: the nodes that stay visible in the filter mode. */
    visible: Set<string>;
    /** Ancestors of the first matches, expanded by the search. */
    autoExpand: Set<string>;
    /** Whether the search stopped before the end of a very large value. */
    partial: boolean;
}

type ParsedValue = { state: 'value'; value: unknown } | { state: 'empty' } | { state: 'error'; error: JsonViewerParseError };

/** Matches whose ancestors are expanded by a search; the next ones are revealed when they become the current match. */
const AUTO_EXPAND_MATCHES = 50;

/** Nodes read by a search at most, to stay responsive on huge values. */
const MAX_SEARCH_NODES = 200000;

const CHEVRON_ICON = 'M9 6l6 6-6 6';
const COPY_ICON = 'M9 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2zM5 15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2';
const PATH_ICON = 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7';
const CHECK_ICON = 'M5 12l5 5L20 7';
const SEARCH_ICON = 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35';
const UP_ICON = 'M18 15l-6-6-6 6';
const DOWN_ICON = 'M6 9l6 6 6-6';

/**
 * JsonViewer shows any JSON value as a read-only tree: typed colours, collapsible objects and arrays with their size, search with highlighted matches, copy of values and paths, and large values split into pages.
 * @group Components
 */
@Component({
    selector: 'p-json-viewer, p-jsonviewer',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule],
    template: `
        @if (showToolbar()) {
            <div [class]="cx('toolbar')" [pBind]="ptm('toolbar')">
                @if (filter()) {
                    <span [class]="cx('filter')">
                        <svg [class]="cx('filterIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path [attr.d]="searchIcon" /></svg>
                        <input
                            type="search"
                            [class]="cx('filterInput')"
                            [value]="filterValue()"
                            [attr.placeholder]="labelOf('filter')"
                            [attr.aria-label]="labelOf('filter')"
                            [attr.aria-controls]="treeId"
                            [attr.aria-describedby]="filterValue() ? countId : null"
                            autocomplete="off"
                            spellcheck="false"
                            (input)="onFilterInput($event)"
                            (keydown)="onFilterKeyDown($event)"
                            [pBind]="ptm('filterInput')"
                        />
                    </span>
                    @if (query()) {
                        <span [attr.id]="countId" [class]="cx('matchCount')" [pBind]="ptm('matchCount')">{{ matchCountText() }}</span>
                        <button type="button" [class]="cx('toolbarButton', { iconOnly: true })" [attr.aria-label]="labelOf('previousMatch')" [disabled]="!matchTotal()" (click)="previousMatch()" [pBind]="ptm('toolbarButton')">
                            <svg [class]="cx('toolbarIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path [attr.d]="upIcon" /></svg>
                        </button>
                        <button type="button" [class]="cx('toolbarButton', { iconOnly: true })" [attr.aria-label]="labelOf('nextMatch')" [disabled]="!matchTotal()" (click)="nextMatch()" [pBind]="ptm('toolbarButton')">
                            <svg [class]="cx('toolbarIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path [attr.d]="downIcon" /></svg>
                        </button>
                    }
                }
                @if (toolbar()) {
                    <span [class]="cx('toolbarEnd')">
                        <button type="button" [class]="cx('toolbarButton', { iconOnly: false })" [disabled]="!hasTree()" (click)="expandAll()" [pBind]="ptm('toolbarButton')">{{ labelOf('expandAll') }}</button>
                        <button type="button" [class]="cx('toolbarButton', { iconOnly: false })" [disabled]="!hasTree()" (click)="collapseAll()" [pBind]="ptm('toolbarButton')">{{ labelOf('collapseAll') }}</button>
                    </span>
                }
            </div>
        }
        @switch (parsed().state) {
            @case ('error') {
                @if (errorTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template; context: { $implicit: parseError(), error: parseError() }" />
                } @else {
                    <div [class]="cx('error')" [pBind]="ptm('error')">
                        <div [class]="cx('errorTitle')">{{ labelOf('parseError') }}</div>
                        <div [class]="cx('errorMessage')">{{ parseError()!.message }}</div>
                        @if (parseError()!.line !== null) {
                            <div [class]="cx('errorPosition')">{{ errorPositionText() }}</div>
                        }
                        @if (parseError()!.excerpt !== null) {
                            <pre
                                [class]="cx('errorExcerpt')"
                                tabindex="0"
                                role="group"
                                [attr.aria-label]="errorPositionText() || labelOf('parseError')">{{ excerptBefore() }}<mark [class]="cx('errorMark')">{{ excerptAt() }}</mark>{{ excerptAfter() }}</pre>
                        }
                    </div>
                }
            }
            @case ('empty') {
                <div [class]="cx('emptyMessage')" [pBind]="ptm('emptyMessage')">{{ labelOf('empty') }}</div>
            }
            @default {
                <div
                    #treeElement
                    role="tree"
                    [attr.id]="treeId"
                    [class]="cx('tree')"
                    [style.max-height]="scrollHeight() || null"
                    [attr.aria-label]="ariaLabelledBy() ? null : ariaLabel() || labelOf('tree')"
                    [attr.aria-labelledby]="ariaLabelledBy() || null"
                    (keydown)="onTreeKeyDown($event)"
                    [pBind]="ptm('tree')"
                >
                    @for (row of rows(); track row.id; let index = $index) {
                        <div
                            role="treeitem"
                            [class]="cx('node', { row, match: row.keyMatch || row.valueMatch, current: row.id === currentMatchId() })"
                            [style.--p-jsonviewer-node-level]="row.level - 1"
                            [attr.tabindex]="row.id === tabbableId() ? 0 : -1"
                            [attr.aria-level]="row.level"
                            [attr.aria-posinset]="row.posinset"
                            [attr.aria-setsize]="row.setsize"
                            [attr.aria-expanded]="row.expandable ? row.expanded : null"
                            [attr.aria-labelledby]="treeId + '_' + index"
                            [attr.aria-keyshortcuts]="copyable() && !row.range ? 'Control+C Control+Shift+C' : null"
                            [attr.data-id]="row.id"
                            (click)="onNodeClick($event, row)"
                            (focus)="activeId.set(row.id)"
                            [pBind]="ptm('node')"
                        >
                            <span [class]="cx('toggler', { row })" aria-hidden="true" (click)="onTogglerClick($event, row)" [pBind]="ptm('toggler')">
                                @if (row.expandable) {
                                    <svg [class]="cx('togglerIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path [attr.d]="chevronIcon" /></svg>
                                }
                            </span>
                            <span [attr.id]="treeId + '_' + index" [class]="cx('nodeContent')">
                                @if (row.keyText !== null) {
                                    <span [class]="cx('key')" [pBind]="ptm('key')">
                                        @if (keyTemplate(); as template) {
                                            <ng-container *ngTemplateOutlet="template; context: keyContext(row)" />
                                        } @else {
                                            <ng-container *ngTemplateOutlet="textTemplate; context: { $implicit: row.keyText, match: row.keyMatch }" />
                                        }
                                    </span>
                                    <span [class]="cx('separator')">: </span>
                                }
                                @if (row.range) {
                                    <span [class]="cx('range')">{{ row.text }}</span>
                                } @else if (row.type === 'object' || row.type === 'array') {
                                    <span [class]="cx('summary')" [pBind]="ptm('summary')">{{ row.text }}</span>
                                } @else if (valueTemplateFor(row.type); as template) {
                                    <span [class]="cx('value', { type: row.type })" [pBind]="ptm('value')"><ng-container *ngTemplateOutlet="template; context: valueContext(row)" /></span>
                                } @else {
                                    <span [class]="cx('value', { type: row.type })" [pBind]="ptm('value')"><ng-container *ngTemplateOutlet="textTemplate; context: { $implicit: row.text, match: row.valueMatch }" /></span>
                                }
                            </span>
                            @if (row.hidden || row.full) {
                                <button type="button" tabindex="-1" [class]="cx('moreButton')" (click)="toggleString($event, row)" [pBind]="ptm('moreButton')">{{ row.full ? labelOf('showLess') : moreText(row) }}</button>
                            }
                            @if (copyable() && !row.range) {
                                <span [class]="cx('actions')" [pBind]="ptm('actions')">
                                    <button
                                        type="button"
                                        tabindex="-1"
                                        [class]="cx('copyButton', { copied: isCopied(row, 'value') })"
                                        [attr.aria-label]="copyLabel(row, 'value')"
                                        (click)="onCopyClick($event, row, 'value')"
                                        [pBind]="ptm('copyButton')"
                                    >
                                        <svg [class]="cx('copyIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                            <path [attr.d]="isCopied(row, 'value') ? checkIcon : copyIcon" />
                                        </svg>
                                    </button>
                                    <button type="button" tabindex="-1" [class]="cx('copyButton', { copied: isCopied(row, 'path') })" [attr.aria-label]="copyLabel(row, 'path')" (click)="onCopyClick($event, row, 'path')" [pBind]="ptm('copyButton')">
                                        <svg [class]="cx('copyIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                            <path [attr.d]="isCopied(row, 'path') ? checkIcon : pathIcon" />
                                        </svg>
                                    </button>
                                </span>
                            }
                        </div>
                    }
                </div>
            }
        }
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>

        <!-- the texts are bound without the whitespace around them, which would show as spaces in the tree -->
        <ng-template #textTemplate let-text let-match="match">
            @for (part of partsOf(text, match); track $index) {
                <ng-container *ngTemplateOutlet="part.match ? markTemplate : plainTemplate; context: { $implicit: part.text }" />
            }
        </ng-template>
        <ng-template #plainTemplate let-text>{{ text }}</ng-template>
        <ng-template #markTemplate let-text
            ><mark [class]="cx('highlight')" [pBind]="ptm('highlight')">{{ text }}</mark></ng-template
        >
    `,
    providers: [JsonViewerStyle, { provide: PARENT_INSTANCE, useExisting: JsonViewer }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class JsonViewer extends BaseComponent<JsonViewerPassThrough> {
    componentName = 'JsonViewer';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(JsonViewerStyle);

    private clipboard = inject(Clipboard);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        effect(() => {
            const parsed = this.parsed();
            if (parsed.state === 'error') {
                untracked(() => this.onParseError.emit(parsed.error));
            }
        });
        effect(() => {
            const search = this.search();
            clearTimeout(this.announceTimer);
            if (!search || !isPlatformBrowser(this.platformId)) {
                return;
            }
            const count = search.matches.length;
            untracked(() => {
                this.announceTimer = setTimeout(() => this.announce(count ? this.matchesText(count, search.partial) : this.labelOf('noMatches')), 500);
            });
        });
    }

    /**
     * Scrolls the tree, and only the tree, so that the current match is visible when the search changes.
     */
    private readonly revealCurrentMatch = effect(() => {
        const id = this.currentMatchId();
        this.rows();
        if (id === null) {
            return;
        }
        untracked(() =>
            this.afterRender(() => {
                const tree = this.treeElement()?.nativeElement;
                const element = this.rowElement(id);
                if (!tree || !element || tree.scrollHeight <= tree.clientHeight) {
                    return;
                }
                const top = element.getBoundingClientRect().top - tree.getBoundingClientRect().top + tree.scrollTop;
                if (top < tree.scrollTop || top + element.offsetHeight > tree.scrollTop + tree.clientHeight) {
                    tree.scrollTop = Math.max(0, top - (tree.clientHeight - element.offsetHeight) / 2);
                }
            })
        );
    });

    onDestroy() {
        clearTimeout(this.copiedTimer);
        clearTimeout(this.announceTimer);
        clearTimeout(this.typeaheadTimer);
    }

    /******************** Inputs ********************/

    /**
     * The value to show: any JSON compatible value, or a JSON text with parse.
     * @group Props
     */
    readonly value = input<unknown>();
    /**
     * Whether a string value is a JSON text to parse. When it is not valid, an error with its line and column is shown and onParseError is emitted.
     * @defaultValue false
     * @group Props
     */
    readonly parse = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Number of levels expanded at first: 0 collapses the root, 1 shows its children.
     * @defaultValue 1
     * @group Props
     */
    readonly expandDepth = input<number, unknown>(1, { transform: (value: unknown) => numberAttribute(value, 1) });
    /**
     * Whether the keys of the objects are sorted, or a function that compares two keys.
     * @defaultValue false
     * @group Props
     */
    readonly sortKeys = input<boolean | ((a: string, b: string) => number), unknown>(false, {
        transform: (value: unknown) => (typeof value === 'function' ? (value as (a: string, b: string) => number) : booleanAttribute(value))
    });
    /**
     * Whether the items of the arrays show their index.
     * @defaultValue true
     * @group Props
     */
    readonly arrayIndexes = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the keys are shown between double quotes, as in JSON.
     * @defaultValue false
     * @group Props
     */
    readonly quoteKeys = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Name shown as the key of the root, such as `response`.
     * @group Props
     */
    readonly rootName = input<string | null | undefined>();
    /**
     * Whether the toolbar with the expand all and collapse all buttons is shown.
     * @defaultValue false
     * @group Props
     */
    readonly toolbar = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether a search input is shown above the tree.
     * @defaultValue false
     * @group Props
     */
    readonly filter = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Text searched in the keys and values, ignoring case. Two-way bindable, and usable without the search input.
     * @defaultValue ''
     * @group Props
     */
    readonly filterValue = model<string | null | undefined>('');
    /**
     * Whether a search keeps every node and highlights the matches, or hides the nodes that neither match nor contain a match.
     * @defaultValue 'highlight'
     * @group Props
     */
    readonly filterMode = input<JsonViewerFilterMode>('highlight');
    /**
     * Whether the nodes have copy value and copy path buttons, and Ctrl+C and Ctrl+Shift+C shortcuts.
     * @defaultValue true
     * @group Props
     */
    readonly copyable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Format of the copied and emitted paths.
     * @defaultValue 'jsonpath'
     * @group Props
     */
    readonly pathFormat = input<JsonViewerPathFormat>('jsonpath');
    /**
     * Number of characters shown of a long string before a show more button, 0 to show every string whole.
     * @defaultValue 200
     * @group Props
     */
    readonly maxStringLength = input<number, unknown>(200, { transform: (value: unknown) => numberAttribute(value, 200) });
    /**
     * Number of children shown at once: the children of a larger object or array are split into groups of this size, which expand on demand.
     * @defaultValue 100
     * @group Props
     */
    readonly pageSize = input<number, unknown>(100, { transform: (value: unknown) => numberAttribute(value, 100) });
    /**
     * Maximum height of the tree, which then scrolls, such as `20rem`.
     * @group Props
     */
    readonly scrollHeight = input<string | null | undefined>();
    /**
     * Accessible name of the tree. Defaults to the tree label.
     * @group Props
     */
    readonly ariaLabel = input<string | null | undefined>();
    /**
     * Identifier of the element that labels the tree.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | null | undefined>();
    /**
     * Texts of the component, merged with the default ones.
     * @group Props
     */
    readonly labels = input<Partial<JsonViewerLabels> | null | undefined>();
    /**
     * Formats the dates with these `Intl.DateTimeFormat` options, in the locale and the display zone of the DateAdapter, such as `{ dateStyle: 'medium', timeStyle: 'short' }`.
     * When set, the ISO 8601 texts (such as `2026-12-09T23:00:00Z`) are shown as dates too. By default, the dates are shown as ISO 8601 instants in UTC and the texts as texts.
     * @group Props
     */
    readonly dateFormat = input<Intl.DateTimeFormatOptions | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when a node is clicked, or activated with enter or space.
     * @param {JsonViewerNodeSelectEvent} event - Node select event.
     * @group Emits
     */
    readonly onNodeSelect = output<JsonViewerNodeSelectEvent>();
    /**
     * Callback to invoke when a node is expanded.
     * @param {JsonViewerNodeToggleEvent} event - Node toggle event.
     * @group Emits
     */
    readonly onNodeExpand = output<JsonViewerNodeToggleEvent>();
    /**
     * Callback to invoke when a node is collapsed.
     * @param {JsonViewerNodeToggleEvent} event - Node toggle event.
     * @group Emits
     */
    readonly onNodeCollapse = output<JsonViewerNodeToggleEvent>();
    /**
     * Callback to invoke when a value or a path is copied.
     * @param {JsonViewerCopyEvent} event - Copy event.
     * @group Emits
     */
    readonly onCopy = output<JsonViewerCopyEvent>();
    /**
     * Callback to invoke when the JSON text given with parse is not valid.
     * @param {JsonViewerParseError} error - Parse error.
     * @group Emits
     */
    readonly onParseError = output<JsonViewerParseError>();

    /******************** Templates ********************/

    /**
     * Custom template of the primitive values, used for the types without their own template.
     * @param {JsonViewerValueTemplateContext} context - value context.
     * @see {@link JsonViewerValueTemplateContext}
     * @group Templates
     */
    readonly valueTemplate = contentChild<TemplateRef<JsonViewerValueTemplateContext>>('value', { descendants: false });
    /**
     * Custom template of the strings.
     * @param {JsonViewerValueTemplateContext} context - value context.
     * @see {@link JsonViewerValueTemplateContext}
     * @group Templates
     */
    readonly stringTemplate = contentChild<TemplateRef<JsonViewerValueTemplateContext>>('string', { descendants: false });
    /**
     * Custom template of the numbers.
     * @param {JsonViewerValueTemplateContext} context - value context.
     * @see {@link JsonViewerValueTemplateContext}
     * @group Templates
     */
    readonly numberTemplate = contentChild<TemplateRef<JsonViewerValueTemplateContext>>('number', { descendants: false });
    /**
     * Custom template of the booleans.
     * @param {JsonViewerValueTemplateContext} context - value context.
     * @see {@link JsonViewerValueTemplateContext}
     * @group Templates
     */
    readonly booleanTemplate = contentChild<TemplateRef<JsonViewerValueTemplateContext>>('boolean', { descendants: false });
    /**
     * Custom template of null.
     * @param {JsonViewerValueTemplateContext} context - value context.
     * @see {@link JsonViewerValueTemplateContext}
     * @group Templates
     */
    readonly nullTemplate = contentChild<TemplateRef<JsonViewerValueTemplateContext>>('null', { descendants: false });
    /**
     * Custom template of the keys.
     * @param {JsonViewerKeyTemplateContext} context - key context.
     * @see {@link JsonViewerKeyTemplateContext}
     * @group Templates
     */
    readonly keyTemplate = contentChild<TemplateRef<JsonViewerKeyTemplateContext>>('key', { descendants: false });
    /**
     * Custom template of the parse error.
     * @param {JsonViewerErrorTemplateContext} context - error context.
     * @see {@link JsonViewerErrorTemplateContext}
     * @group Templates
     */
    readonly errorTemplate = contentChild<TemplateRef<JsonViewerErrorTemplateContext>>('error', { descendants: false });

    readonly treeElement = viewChild<ElementRef<HTMLElement>>('treeElement');

    /******************** State ********************/

    readonly treeId = uuid('pn_id_');

    readonly countId = `${this.treeId}_count`;

    readonly chevronIcon = CHEVRON_ICON;

    readonly copyIcon = COPY_ICON;

    readonly pathIcon = PATH_ICON;

    readonly checkIcon = CHECK_ICON;

    readonly searchIcon = SEARCH_ICON;

    readonly upIcon = UP_ICON;

    readonly downIcon = DOWN_ICON;

    readonly translation = injectTranslation();

    /**
     * Texts of the component: the labels input, then the `jsonViewer` section of the translation, then the older `emptySearchMessage` key for `noMatches`, then English.
     */
    readonly mergedLabels = injectLabels<JsonViewerLabels>('jsonViewer', JSONVIEWER_DEFAULT_LABELS, () => {
        const translation = this.translation();
        const own = this.labels();
        // The older flat key applies only where the section leaves the text unset, and the labels input wins over both.
        const legacy = (translation.jsonViewer as Partial<JsonViewerLabels> | undefined)?.noMatches === undefined ? translation.emptySearchMessage : undefined;
        return own?.noMatches === undefined ? { ...own, noMatches: legacy } : own;
    });

    /**
     * Locale of the plural rules and numbers of the texts.
     */
    readonly textLocale = injectLocale();

    private readonly dateAdapter = inject(DateAdapter);

    readonly parsed = computed<ParsedValue>(() => {
        const value = this.value();
        if (this.parse() && typeof value === 'string') {
            if (!value.trim()) {
                return { state: 'empty' };
            }
            const result = parseJsonViewerText(value);
            return result.error ? { state: 'error', error: result.error } : { state: 'value', value: result.value };
        }
        return value === undefined ? { state: 'empty' } : { state: 'value', value };
    });

    readonly parseError = computed<JsonViewerParseError | null>(() => {
        const parsed = this.parsed();
        return parsed.state === 'error' ? parsed.error : null;
    });

    readonly hasTree = computed(() => this.parsed().state === 'value');

    /** The searched text, trimmed and in lower case. */
    readonly query = computed(() => (this.filterValue() ?? '').trim().toLowerCase());

    readonly showToolbar = computed(() => this.toolbar() || this.filter());

    /** The keys of the objects, sorted when sortKeys is set, cached until sortKeys changes. */
    private readonly keysCache = computed(() => {
        this.sortKeys();
        return new WeakMap<object, string[]>();
    });

    /** Expansion state set by the user, by node identifier. */
    private readonly overrides = linkedSignal<number, ReadonlyMap<string, boolean>>({ source: () => this.expandDepth(), computation: () => new Map() });

    /** Expansion state set by the user during the current search. */
    private readonly searchOverrides = linkedSignal<string, ReadonlyMap<string, boolean>>({ source: () => this.query(), computation: () => new Map() });

    /** Expansion of the nodes without user state: by depth, all or none. */
    private readonly expandMode = linkedSignal<number, 'depth' | 'all' | 'none'>({ source: () => this.expandDepth(), computation: () => 'depth' });

    /** Whether the search expands the ancestors of its first matches; collapse all turns it off until the next search. */
    private readonly autoExpandEnabled = linkedSignal<string, boolean>({ source: () => this.query(), computation: () => true });

    /** Long strings shown whole. */
    private readonly fullStrings = signal<ReadonlySet<string>>(new Set());

    /** Identifier of the node that has, or last had, the focus. */
    readonly activeId = signal<string | null>(null);

    /** Index of the current match. */
    readonly currentMatch = linkedSignal<string, number>({ source: () => this.query(), computation: () => 0 });

    readonly copied = signal<{ id: string; kind: 'value' | 'path' } | null>(null);

    readonly announcement = signal('');

    readonly search = computed<JsonViewerSearch | null>(() => {
        const query = this.query();
        const parsed = this.parsed();
        if (!query || parsed.state !== 'value') {
            return null;
        }
        return this.runSearch(parsed.value, query);
    });

    readonly matchTotal = computed(() => this.search()?.matches.length ?? 0);

    readonly currentMatchId = computed(() => {
        const search = this.search();
        return search?.matches[Math.min(this.currentMatch(), search.matches.length - 1)] ?? null;
    });

    readonly matchCountText = computed(() => {
        const search = this.search();
        if (!search || !search.matches.length) {
            return this.labelOf('noMatches');
        }
        return this.formatLabel('matchCount', [Math.min(this.currentMatch(), search.matches.length - 1) + 1, search.matches.length + (search.partial ? '+' : '')]);
    });

    readonly rows = computed<JsonViewerRow[]>(() => {
        const parsed = this.parsed();
        return parsed.state === 'value' ? this.buildRows(parsed.value) : [];
    });

    private readonly rowIndex = computed(() => new Map(this.rows().map((row, index) => [row.id, index])));

    /** The node in the tab sequence: the active one, or the first one. */
    readonly tabbableId = computed(() => {
        const active = this.activeId();
        return active !== null && this.rowIndex().has(active) ? active : (this.rows()[0]?.id ?? null);
    });

    readonly errorPositionText = computed(() => {
        const error = this.parseError();
        return error && error.line !== null ? this.formatLabel('parseErrorPosition', [error.line, error.column ?? 1]) : '';
    });

    readonly excerptBefore = computed(() => this.excerptPart(0));

    readonly excerptAt = computed(() => this.excerptPart(1));

    readonly excerptAfter = computed(() => this.excerptPart(2));

    readonly dataP = computed(() => this.cn({ filtering: !!this.query(), error: this.parsed().state === 'error' }));

    private copiedTimer?: ReturnType<typeof setTimeout>;

    private announceTimer?: ReturnType<typeof setTimeout>;

    private typeaheadTimer?: ReturnType<typeof setTimeout>;

    private typeahead = '';

    /** Matcher of the typeahead, for the locale of the application. */
    private readonly textMatcher = injectTextMatcher();

    private announceToggle = false;

    /******************** Tree building ********************/

    private keysOf(value: object): string[] {
        const cache = this.keysCache();
        let keys = cache.get(value);
        if (!keys) {
            keys = Object.keys(value);
            const sort = this.sortKeys();
            if (sort) {
                keys = keys.slice().sort(typeof sort === 'function' ? sort : undefined);
            }
            cache.set(value, keys);
        }
        return keys;
    }

    private sizeOf(value: unknown, type: JsonViewerValueType): number {
        if (type === 'array') {
            return (value as unknown[]).length;
        }
        return type === 'object' ? this.keysOf(value as object).length : 0;
    }

    private childAt(value: unknown, type: JsonViewerValueType, index: number): [string | number, unknown] {
        if (type === 'array') {
            return [index, (value as unknown[])[index]];
        }
        const key = this.keysOf(value as object)[index];
        let child: unknown;
        try {
            child = (value as Record<string, unknown>)[key];
        } catch (e) {
            child = e instanceof Error ? e.message : String(e);
        }
        return [key, child];
    }

    private textOf(value: unknown, type: JsonViewerValueType, size: number): string {
        switch (type) {
            case 'string':
                return JSON.stringify(value);
            case 'bigint':
                return `${value}n`;
            case 'date': {
                const date = this.dateAdapter.deserialize(value);
                if (date === null) {
                    return this.labelOf('invalidDate');
                }
                const options = this.dateFormat();
                return options ? this.dateAdapter.format(date, options, this.textLocale()) : this.dateAdapter.toIsoString(date);
            }
            case 'function':
                return `ƒ ${(value as { name?: string }).name || this.labelOf('anonymousFunction')}()`;
            case 'circular':
                return this.labelOf('circular');
            case 'object':
                return size ? `{${this.countText('keys', 'oneKey', size)}}` : '{}';
            case 'array':
                return size ? `[${this.countText('items', 'oneItem', size)}]` : '[]';
            default:
                return String(value);
        }
    }

    private keyTextOf(key: JsonViewerKey): string | null {
        if (key === null) {
            return this.rootName() || null;
        }
        if (typeof key === 'number') {
            return this.arrayIndexes() ? String(key) : null;
        }
        return this.quoteKeys() ? JSON.stringify(key) : key;
    }

    /** Text of a primitive value searched by a query: strings without quotes. */
    /** Type of a value: the values of the DateAdapter are dates, and so are the ISO 8601 texts when the dates are formatted. */
    private typeOf(value: unknown, ancestors: unknown[]): JsonViewerValueType {
        const type = jsonViewerTypeOf(value, ancestors);
        if (type === 'object' && this.dateAdapter.isValid(value)) {
            return 'date';
        }
        if (type === 'string' && this.dateFormat() && parseIso(value as string) && this.dateAdapter.deserialize(value) !== null) {
            return 'date';
        }
        return type;
    }

    private searchTextOf(value: unknown, type: JsonViewerValueType): string | null {
        if (type === 'object' || type === 'array' || type === 'circular') {
            return null;
        }
        return type === 'string' ? (value as string) : this.textOf(value, type, 0);
    }

    private runSearch(root: unknown, query: string): JsonViewerSearch {
        const result: JsonViewerSearch = { query, matches: [], info: new Map(), ancestors: new Map(), visible: new Set(), autoExpand: new Set(), partial: false };
        const pageSize = this.pageSize();
        let visited = 0;
        const visit = (value: unknown, key: JsonViewerKey, id: string, ancestorIds: string[], ancestors: unknown[]) => {
            if (visited++ >= MAX_SEARCH_NODES) {
                result.partial = true;
                return;
            }
            const type = this.typeOf(value, ancestors);
            const keyText = this.keyTextOf(key);
            let info = 0;
            if (keyText !== null && keyText.toLowerCase().includes(query)) {
                info |= 1;
            }
            const text = this.searchTextOf(value, type);
            if (text !== null && text.toLowerCase().includes(query)) {
                info |= 2;
            }
            if (info) {
                result.matches.push(id);
                result.info.set(id, info);
                result.ancestors.set(id, ancestorIds);
                ancestorIds.forEach((ancestor) => result.visible.add(ancestor));
                if (result.matches.length <= AUTO_EXPAND_MATCHES) {
                    ancestorIds.forEach((ancestor) => result.autoExpand.add(ancestor));
                }
            }
            if (type !== 'object' && type !== 'array') {
                return;
            }
            const size = this.sizeOf(value, type);
            const nextAncestors = [...ancestors, value];
            const walk = (start: number, end: number, chain: string[]) => {
                const ranges = jsonViewerRanges(start, end, pageSize);
                if (ranges) {
                    for (const [from, to] of ranges) {
                        walk(from, to, [...chain, `${id}/~b${from}-${to}`]);
                        if (result.partial) {
                            return;
                        }
                    }
                    return;
                }
                for (let index = start; index <= end && !result.partial; index++) {
                    const [childKey, child] = this.childAt(value, type, index);
                    visit(child, childKey, `${id}/${escapeJsonPointerSegment(childKey)}`, chain, nextAncestors);
                }
            };
            walk(0, size - 1, [...ancestorIds, id]);
        };
        visit(root, null, '', [], []);
        return result;
    }

    private isExpanded(id: string, depth: number, group: boolean, search: JsonViewerSearch | null): boolean {
        if (search) {
            const searchState = this.searchOverrides().get(id);
            if (searchState !== undefined) {
                return searchState;
            }
            if (this.autoExpandEnabled() && search.autoExpand.has(id)) {
                return true;
            }
        }
        const state = this.overrides().get(id);
        if (state !== undefined) {
            return state;
        }
        const mode = this.expandMode();
        if (group) {
            return false;
        }
        return mode === 'all' ? true : mode === 'none' ? false : depth < this.expandDepth();
    }

    private buildRows(root: unknown): JsonViewerRow[] {
        const rows: JsonViewerRow[] = [];
        const search = this.search();
        const filtering = !!search && this.filterMode() === 'filter';
        const pageSize = this.pageSize();
        const maxLength = Math.max(0, this.maxStringLength() || 0);
        const fullStrings = this.fullStrings();
        const shown = (id: string, inside: boolean) => !filtering || inside || search!.info.has(id) || search!.visible.has(id);

        const visit = (value: unknown, key: JsonViewerKey, segments: (string | number)[], id: string, level: number, depth: number, parentId: string | null, posinset: number, setsize: number, ancestors: unknown[], inside: boolean) => {
            const type = this.typeOf(value, ancestors);
            const container = type === 'object' || type === 'array';
            const size = this.sizeOf(value, type);
            const expandable = size > 0;
            const expanded = expandable && this.isExpanded(id, depth, false, search);
            const info = search?.info.get(id) ?? 0;
            let text = this.textOf(value, type, size);
            let hidden = 0;
            let full = false;
            if (type === 'string' && maxLength && (value as string).length > maxLength) {
                if (fullStrings.has(id)) {
                    full = true;
                } else {
                    hidden = (value as string).length - maxLength;
                    text = JSON.stringify((value as string).slice(0, maxLength)).slice(0, -1) + '…"';
                }
            }
            rows.push({
                id,
                key,
                value,
                type,
                segments,
                level,
                expandable,
                expanded,
                size,
                range: null,
                parentId,
                posinset,
                setsize,
                keyText: this.keyTextOf(key),
                text,
                hidden,
                full,
                keyMatch: (info & 1) !== 0,
                valueMatch: (info & 2) !== 0
            });
            if (container && expanded) {
                children(value, type, segments, id, 0, size - 1, level + 1, depth + 1, id, [...ancestors, value], inside || info !== 0);
            }
        };

        const children = (value: unknown, type: JsonViewerValueType, segments: (string | number)[], containerId: string, start: number, end: number, level: number, depth: number, parentId: string, ancestors: unknown[], inside: boolean) => {
            const ranges = jsonViewerRanges(start, end, pageSize);
            if (ranges) {
                const groups = ranges.map(([from, to]) => ({ from, to, id: `${containerId}/~b${from}-${to}` })).filter((group) => shown(group.id, inside));
                groups.forEach((group, index) => {
                    const expanded = this.isExpanded(group.id, depth, true, search);
                    rows.push({
                        id: group.id,
                        key: null,
                        value: undefined,
                        type: undefined,
                        segments,
                        level,
                        expandable: true,
                        expanded,
                        size: group.to - group.from + 1,
                        range: { start: group.from, end: group.to },
                        parentId,
                        posinset: index + 1,
                        setsize: groups.length,
                        keyText: null,
                        text: this.formatLabel('range', [group.from, group.to]),
                        hidden: 0,
                        full: false,
                        keyMatch: false,
                        valueMatch: false
                    });
                    if (expanded) {
                        children(value, type, segments, containerId, group.from, group.to, level + 1, depth, group.id, ancestors, inside);
                    }
                });
                return;
            }
            const items: [string | number, unknown, string][] = [];
            for (let index = start; index <= end; index++) {
                const [childKey, child] = this.childAt(value, type, index);
                const childId = `${containerId}/${escapeJsonPointerSegment(childKey)}`;
                if (shown(childId, inside)) {
                    items.push([childKey, child, childId]);
                }
            }
            items.forEach(([childKey, child, childId], index) => visit(child, childKey, [...segments, childKey], childId, level, depth, parentId, index + 1, items.length, ancestors, inside));
        };

        visit(root, null, [], '', 1, 0, null, 1, 1, [], false);
        return rows;
    }

    /******************** Template helpers ********************/

    labelOf(key: keyof JsonViewerLabels): string {
        return this.mergedLabels()[key] ?? '';
    }

    /**
     * Fills the `{0}`, `{1}` placeholders of a text.
     */
    formatLabel(key: keyof JsonViewerLabels, values: (string | number)[]): string {
        return formatMessage(this.labelOf(key), values, this.textLocale());
    }

    /**
     * Summary of an object or array: the older one-key text when the application set it, the plural message otherwise.
     */
    countText(key: 'keys' | 'items', oneKey: 'oneKey' | 'oneItem', count: number): string {
        const one = this.mergedLabels()[oneKey];
        return count === 1 && one ? one : formatMessage(this.labelOf(key), { 0: count, count }, this.textLocale());
    }

    /**
     * Announcement of the number of matches, with a `+` when the search stopped before the end.
     */
    matchesText(count: number, partial: boolean): string {
        const locale = this.textLocale();
        let total: string;
        try {
            total = new Intl.NumberFormat(locale).format(count);
        } catch {
            total = String(count);
        }
        total += partial ? '+' : '';
        return formatMessage(this.labelOf('matchesAnnouncement'), { 0: total, count, total }, locale);
    }

    partsOf(text: string, match: boolean): { text: string; match: boolean }[] {
        return match ? splitJsonViewerMatches(text, this.query()) : [{ text, match: false }];
    }

    pathOf(node: JsonViewerNode): string {
        return formatJsonViewerPath(node.segments, this.pathFormat());
    }

    valueTemplateFor(type: JsonViewerValueType | undefined): TemplateRef<JsonViewerValueTemplateContext> | null {
        const specific = type === 'string' ? this.stringTemplate() : type === 'number' ? this.numberTemplate() : type === 'boolean' ? this.booleanTemplate() : type === 'null' ? this.nullTemplate() : undefined;
        return specific ?? (type === 'circular' ? null : (this.valueTemplate() ?? null));
    }

    valueContext(row: JsonViewerRow): JsonViewerValueTemplateContext {
        return { $implicit: row.value, value: row.value, type: row.type!, key: row.key, path: this.pathOf(row), text: row.text, node: row, match: row.valueMatch };
    }

    keyContext(row: JsonViewerRow): JsonViewerKeyTemplateContext {
        return { $implicit: row.key, value: row.value, type: row.type, path: this.pathOf(row), node: row };
    }

    moreText(row: JsonViewerRow): string {
        return formatMessage(this.labelOf('showMore'), { 0: row.hidden, count: row.hidden }, this.textLocale());
    }

    isCopied(row: JsonViewerRow, kind: 'value' | 'path'): boolean {
        const copied = this.copied();
        return !!copied && copied.id === row.id && copied.kind === kind;
    }

    copyLabel(row: JsonViewerRow, kind: 'value' | 'path'): string {
        const name = row.keyText ?? (row.key !== null ? String(row.key) : this.rootName() || this.labelOf('tree'));
        return this.formatLabel(kind === 'value' ? 'copyValue' : 'copyPath', [name]);
    }

    private excerptPart(part: 0 | 1 | 2): string {
        const error = this.parseError();
        if (!error || error.excerpt === null) {
            return '';
        }
        const index = Math.max(0, Math.min((error.column ?? 1) - 1, error.excerpt.length));
        return part === 0 ? error.excerpt.slice(0, index) : part === 1 ? error.excerpt.slice(index, index + 1) || ' ' : error.excerpt.slice(index + 1);
    }

    /******************** Public methods ********************/

    /**
     * Expands every object and array. The groups of large objects and arrays stay collapsed.
     * @group Method
     */
    expandAll() {
        this.overrides.set(new Map());
        this.searchOverrides.set(new Map());
        this.expandMode.set('all');
        this.autoExpandEnabled.set(true);
    }

    /**
     * Collapses every node.
     * @group Method
     */
    collapseAll() {
        this.overrides.set(new Map());
        this.searchOverrides.set(new Map());
        this.expandMode.set('none');
        this.autoExpandEnabled.set(false);
    }

    /**
     * Expands or collapses the node with the given identifier, as found in the nodes of the events.
     * @param {string} id - Identifier of the node.
     * @param {boolean} expanded - Whether the node is expanded, toggled when not given.
     * @group Method
     */
    toggle(id: string, expanded?: boolean) {
        const row = this.rows().find((current) => current.id === id);
        if (row?.expandable) {
            this.setExpanded(row, expanded ?? !row.expanded);
        }
    }

    /**
     * Makes the next match of the search the current one, expanding its ancestors and scrolling it into view.
     * @group Method
     */
    nextMatch() {
        this.moveMatch(1);
    }

    /**
     * Makes the previous match of the search the current one.
     * @group Method
     */
    previousMatch() {
        this.moveMatch(-1);
    }

    /******************** Actions ********************/

    private setExpanded(row: JsonViewerRow, expanded: boolean, event?: Event) {
        if (!row.expandable || row.expanded === expanded) {
            return;
        }
        const target = this.search() ? this.searchOverrides : this.overrides;
        target.update((current) => new Map(current).set(row.id, expanded));
        const node = this.toNode(row, expanded);
        if (expanded) {
            this.onNodeExpand.emit({ originalEvent: event, node });
        } else {
            this.onNodeCollapse.emit({ originalEvent: event, node });
        }
    }

    private toNode(row: JsonViewerRow, expanded = row.expanded): JsonViewerNode {
        const { id, key, value, type, segments, level, expandable, size, range, parentId, posinset, setsize } = row;
        return { id, key, value, type, segments, level, expandable, expanded, size, range, parentId, posinset, setsize };
    }

    private moveMatch(step: number) {
        const search = this.search();
        if (!search || !search.matches.length) {
            return;
        }
        const total = search.matches.length;
        const index = (Math.min(this.currentMatch(), total - 1) + step + total) % total;
        this.currentMatch.set(index);
        const id = search.matches[index];
        const ancestors = search.ancestors.get(id) ?? [];
        if (ancestors.length) {
            this.searchOverrides.update((current) => {
                const next = new Map(current);
                ancestors.forEach((ancestor) => next.set(ancestor, true));
                return next;
            });
        }
        this.activeId.set(id);
        this.afterRender(() => this.rowElement(id)?.scrollIntoView?.({ block: 'nearest' }));
    }

    toggleString(event: Event, row: JsonViewerRow) {
        event.stopPropagation();
        this.fullStrings.update((current) => {
            const next = new Set(current);
            if (next.has(row.id)) {
                next.delete(row.id);
            } else {
                next.add(row.id);
            }
            return next;
        });
        this.focusRow(row.id);
    }

    onTogglerClick(event: MouseEvent, row: JsonViewerRow) {
        event.stopPropagation();
        this.activeId.set(row.id);
        this.setExpanded(row, !row.expanded, event);
    }

    onNodeClick(event: MouseEvent, row: JsonViewerRow) {
        this.activeId.set(row.id);
        const selection = isPlatformBrowser(this.platformId) ? this.document.getSelection?.()?.toString() : '';
        if (row.expandable && !selection) {
            this.setExpanded(row, !row.expanded, event);
        }
        this.select(event, row);
    }

    onCopyClick(event: MouseEvent, row: JsonViewerRow, kind: 'value' | 'path') {
        event.stopPropagation();
        this.activeId.set(row.id);
        this.copy(row, kind);
    }

    private select(event: Event, row: JsonViewerRow) {
        if (row.range) {
            return;
        }
        this.onNodeSelect.emit({ originalEvent: event, node: this.toNode(row), key: row.key, value: row.value, path: this.pathOf(row) });
    }

    /**
     * Copies the value or the path of a node to the clipboard and announces it.
     */
    copy(row: JsonViewerRow, kind: 'value' | 'path') {
        const text = kind === 'path' ? this.pathOf(row) : stringifyJsonViewerValue(row.value, 2, this.labelOf('circular'));
        const success = this.clipboard.copy(text);
        this.announce(success ? (kind === 'path' ? this.formatLabel('pathCopied', [text]) : this.labelOf('valueCopied')) : this.labelOf('copyFailed'));
        this.copied.set(success ? { id: row.id, kind } : null);
        clearTimeout(this.copiedTimer);
        if (success) {
            this.copiedTimer = setTimeout(() => this.copied.set(null), 2000);
        }
        this.onCopy.emit({ kind, text, node: this.toNode(row), success });
    }

    onFilterInput(event: Event) {
        this.filterValue.set((event.target as HTMLInputElement).value);
    }

    onFilterKeyDown(event: KeyboardEvent) {
        if (event.key === 'Enter') {
            event.preventDefault();
            this.moveMatch(event.shiftKey ? -1 : 1);
        } else if (event.key === 'Escape' && this.filterValue()) {
            event.preventDefault();
            event.stopPropagation();
            this.filterValue.set('');
        } else if (event.key === 'ArrowDown' && this.rows().length) {
            event.preventDefault();
            this.focusRow(this.currentMatchId() ?? this.tabbableId()!);
        }
    }

    onTreeKeyDown(event: KeyboardEvent) {
        const target = event.target as HTMLElement;
        if (target.getAttribute('role') !== 'treeitem') {
            return;
        }
        const rows = this.rows();
        const index = this.rowIndex().get(target.getAttribute('data-id') ?? '') ?? -1;
        const row = rows[index];
        if (!row) {
            return;
        }
        const rtl = isPlatformBrowser(this.platformId) && typeof getComputedStyle === 'function' && getComputedStyle(this.el.nativeElement).direction === 'rtl';
        let key = event.key;
        if (rtl && (key === 'ArrowLeft' || key === 'ArrowRight')) {
            key = key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
        }
        const mod = event.ctrlKey || event.metaKey;
        if (mod && !event.altKey && (key === 'c' || key === 'C')) {
            const selection = this.document.getSelection?.()?.toString();
            if (this.copyable() && !row.range && !selection) {
                event.preventDefault();
                this.copy(row, event.shiftKey ? 'path' : 'value');
            }
            return;
        }
        if (mod || event.altKey) {
            return;
        }
        switch (key) {
            case 'ArrowDown':
                this.focusIndex(index + 1);
                break;
            case 'ArrowUp':
                this.focusIndex(index - 1);
                break;
            case 'Home':
                this.focusIndex(0);
                break;
            case 'End':
                this.focusIndex(rows.length - 1);
                break;
            case 'ArrowRight':
                if (row.expandable && !row.expanded) {
                    this.setExpanded(row, true, event);
                } else if (row.expandable) {
                    this.focusIndex(index + 1);
                } else if (row.hidden) {
                    this.fullStrings.update((current) => new Set(current).add(row.id));
                }
                break;
            case 'ArrowLeft':
                if (row.expandable && row.expanded) {
                    this.setExpanded(row, false, event);
                } else if (row.parentId !== null) {
                    this.focusRow(row.parentId);
                }
                break;
            case 'Enter':
                if (row.expandable) {
                    this.setExpanded(row, !row.expanded, event);
                }
                this.select(event, row);
                break;
            case ' ':
                this.select(event, row);
                break;
            case '*':
                rows.filter((sibling) => sibling.parentId === row.parentId && sibling.expandable && !sibling.expanded).forEach((sibling) => this.setExpanded(sibling, true, event));
                break;
            default:
                if (key.length === 1 && /\S/.test(key)) {
                    this.onTypeahead(key, index);
                    break;
                }
                return;
        }
        event.preventDefault();
    }

    private onTypeahead(char: string, index: number) {
        clearTimeout(this.typeaheadTimer);
        this.typeahead += char;
        this.typeaheadTimer = setTimeout(() => (this.typeahead = ''), 500);
        const rows = this.rows();
        const matcher = this.textMatcher();
        const typed = matcher.fold(this.typeahead);
        const repeated = [...typed].every((current) => current === typed[0]);
        const search = repeated ? typed[0] : typed;
        const start = repeated ? index + 1 : index;
        for (let offset = 0; offset < rows.length; offset++) {
            const candidate = rows[(start + offset) % rows.length];
            const text = matcher.fold((candidate.keyText ?? candidate.text).replace(/^"/, ''));
            if (text.startsWith(search)) {
                this.focusRow(candidate.id);
                return;
            }
        }
    }

    private focusIndex(index: number) {
        const row = this.rows()[index];
        if (row) {
            this.focusRow(row.id);
        }
    }

    private focusRow(id: string) {
        this.activeId.set(id);
        // focus at once when the node is already rendered, so that fast key presses each start from the right node
        const current = this.rowElement(id);
        current?.focus();
        this.afterRender(() => {
            const element = this.rowElement(id);
            if (element && element !== this.document.activeElement) {
                element.focus();
            }
            element?.scrollIntoView?.({ block: 'nearest' });
        });
    }

    private rowElement(id: string): HTMLElement | null {
        const tree = this.treeElement()?.nativeElement;
        if (!tree) {
            return null;
        }
        const index = this.rowIndex().get(id);
        const candidate = index !== undefined ? (tree.children[index] as HTMLElement | undefined) : undefined;
        if (candidate?.getAttribute('data-id') === id) {
            return candidate;
        }
        return (Array.from(tree.children) as HTMLElement[]).find((element) => element.getAttribute('data-id') === id) ?? null;
    }

    private afterRender(callback: () => void) {
        if (isPlatformBrowser(this.platformId)) {
            afterNextRender(callback, { injector: this.injector });
        }
    }

    private announce(message: string) {
        this.announceToggle = !this.announceToggle;
        this.announcement.set(message + (this.announceToggle ? '' : ' '));
    }
}

@NgModule({
    imports: [JsonViewer, SharedModule],
    exports: [JsonViewer, SharedModule]
})
export class JsonViewerModule {}
