import { isPlatformBrowser } from '@angular/common';
import {
    afterEveryRender,
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    ElementRef,
    inject,
    input,
    linkedSignal,
    NgModule,
    numberAttribute,
    output,
    signal,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import type {
    DiffHighlightToken,
    DiffHunk,
    DiffHunkDecision,
    DiffInlineMode,
    DiffLine,
    DiffResult,
    DiffStats,
    DiffViewerHighlighter,
    DiffViewerHunkEvent,
    DiffViewerLabels,
    DiffViewerPassThrough,
    DiffViewerView
} from '@exhaustive-ui/core/types/diffviewer';
import { computeDiff, DIFF_DEFAULT_MAX_EDIT_LENGTH, formatJsonForDiff, mergeDiff } from './diffviewer.diff';
import { DiffViewerStyle } from './style/diffviewerstyle';

/**
 * Default texts of DiffViewer.
 * @group Constants
 */
export const DIFF_VIEWER_DEFAULT_LABELS: DiffViewerLabels = {
    added: 'Added',
    removed: 'Removed',
    original: 'Original',
    modified: 'Modified',
    to: 'to',
    region: 'Changes',
    regionTitles: 'Changes between {0} and {1}',
    stats: 'Lines added: {0}, lines removed: {1}',
    changeCount: '{count, plural, one {# change} other {# changes}}',
    noChanges: 'No differences',
    previousChange: 'Previous change',
    nextChange: 'Next change',
    changePosition: 'Change {0} of {1}',
    changeSummary: '{0} added, {1} removed',
    expandAll: '{count, plural, one {Show # unchanged line} other {Show # unchanged lines}}',
    expandTop: '{count, plural, one {Show # more line at the top} other {Show # more lines at the top}}',
    expandBottom: '{count, plural, one {Show # more line at the bottom} other {Show # more lines at the bottom}}',
    expanded: '{count, plural, one {# line shown} other {# lines shown}}',
    accept: 'Accept',
    reject: 'Reject',
    acceptAll: 'Accept all',
    rejectAll: 'Reject all',
    accepted: 'Accepted',
    rejected: 'Rejected',
    pending: 'Pending',
    hunkAccepted: 'Change {0} accepted',
    hunkRejected: 'Change {0} rejected',
    keyboardHelp: 'Press N or F7 to go to the next change, P or Shift F7 to the previous one.',
    keyboardHelpReview: 'Press N or F7 to go to the next change, P or Shift F7 to the previous one, A to accept and R to reject the current change.'
};

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decodeEntities(text: string): string {
    return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
        if (entity[0] === '#') {
            const code = entity[1] === 'x' || entity[1] === 'X' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
            return Number.isFinite(code) ? String.fromCodePoint(code) : match;
        }
        return ENTITIES[entity.toLowerCase()] ?? match;
    });
}

/**
 * Splits the HTML of a highlighter, such as highlight.js, into the tokens of each line, so the lines are rendered with Angular templates and never as HTML.
 * Only `span` elements with a class are understood. Returns null when the text of the HTML is not the source, so a highlighter that changes the text is ignored.
 * @param html - HTML returned by the highlighter.
 * @param source - The text that was highlighted.
 * @group Functions
 */
export function splitHighlightedLines(html: string, source: string): DiffHighlightToken[][] | null {
    const lines: DiffHighlightToken[][] = [[]];
    const stack: string[] = [];
    const pattern = /<span\b([^>]*)>|<\/span>|<[^>]*>|([^<]+)/g;
    let text = '';
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(html))) {
        const [tag, attributes, raw] = match;
        if (raw !== undefined) {
            const decoded = decodeEntities(raw);
            text += decoded;
            const current = stack.filter(Boolean).join(' ');
            const parts = decoded.split(/\r\n|\r|\n/);
            parts.forEach((part, index) => {
                if (index > 0) {
                    lines.push([]);
                }
                if (part) {
                    lines[lines.length - 1].push({ text: part, className: current });
                }
            });
        } else if (tag.startsWith('</span')) {
            stack.pop();
        } else if (tag.startsWith('<span')) {
            stack.push(decodeEntities(/\bclass\s*=\s*"([^"]*)"/.exec(attributes ?? '')?.[1] ?? ''));
        } else {
            return null;
        }
    }
    return text === source ? lines : null;
}

interface DiffViewerRow {
    key: string;
    type: 'equal' | 'added' | 'removed' | 'modified';
    hunk: number;
    /**
     * Whether the row is the first one of its hunk.
     */
    first: boolean;
    /**
     * Original side of a split row.
     */
    left?: DiffLine;
    /**
     * Modified side of a split row.
     */
    right?: DiffLine;
    /**
     * Line of a unified row.
     */
    line?: DiffLine;
}

type DiffViewerItem = { kind: 'line'; key: string; row: DiffViewerRow } | { kind: 'gap'; key: string; region: number; hidden: number } | { kind: 'hunk'; key: string; hunk: DiffHunk };

interface DiffViewerRun {
    text: string;
    className: string;
}

const CHEVRON_UP = 'M6 15l6-6 6 6';
const CHEVRON_DOWN = 'M6 9l6 6 6-6';
const VIRTUAL_BUFFER = 400;
const DEFAULT_VIRTUAL_HEIGHT = '36rem';

/**
 * DiffViewer compares two texts line by line, side by side or in one column, with the changed words highlighted, collapsed unchanged regions, syntax highlighting and a review mode to accept or reject each change.
 * @group Components
 */
@Component({
    selector: 'p-diff-viewer, p-diffviewer',
    standalone: true,
    imports: [SharedModule, BindModule],
    template: `
        @if (showHeader()) {
            <div [class]="cx('header')" [pBind]="ptm('header')">
                @if (view() === 'unified') {
                    <div [class]="cx('titles')" [pBind]="ptm('titles')">
                        <span [class]="cx('title')">{{ oldTitleText() }}</span>
                        <span aria-hidden="true">→</span>
                        <span class="p-hidden-accessible">{{ labelOf('to') }}</span>
                        <span [class]="cx('title')">{{ newTitleText() }}</span>
                    </div>
                }
                <div [class]="cx('stats')" [pBind]="ptm('stats')">
                    <span [class]="cx('statsAdded')" aria-hidden="true" [pBind]="ptm('statsAdded')">+{{ stats().added }}</span>
                    <span [class]="cx('statsRemoved')" aria-hidden="true" [pBind]="ptm('statsRemoved')">−{{ stats().removed }}</span>
                    <span class="p-hidden-accessible">{{ statsText() }}</span>
                    <span [class]="cx('changeCount')">{{ changeCountText() }}</span>
                </div>
                <div [class]="cx('actions')">
                    @if (review() && hunks().length) {
                        <button type="button" [class]="cx('headerButton')" (click)="acceptAll()" [pBind]="ptm('headerButton')">{{ labelOf('acceptAll') }}</button>
                        <button type="button" [class]="cx('headerButton')" (click)="rejectAll()" [pBind]="ptm('headerButton')">{{ labelOf('rejectAll') }}</button>
                    }
                    <button
                        type="button"
                        [class]="cx('headerButton', { icon: true })"
                        [attr.aria-label]="labelOf('previousChange')"
                        [attr.title]="labelOf('previousChange')"
                        [disabled]="!hunks().length"
                        (click)="previousHunk()"
                        [pBind]="ptm('headerButton')"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path [attr.d]="chevronUp" /></svg>
                    </button>
                    <button type="button" [class]="cx('headerButton', { icon: true })" [attr.aria-label]="labelOf('nextChange')" [attr.title]="labelOf('nextChange')" [disabled]="!hunks().length" (click)="nextHunk()" [pBind]="ptm('headerButton')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path [attr.d]="chevronDown" /></svg>
                    </button>
                </div>
            </div>
        }
        <div
            #viewport
            [class]="cx('viewport')"
            [style.max-height]="viewportMaxHeight()"
            tabindex="0"
            role="region"
            [attr.aria-label]="regionLabel()"
            [attr.aria-describedby]="keyboardShortcuts() ? helpId : null"
            (scroll)="onScroll()"
            [pBind]="ptm('viewport')"
        >
            @if (!hunks().length) {
                <div [class]="cx('empty')" [pBind]="ptm('empty')">{{ labelOf('noChanges') }}</div>
            }
            <table [class]="cx('table')" [pBind]="ptm('table')">
                <colgroup>
                    @if (view() === 'split') {
                        @if (lineNumbers()) {
                            <col [class]="cx('numberColumn')" />
                        }
                        <col [class]="cx('markerColumn')" />
                        <col [class]="cx('codeColumn')" />
                        @if (lineNumbers()) {
                            <col [class]="cx('numberColumn')" />
                        }
                        <col [class]="cx('markerColumn')" />
                        <col [class]="cx('codeColumn')" />
                    } @else {
                        @if (lineNumbers()) {
                            <col [class]="cx('numberColumn')" />
                            <col [class]="cx('numberColumn')" />
                        }
                        <col [class]="cx('markerColumn')" />
                        <col [class]="cx('codeColumn')" />
                    }
                </colgroup>
                @if (view() === 'split') {
                    <thead>
                        <tr>
                            <th scope="colgroup" [attr.colspan]="sideColspan()" [class]="cx('columnHeader')" [pBind]="ptm('columnHeader')">{{ oldTitleText() }}</th>
                            <th scope="colgroup" [attr.colspan]="sideColspan()" [class]="cx('columnHeader')" [pBind]="ptm('columnHeader')">{{ newTitleText() }}</th>
                        </tr>
                    </thead>
                }
                <tbody>
                    @if (topSpacer() > 0) {
                        <tr aria-hidden="true" [class]="cx('spacer')">
                            <td [attr.colspan]="colspan()" [style.height.px]="topSpacer()"></td>
                        </tr>
                    }
                    @for (item of visibleItems(); track item.key) {
                        @switch (item.kind) {
                            @case ('line') {
                                <tr
                                    data-diff-row="line"
                                    [class]="rowClass(item.row)"
                                    [attr.data-hunk]="item.row.hunk >= 0 ? item.row.hunk : null"
                                    [attr.data-hunk-start]="!review() && item.row.first ? item.row.hunk : null"
                                    [attr.tabindex]="!review() && item.row.first ? -1 : null"
                                    [pBind]="pts().row"
                                >
                                    @if (view() === 'split') {
                                        @if (item.row.left; as line) {
                                            @if (lineNumbers()) {
                                                <td [class]="cls().lineNumber[line.type]" [pBind]="pts().lineNumber">{{ line.oldNumber }}</td>
                                            }
                                            <td [class]="cls().marker[line.type]" [pBind]="pts().marker">
                                                @if (line.type === 'added') {
                                                    <span aria-hidden="true">+</span><span class="p-hidden-accessible">{{ mergedLabels().added }}</span>
                                                } @else if (line.type === 'removed') {
                                                    <span aria-hidden="true">−</span><span class="p-hidden-accessible">{{ mergedLabels().removed }}</span>
                                                }
                                            </td>
                                            <td [class]="cls().code[line.type]" [pBind]="pts().code">
                                                @for (run of runsOf(line, 'old'); track $index) {
                                                    <span [class]="run.className" [textContent]="run.text"></span>
                                                }
                                            </td>
                                        } @else {
                                            <td [attr.colspan]="sideColspan()" [class]="cls().emptyCell" [pBind]="pts().emptyCell"></td>
                                        }
                                        @if (item.row.right; as line) {
                                            @if (lineNumbers()) {
                                                <td [class]="cls().lineNumber[line.type]" [pBind]="pts().lineNumber">{{ line.newNumber }}</td>
                                            }
                                            <td [class]="cls().marker[line.type]" [pBind]="pts().marker">
                                                @if (line.type === 'added') {
                                                    <span aria-hidden="true">+</span><span class="p-hidden-accessible">{{ mergedLabels().added }}</span>
                                                } @else if (line.type === 'removed') {
                                                    <span aria-hidden="true">−</span><span class="p-hidden-accessible">{{ mergedLabels().removed }}</span>
                                                }
                                            </td>
                                            <td [class]="cls().code[line.type]" [pBind]="pts().code">
                                                @for (run of runsOf(line, 'new'); track $index) {
                                                    <span [class]="run.className" [textContent]="run.text"></span>
                                                }
                                            </td>
                                        } @else {
                                            <td [attr.colspan]="sideColspan()" [class]="cls().emptyCell" [pBind]="pts().emptyCell"></td>
                                        }
                                    } @else if (item.row.line; as line) {
                                        @if (lineNumbers()) {
                                            <td [class]="cls().lineNumber[line.type]" [pBind]="pts().lineNumber">{{ line.oldNumber }}</td>
                                            <td [class]="cls().lineNumber[line.type]" [pBind]="pts().lineNumber">{{ line.newNumber }}</td>
                                        }
                                        <td [class]="cls().marker[line.type]" [pBind]="pts().marker">
                                            @if (line.type === 'added') {
                                                <span aria-hidden="true">+</span><span class="p-hidden-accessible">{{ mergedLabels().added }}</span>
                                            } @else if (line.type === 'removed') {
                                                <span aria-hidden="true">−</span><span class="p-hidden-accessible">{{ mergedLabels().removed }}</span>
                                            }
                                        </td>
                                        <td [class]="cls().code[line.type]" [pBind]="pts().code">
                                            @for (run of runsOf(line, 'new'); track $index) {
                                                <span [class]="run.className" [textContent]="run.text"></span>
                                            }
                                        </td>
                                    }
                                </tr>
                            }
                            @case ('gap') {
                                <tr data-diff-row="gap" [class]="cx('gap')" [pBind]="ptm('gap')">
                                    <td [attr.colspan]="colspan()">
                                        <div [class]="cx('gapContent')">
                                            @if (item.hidden > expandStepValue()) {
                                                <button
                                                    type="button"
                                                    [class]="cx('gapButton', { icon: true })"
                                                    [attr.aria-label]="countMessage('expandTop', expandStepValue())"
                                                    [attr.title]="countMessage('expandTop', expandStepValue())"
                                                    (click)="expandRegion(item.region, 'top')"
                                                    [pBind]="ptm('gapButton')"
                                                >
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path [attr.d]="chevronDown" /></svg>
                                                </button>
                                            }
                                            <button type="button" [class]="cx('gapButton')" (click)="expandRegion(item.region, 'all')" [pBind]="ptm('gapButton')">{{ countMessage('expandAll', item.hidden) }}</button>
                                            @if (item.hidden > expandStepValue()) {
                                                <button
                                                    type="button"
                                                    [class]="cx('gapButton', { icon: true })"
                                                    [attr.aria-label]="countMessage('expandBottom', expandStepValue())"
                                                    [attr.title]="countMessage('expandBottom', expandStepValue())"
                                                    (click)="expandRegion(item.region, 'bottom')"
                                                    [pBind]="ptm('gapButton')"
                                                >
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path [attr.d]="chevronUp" /></svg>
                                                </button>
                                            }
                                        </div>
                                    </td>
                                </tr>
                            }
                            @case ('hunk') {
                                <tr
                                    data-diff-row="hunk"
                                    [class]="cx('hunkHeader', { decision: decisionOf(item.hunk.index), index: item.hunk.index })"
                                    [attr.data-hunk-start]="item.hunk.index"
                                    [attr.data-hunk]="item.hunk.index"
                                    tabindex="-1"
                                    [pBind]="ptm('hunkHeader')"
                                >
                                    <td [attr.colspan]="colspan()">
                                        <div [class]="cx('hunkContent')" role="group" [attr.aria-label]="hunkPosition(item.hunk.index)">
                                            <span [class]="cx('hunkTitle')">{{ hunkPosition(item.hunk.index) }}</span>
                                            <span [class]="cx('hunkRange')">{{ hunkRange(item.hunk) }}</span>
                                            <span [class]="cx('hunkStatus', { decision: decisionOf(item.hunk.index) })" [pBind]="ptm('hunkStatus')">{{ statusText(item.hunk.index) }}</span>
                                            <button
                                                type="button"
                                                [class]="cx('hunkButton', { action: 'accept', active: decisionOf(item.hunk.index) === 'accepted' })"
                                                [attr.aria-pressed]="decisionOf(item.hunk.index) === 'accepted'"
                                                (click)="toggleDecision(item.hunk.index, 'accepted')"
                                                [pBind]="ptm('hunkButton')"
                                            >
                                                {{ labelOf('accept') }}
                                            </button>
                                            <button
                                                type="button"
                                                [class]="cx('hunkButton', { action: 'reject', active: decisionOf(item.hunk.index) === 'rejected' })"
                                                [attr.aria-pressed]="decisionOf(item.hunk.index) === 'rejected'"
                                                (click)="toggleDecision(item.hunk.index, 'rejected')"
                                                [pBind]="ptm('hunkButton')"
                                            >
                                                {{ labelOf('reject') }}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            }
                        }
                    }
                    @if (bottomSpacer() > 0) {
                        <tr aria-hidden="true" [class]="cx('spacer')">
                            <td [attr.colspan]="colspan()" [style.height.px]="bottomSpacer()"></td>
                        </tr>
                    }
                </tbody>
            </table>
        </div>
        <span class="p-hidden-accessible" [attr.id]="helpId">{{ review() ? labelOf('keyboardHelpReview') : labelOf('keyboardHelp') }}</span>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
    `,
    providers: [DiffViewerStyle, { provide: PARENT_INSTANCE, useExisting: DiffViewer }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        '(keydown)': 'onKeydown($event)'
    },
    hostDirectives: [Bind]
})
export class DiffViewer extends BaseComponent<DiffViewerPassThrough> {
    componentName = 'DiffViewer';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(DiffViewerStyle);

    private static nextId = 0;

    readonly helpId = `p-diffviewer-help-${DiffViewer.nextId++}`;

    readonly chevronUp = CHEVRON_UP;

    readonly chevronDown = CHEVRON_DOWN;

    readonly viewport = viewChild<ElementRef<HTMLDivElement>>('viewport');

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        effect(() => this.runHighlighter());
        afterEveryRender({ read: () => this.measure() });
    }

    /******************** Inputs ********************/

    /**
     * The original text.
     * @group Props
     */
    readonly oldValue = input<string | null | undefined>('');
    /**
     * The modified text.
     * @group Props
     */
    readonly newValue = input<string | null | undefined>('');
    /**
     * Title of the original text, such as a file name.
     * @group Props
     */
    readonly oldTitle = input<string | null | undefined>();
    /**
     * Title of the modified text.
     * @group Props
     */
    readonly newTitle = input<string | null | undefined>();
    /**
     * Layout: the two texts side by side, or one column with the removed lines above the added ones.
     * @defaultValue 'split'
     * @group Props
     */
    readonly view = input<DiffViewerView>('split');
    /**
     * Whether the line numbers are shown.
     * @defaultValue true
     * @group Props
     */
    readonly lineNumbers = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether long runs of unchanged lines are collapsed into a row with buttons that show them.
     * @defaultValue true
     * @group Props
     */
    readonly collapseUnchanged = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Number of unchanged lines kept around each change when the unchanged regions are collapsed.
     * @defaultValue 3
     * @group Props
     */
    readonly contextLines = input<number, unknown>(3, { transform: numberAttribute });
    /**
     * Number of lines the expand buttons of a collapsed region show at a time.
     * @defaultValue 20
     * @group Props
     */
    readonly expandStep = input<number, unknown>(20, { transform: numberAttribute });
    /**
     * Whether lines that differ only by whitespace at their start, at their end or by the amount of whitespace inside are equal.
     * @defaultValue false
     * @group Props
     */
    readonly ignoreWhitespace = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether lines that differ only by case are equal.
     * @defaultValue false
     * @group Props
     */
    readonly ignoreCase = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Granularity of the highlight inside a modified line.
     * @defaultValue 'word'
     * @group Props
     */
    readonly inlineDiff = input<DiffInlineMode>('word');
    /**
     * Whether both texts are JSON documents: they are pretty printed with sorted keys before the comparison, so only content changes show. When a text is not valid JSON, both are compared as they are.
     * @defaultValue false
     * @group Props
     */
    readonly json = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Number of edits the Myers algorithm looks for before it switches to a faster comparison that anchors the lines found once in each text.
     * @defaultValue 1000
     * @group Props
     */
    readonly maxEditLength = input<number, unknown>(DIFF_DEFAULT_MAX_EDIT_LENGTH, { transform: numberAttribute });
    /**
     * Language of the texts for the highlighter, such as `typescript`. Defaults to `json` in JSON mode.
     * @group Props
     */
    readonly language = input<string | null | undefined>();
    /**
     * Highlights the texts, called in the browser only. Syntax highlighting is off without it. Use `highlightJs(() => import('highlight.js/lib/common'))` from `@exhaustive-ui/core/markdown` to load highlight.js on demand.
     * @group Props
     */
    readonly highlighter = input<DiffViewerHighlighter | null | undefined>();
    /**
     * Whether each change has accept and reject buttons, and the merged text is emitted with resultChange.
     * @defaultValue false
     * @group Props
     */
    readonly review = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the header with the titles, the statistics and the navigation buttons is shown.
     * @defaultValue true
     * @group Props
     */
    readonly showHeader = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether long lines wrap instead of scrolling horizontally. Virtual scrolling is off when lines wrap.
     * @defaultValue false
     * @group Props
     */
    readonly wrapLines = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Maximum height of the scrollable region, such as `400px`. Without it, the region has a 36rem maximum height once there are enough rows for virtual scrolling.
     * @group Props
     */
    readonly scrollHeight = input<string | null | undefined>();
    /**
     * Whether only the visible rows are rendered when there are more rows than virtualScrollThreshold, in a scrollable region (scrollHeight, 36rem by default). It needs lines that do not wrap.
     * @defaultValue true
     * @group Props
     */
    readonly virtualScroll = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Number of rows above which virtual scrolling starts.
     * @defaultValue 300
     * @group Props
     */
    readonly virtualScrollThreshold = input<number, unknown>(300, { transform: numberAttribute });
    /**
     * Whether the N, P, F7 and Shift F7 keys move between the changes, and A and R accept and reject the current change in review mode, while the focus is in the component.
     * @defaultValue true
     * @group Props
     */
    readonly keyboardShortcuts = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Accessible name of the scrollable region.
     * @group Props
     */
    readonly ariaLabel = input<string | null | undefined>();
    /**
     * Texts of the component, merged with the default ones.
     * @group Props
     */
    readonly labels = input<Partial<DiffViewerLabels> | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when a change is accepted in review mode.
     * @param {DiffViewerHunkEvent} event - The change and the merged text.
     * @group Emits
     */
    hunkAccept = output<DiffViewerHunkEvent>();
    /**
     * Callback to invoke when a change is rejected in review mode.
     * @param {DiffViewerHunkEvent} event - The change and the merged text.
     * @group Emits
     */
    hunkReject = output<DiffViewerHunkEvent>();
    /**
     * Callback to invoke when the merged text changes after a decision in review mode. Changes without decision keep the original lines.
     * @param {string} value - The merged text.
     * @group Emits
     */
    resultChange = output<string>();

    /******************** State ********************/

    private readonly sources = computed(() => {
        const oldValue = this.oldValue() ?? '';
        const newValue = this.newValue() ?? '';
        if (this.json()) {
            const oldJson = formatJsonForDiff(oldValue);
            const newJson = formatJsonForDiff(newValue);
            if (oldJson !== null && newJson !== null) {
                return { old: oldJson, new: newJson };
            }
        }
        return { old: oldValue, new: newValue };
    });

    /**
     * The diff of the two texts.
     * @group Props
     */
    readonly diff = computed<DiffResult>(() => {
        const { old, new: modified } = this.sources();
        return computeDiff(old, modified, { ignoreWhitespace: this.ignoreWhitespace(), ignoreCase: this.ignoreCase(), inline: this.inlineDiff(), maxEditLength: this.maxEditLength() });
    });

    /**
     * Number of added and removed lines and of changes.
     * @group Props
     */
    readonly stats = computed<DiffStats>(() => this.diff().stats);

    /**
     * The changes, in order.
     * @group Props
     */
    readonly hunks = computed(() => this.diff().hunks);

    /**
     * Decisions taken in review mode, by change index. They are cleared when the texts change.
     * @group Props
     */
    readonly decisions = linkedSignal<DiffResult, ReadonlyMap<number, DiffHunkDecision>>({ source: this.diff, computation: () => new Map() });

    /**
     * The text that results from the decisions: accepted changes take the modified lines, the others keep the original lines.
     * @group Props
     */
    readonly result = computed(() => {
        const decisions = this.decisions();
        return mergeDiff(this.diff(), (hunk) => decisions.get(hunk.index) === 'accepted');
    });

    /**
     * Index of the change reached with the keyboard or the navigation buttons, -1 before any.
     * @group Props
     */
    readonly currentHunk = linkedSignal<DiffResult, number>({ source: this.diff, computation: () => -1 });

    readonly mergedLabels = injectLabels<DiffViewerLabels>('diffViewer', DIFF_VIEWER_DEFAULT_LABELS, this.labels);

    /**
     * Locale of the plural rules and numbers of the texts.
     */
    readonly textLocale = injectLocale();

    readonly announcement = signal('');

    readonly oldTitleText = computed(() => this.oldTitle() || this.mergedLabels().original);

    readonly newTitleText = computed(() => this.newTitle() || this.mergedLabels().modified);

    readonly regionLabel = computed(() => this.ariaLabel() || (this.oldTitle() && this.newTitle() ? this.message(this.mergedLabels().regionTitles, [this.oldTitle()!, this.newTitle()!]) : this.mergedLabels().region));

    readonly statsText = computed(() => this.message(this.mergedLabels().stats, [this.stats().added, this.stats().removed]));

    readonly changeCountText = computed(() => {
        const changes = this.stats().changes;
        // A changeCountOne set by the application still wins for one change; the default plural message covers it otherwise.
        const one = this.mergedLabels().changeCountOne;
        return changes === 1 && one ? this.message(one, [changes]) : this.countMessage('changeCount', changes);
    });

    readonly expandStepValue = computed(() => Math.max(1, Math.floor(this.expandStep() || 20)));

    readonly sideColspan = computed(() => (this.lineNumbers() ? 3 : 2));

    readonly colspan = computed(() => (this.view() === 'split' ? this.sideColspan() * 2 : this.lineNumbers() ? 4 : 2));

    readonly dataP = computed(() => this.cn({ [this.view()]: true, review: this.review(), wrap: this.wrapLines() }));

    /**
     * Rows before the unchanged regions are collapsed.
     */
    readonly rows = computed<DiffViewerRow[]>(() => {
        const lines = this.diff().lines;
        const rows: DiffViewerRow[] = [];
        if (this.view() === 'unified') {
            let previousHunk = -1;
            lines.forEach((line, index) => {
                rows.push({ key: 'u' + index, type: line.type, hunk: line.hunk, first: line.hunk >= 0 && line.hunk !== previousHunk, line });
                previousHunk = line.hunk;
            });
            return rows;
        }
        let index = 0;
        while (index < lines.length) {
            const line = lines[index];
            if (line.type === 'equal') {
                rows.push({ key: 's' + rows.length, type: 'equal', hunk: -1, first: false, left: line, right: line });
                index++;
                continue;
            }
            const removed: DiffLine[] = [];
            const added: DiffLine[] = [];
            const hunk = line.hunk;
            while (index < lines.length && lines[index].hunk === hunk && lines[index].type !== 'equal') {
                (lines[index].type === 'removed' ? removed : added).push(lines[index]);
                index++;
            }
            const count = Math.max(removed.length, added.length);
            for (let i = 0; i < count; i++) {
                const left = removed[i];
                const right = added[i];
                rows.push({ key: 's' + rows.length, type: left && right ? 'modified' : left ? 'removed' : 'added', hunk, first: i === 0, left, right });
            }
        }
        return rows;
    });

    /**
     * Lines shown at the start and at the end of each collapsed region, by the index of its first row.
     */
    readonly expansions = linkedSignal<DiffViewerRow[], ReadonlyMap<number, { top: number; bottom: number }>>({ source: this.rows, computation: () => new Map() });

    readonly items = computed<DiffViewerItem[]>(() => {
        const rows = this.rows();
        const collapse = this.collapseUnchanged();
        const context = Math.max(0, Math.floor(this.contextLines() ?? 0));
        const expansions = this.expansions();
        const review = this.review();
        const hunks = this.hunks();
        const items: DiffViewerItem[] = [];
        let index = 0;
        while (index < rows.length) {
            const row = rows[index];
            if (row.type !== 'equal') {
                if (review && row.first) {
                    items.push({ kind: 'hunk', key: 'h' + row.hunk, hunk: hunks[row.hunk] });
                }
                items.push({ kind: 'line', key: row.key, row });
                index++;
                continue;
            }
            let end = index;
            while (end < rows.length && rows[end].type === 'equal') {
                end++;
            }
            const length = end - index;
            const expansion = expansions.get(index) ?? { top: 0, bottom: 0 };
            const top = (index > 0 ? context : 0) + expansion.top;
            const bottom = (end < rows.length ? context : 0) + expansion.bottom;
            const hidden = length - top - bottom;
            if (!collapse || hidden < 2) {
                for (let i = index; i < end; i++) {
                    items.push({ kind: 'line', key: rows[i].key, row: rows[i] });
                }
            } else {
                for (let i = index; i < index + top; i++) {
                    items.push({ kind: 'line', key: rows[i].key, row: rows[i] });
                }
                items.push({ kind: 'gap', key: 'g' + index, region: index, hidden });
                for (let i = end - bottom; i < end; i++) {
                    items.push({ kind: 'line', key: rows[i].key, row: rows[i] });
                }
            }
            index = end;
        }
        return items;
    });

    /******************** Virtual scroll ********************/

    private readonly scrollTop = signal(0);

    private readonly viewportHeight = signal(0);

    private readonly heights = signal({ line: 21, gap: 36, hunk: 40, head: 0 });

    private readonly manyRows = computed(() => this.virtualScroll() && !this.wrapLines() && this.items().length > this.virtualScrollThreshold());

    /**
     * Maximum height of the viewport: scrollHeight, or a default one when there are enough rows for virtual scrolling.
     */
    readonly viewportMaxHeight = computed(() => this.scrollHeight() || (this.manyRows() ? DEFAULT_VIRTUAL_HEIGHT : null));

    /**
     * Whether only the visible rows are rendered.
     */
    readonly virtual = computed(() => this.manyRows() && isPlatformBrowser(this.platformId));

    private readonly offsets = computed(() => {
        const items = this.items();
        const heights = this.heights();
        const offsets = new Float64Array(items.length + 1);
        for (let i = 0; i < items.length; i++) {
            offsets[i + 1] = offsets[i] + heights[items[i].kind];
        }
        return offsets;
    });

    private readonly range = computed(() => {
        const items = this.items();
        if (!this.virtual()) {
            return { start: 0, end: items.length };
        }
        const offsets = this.offsets();
        const top = Math.max(0, this.scrollTop() - this.heights().head - VIRTUAL_BUFFER);
        const bottom = this.scrollTop() + (this.viewportHeight() || 600) + VIRTUAL_BUFFER;
        return { start: this.indexAt(offsets, top), end: Math.min(items.length, this.indexAt(offsets, bottom) + 1) };
    });

    readonly visibleItems = computed(() => {
        const { start, end } = this.range();
        const items = this.items();
        return start === 0 && end === items.length ? items : items.slice(start, end);
    });

    readonly topSpacer = computed(() => (this.virtual() ? this.offsets()[this.range().start] : 0));

    readonly bottomSpacer = computed(() => {
        if (!this.virtual()) {
            return 0;
        }
        const offsets = this.offsets();
        return offsets[offsets.length - 1] - offsets[this.range().end];
    });

    private indexAt(offsets: Float64Array, position: number): number {
        let lo = 0;
        let hi = offsets.length - 2;
        while (lo < hi) {
            const mid = (lo + hi + 1) >> 1;
            if (offsets[mid] <= position) {
                lo = mid;
            } else {
                hi = mid - 1;
            }
        }
        return Math.max(0, lo);
    }

    onScroll() {
        const viewport = this.viewport()?.nativeElement;
        if (viewport && this.virtual()) {
            this.scrollTop.set(viewport.scrollTop);
            this.viewportHeight.set(viewport.clientHeight);
        }
    }

    private measure() {
        const viewport = this.viewport()?.nativeElement;
        if (!viewport || !this.virtual()) {
            return;
        }
        const read = (selector: string) => (viewport.querySelector(selector) as HTMLElement | null)?.getBoundingClientRect().height || 0;
        const current = this.heights();
        const next = {
            line: read('tbody > tr[data-diff-row="line"]') || current.line,
            gap: read('tbody > tr[data-diff-row="gap"]') || current.gap,
            hunk: read('tbody > tr[data-diff-row="hunk"]') || current.hunk,
            head: read('thead') || 0
        };
        if (Math.abs(next.line - current.line) > 0.5 || Math.abs(next.gap - current.gap) > 0.5 || Math.abs(next.hunk - current.hunk) > 0.5 || Math.abs(next.head - current.head) > 0.5) {
            this.heights.set(next);
        }
        if (viewport.clientHeight !== this.viewportHeight()) {
            this.viewportHeight.set(viewport.clientHeight);
        }
    }

    /******************** Highlighting ********************/

    private readonly highlightState = signal<{ key: string; old: DiffHighlightToken[][] | null; new: DiffHighlightToken[][] | null } | null>(null);

    private readonly highlightLanguage = computed(() => this.language() || (this.json() ? 'json' : ''));

    private runHighlighter() {
        const highlighter = this.highlighter();
        const language = this.highlightLanguage();
        const diff = this.diff();
        untracked(() => {
            if (!highlighter || !language || !isPlatformBrowser(this.platformId)) {
                this.highlightState.set(null);
                return;
            }
            const key = language + '\u0000' + diff.oldText + '\u0000' + diff.newText;
            if (this.highlightState()?.key === key) {
                return;
            }
            const state: { key: string; old: DiffHighlightToken[][] | null; new: DiffHighlightToken[][] | null } = { key, old: null, new: null };
            this.highlightState.set(state);
            const apply = (side: 'old' | 'new', html: string | null | undefined) => {
                if (this.highlightState()?.key !== key || !html) {
                    return;
                }
                const tokens = splitHighlightedLines(html, diff[side === 'old' ? 'oldLines' : 'newLines'].join('\n'));
                if (tokens) {
                    this.highlightState.update((current) => (current && current.key === key ? { ...current, [side]: tokens } : current));
                }
            };
            for (const side of ['old', 'new'] as const) {
                const text = diff[side === 'old' ? 'oldLines' : 'newLines'].join('\n');
                if (!text) {
                    continue;
                }
                let result: ReturnType<DiffViewerHighlighter>;
                try {
                    result = highlighter(text, language);
                } catch {
                    result = null;
                }
                if (result && typeof (result as Promise<unknown>).then === 'function') {
                    (result as Promise<string | null | undefined>).then(
                        (html) => apply(side, html),
                        () => {}
                    );
                } else {
                    apply(side, result as string | null | undefined);
                }
            }
        });
    }

    private readonly runCache = computed(() => {
        this.highlightState();
        this.diff();
        return { old: new WeakMap<DiffLine, DiffViewerRun[]>(), new: new WeakMap<DiffLine, DiffViewerRun[]>() };
    });

    private readonly inlineClasses = computed(() => ({
        added: this.cx('inlineChange', { type: 'added' }),
        removed: this.cx('inlineChange', { type: 'removed' })
    }));

    /**
     * Classes of the cells by line type, computed once instead of for every cell.
     */
    readonly cls = computed(() => {
        const types = ['equal', 'added', 'removed'] as const;
        const byType = (key: string) => Object.fromEntries(types.map((type) => [type, this.cx(key, { type })])) as Record<'equal' | 'added' | 'removed', string | undefined>;
        return {
            row: Object.fromEntries(['equal', 'added', 'removed', 'modified'].map((type) => [type, this.cx('row', { row: { type, hunk: -1 } })])) as Record<DiffViewerRow['type'], string | undefined>,
            lineNumber: byType('lineNumber'),
            marker: byType('marker'),
            code: byType('code'),
            emptyCell: this.cx('emptyCell')
        };
    });

    /**
     * Pass-through options of the elements repeated on every line, computed once.
     */
    readonly pts = computed(() => ({
        row: this.ptm('row'),
        lineNumber: this.ptm('lineNumber'),
        marker: this.ptm('marker'),
        code: this.ptm('code'),
        emptyCell: this.ptm('emptyCell')
    }));

    rowClass(row: DiffViewerRow): string | undefined {
        const base = this.cls().row[row.type];
        return base && row.hunk >= 0 && row.hunk === this.currentHunk() ? `${base} p-diffviewer-row-current` : base;
    }

    /******************** Template helpers ********************/

    labelOf(key: keyof DiffViewerLabels): string {
        return this.mergedLabels()[key] ?? '';
    }

    /**
     * Fills the `{0}`, `{1}` placeholders of a text.
     */
    message(text: string | undefined, values: (string | number)[]): string {
        return formatMessage(text, values, this.textLocale());
    }

    /**
     * Formats a plural message with a count, read as `{count}` or `{0}`.
     */
    countMessage(key: keyof DiffViewerLabels, count: number): string {
        return formatMessage(this.mergedLabels()[key], { 0: count, count }, this.textLocale());
    }

    hunkPosition(index: number): string {
        return this.message(this.mergedLabels().changePosition, [index + 1, this.hunks().length]);
    }

    hunkRange(hunk: DiffHunk): string {
        return `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`;
    }

    decisionOf(index: number): DiffHunkDecision | null {
        return this.decisions().get(index) ?? null;
    }

    statusText(index: number): string {
        const decision = this.decisionOf(index);
        return this.mergedLabels()[decision ?? 'pending'];
    }

    /**
     * Pieces of a line with their classes: highlight.js classes and the class of the changed words.
     */
    runsOf(line: DiffLine | undefined, side: 'old' | 'new'): DiffViewerRun[] {
        if (!line) {
            return [];
        }
        const cache = this.runCache()[side];
        let runs = cache.get(line);
        if (runs) {
            return runs;
        }
        const useOld = line.type === 'removed' || (line.type === 'equal' && side === 'old');
        const text = useOld ? (line.oldText ?? line.text) : line.text;
        const number = useOld ? line.oldNumber : line.newNumber;
        const state = this.highlightState();
        let tokens: DiffHighlightToken[] = [{ text, className: '' }];
        const highlighted = state?.[useOld ? 'old' : 'new']?.[(number ?? 0) - 1];
        if (highlighted && highlighted.map((token) => token.text).join('') === text) {
            tokens = highlighted;
        }
        const segments = line.segments;
        if (!segments) {
            runs = tokens.filter((token) => token.text).map((token) => ({ text: token.text, className: token.className }));
        } else {
            runs = [];
            const classes = this.inlineClasses();
            let tokenIndex = 0;
            let tokenOffset = 0;
            for (const segment of segments) {
                let remaining = segment.text.length;
                const change = segment.type === 'equal' ? '' : classes[segment.type];
                while (remaining > 0 && tokenIndex < tokens.length) {
                    const token = tokens[tokenIndex];
                    const take = Math.min(remaining, token.text.length - tokenOffset);
                    runs.push({ text: token.text.slice(tokenOffset, tokenOffset + take), className: [token.className, change].filter(Boolean).join(' ') });
                    remaining -= take;
                    tokenOffset += take;
                    if (tokenOffset >= token.text.length) {
                        tokenIndex++;
                        tokenOffset = 0;
                    }
                }
            }
        }
        cache.set(line, runs);
        return runs;
    }

    /******************** Navigation ********************/

    /**
     * Moves the focus to the next change and announces it.
     * @group Method
     */
    nextHunk() {
        const count = this.hunks().length;
        if (count) {
            this.goToHunk(Math.min(count - 1, this.currentHunk() + 1));
        }
    }

    /**
     * Moves the focus to the previous change and announces it.
     * @group Method
     */
    previousHunk() {
        const count = this.hunks().length;
        if (count) {
            this.goToHunk(Math.max(0, this.currentHunk() < 0 ? 0 : this.currentHunk() - 1));
        }
    }

    /**
     * Scrolls to a change, moves the focus to it and announces it.
     * @param {number} index - Position of the change, from 0.
     * @group Method
     */
    goToHunk(index: number) {
        const hunk = this.hunks()[index];
        if (!hunk) {
            return;
        }
        this.currentHunk.set(index);
        this.announce(`${this.hunkPosition(index)}: ${this.message(this.mergedLabels().changeSummary, [hunk.added, hunk.removed])}`);
        const items = this.items();
        const itemIndex = items.findIndex((item) => (item.kind === 'hunk' ? item.hunk.index === index : item.kind === 'line' && item.row.first && item.row.hunk === index));
        const viewport = this.viewport()?.nativeElement;
        if (viewport && this.virtual() && itemIndex >= 0) {
            const top = Math.max(0, this.offsets()[itemIndex] + this.heights().head - this.heights().line * 2);
            viewport.scrollTop = top;
            this.scrollTop.set(top);
            this.viewportHeight.set(viewport.clientHeight);
        }
        if (!isPlatformBrowser(this.platformId)) {
            return;
        }
        afterNextRender(
            {
                write: () => {
                    const target = this.viewport()?.nativeElement.querySelector<HTMLElement>(`[data-hunk-start="${index}"]`);
                    if (target) {
                        target.focus({ preventScroll: true });
                        target.scrollIntoView?.({ block: 'nearest' });
                    }
                }
            },
            { injector: this.injector }
        );
        this.cd.markForCheck();
    }

    /******************** Collapsed regions ********************/

    /**
     * Shows collapsed lines of a region: the first ones, the last ones or all of them.
     */
    expandRegion(region: number, part: 'top' | 'bottom' | 'all') {
        const item = this.items().find((candidate) => candidate.kind === 'gap' && candidate.region === region) as Extract<DiffViewerItem, { kind: 'gap' }> | undefined;
        if (!item) {
            return;
        }
        const count = part === 'all' ? item.hidden : Math.min(item.hidden, this.expandStepValue());
        const next = new Map(this.expansions());
        const current = next.get(region) ?? { top: 0, bottom: 0 };
        next.set(region, part === 'bottom' ? { ...current, bottom: current.bottom + count } : { ...current, top: current.top + count });
        this.expansions.set(next);
        this.announce(this.countMessage('expanded', count));
        if (part === 'all') {
            this.viewport()?.nativeElement.focus({ preventScroll: true });
        }
    }

    /**
     * Shows every collapsed line.
     * @group Method
     */
    expandAll() {
        const next = new Map<number, { top: number; bottom: number }>();
        for (const item of this.items()) {
            if (item.kind === 'gap') {
                const current = this.expansions().get(item.region) ?? { top: 0, bottom: 0 };
                next.set(item.region, { ...current, top: current.top + item.hidden });
            }
        }
        for (const [region, value] of this.expansions()) {
            if (!next.has(region)) {
                next.set(region, value);
            }
        }
        this.expansions.set(next);
    }

    /**
     * Collapses the unchanged regions again.
     * @group Method
     */
    collapseAll() {
        this.expansions.set(new Map());
    }

    /******************** Review ********************/

    /**
     * Accepts a change: the merged text takes its modified lines.
     * @param {number} index - Position of the change, from 0.
     * @group Method
     */
    acceptHunk(index: number) {
        this.decide(index, 'accepted');
    }

    /**
     * Rejects a change: the merged text keeps its original lines.
     * @param {number} index - Position of the change, from 0.
     * @group Method
     */
    rejectHunk(index: number) {
        this.decide(index, 'rejected');
    }

    /**
     * Accepts every change.
     * @group Method
     */
    acceptAll() {
        this.decideAll('accepted');
    }

    /**
     * Rejects every change.
     * @group Method
     */
    rejectAll() {
        this.decideAll('rejected');
    }

    /**
     * Clears the decisions.
     * @group Method
     */
    resetDecisions() {
        this.decisions.set(new Map());
        this.resultChange.emit(this.result());
    }

    toggleDecision(index: number, decision: DiffHunkDecision) {
        if (this.decisionOf(index) === decision) {
            const next = new Map(this.decisions());
            next.delete(index);
            this.decisions.set(next);
            this.currentHunk.set(index);
            this.announce(`${this.hunkPosition(index)}: ${this.mergedLabels().pending}`);
            this.resultChange.emit(this.result());
        } else {
            this.decide(index, decision);
        }
    }

    private decide(index: number, decision: DiffHunkDecision) {
        const hunk = this.hunks()[index];
        if (!hunk) {
            return;
        }
        const next = new Map(this.decisions());
        next.set(index, decision);
        this.decisions.set(next);
        this.currentHunk.set(index);
        const result = this.result();
        this.announce(this.message(this.mergedLabels()[decision === 'accepted' ? 'hunkAccepted' : 'hunkRejected'], [index + 1]));
        (decision === 'accepted' ? this.hunkAccept : this.hunkReject).emit({ index, hunk, result });
        this.resultChange.emit(result);
    }

    private decideAll(decision: DiffHunkDecision) {
        const hunks = this.hunks();
        if (!hunks.length) {
            return;
        }
        this.decisions.set(new Map(hunks.map((hunk) => [hunk.index, decision])));
        const result = this.result();
        for (const hunk of hunks) {
            (decision === 'accepted' ? this.hunkAccept : this.hunkReject).emit({ index: hunk.index, hunk, result });
        }
        this.announce(this.mergedLabels()[decision === 'accepted' ? 'acceptAll' : 'rejectAll']);
        this.resultChange.emit(result);
    }

    /******************** Keyboard ********************/

    onKeydown(event: KeyboardEvent) {
        if (!this.keyboardShortcuts() || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) {
            return;
        }
        const target = event.target as HTMLElement | null;
        if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) {
            return;
        }
        const key = event.key;
        if (key === 'F7') {
            event.shiftKey ? this.previousHunk() : this.nextHunk();
        } else if (key === 'n' || key === 'N') {
            this.nextHunk();
        } else if (key === 'p' || key === 'P') {
            this.previousHunk();
        } else if (this.review() && (key === 'a' || key === 'A' || key === 'r' || key === 'R')) {
            const index = this.currentHunk();
            if (index < 0) {
                return;
            }
            key.toLowerCase() === 'a' ? this.acceptHunk(index) : this.rejectHunk(index);
        } else {
            return;
        }
        event.preventDefault();
    }

    private announceToggle = false;

    private announce(message: string) {
        this.announceToggle = !this.announceToggle;
        this.announcement.set(message + (this.announceToggle ? '' : ' '));
    }
}

@NgModule({
    imports: [DiffViewer, SharedModule],
    exports: [DiffViewer, SharedModule]
})
export class DiffViewerModule {}
