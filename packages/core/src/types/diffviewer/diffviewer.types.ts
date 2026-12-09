import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link DiffViewer.pt}
 * @group Interface
 */
export interface DiffViewerPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the header, with the titles, the statistics and the buttons.
     */
    header?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the titles shown in the header of the unified view.
     */
    titles?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the statistics.
     */
    stats?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the number of added lines.
     */
    statsAdded?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the number of removed lines.
     */
    statsRemoved?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the buttons of the header.
     */
    headerButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the scrollable region around the table.
     */
    viewport?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the message shown when the texts are identical.
     */
    empty?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the table.
     */
    table?: PassThroughOption<HTMLTableElement, I>;
    /**
     * Used to pass attributes to the column headers of the split view.
     */
    columnHeader?: PassThroughOption<HTMLTableCellElement, I>;
    /**
     * Used to pass attributes to the rows of lines.
     */
    row?: PassThroughOption<HTMLTableRowElement, I>;
    /**
     * Used to pass attributes to the line number cells.
     */
    lineNumber?: PassThroughOption<HTMLTableCellElement, I>;
    /**
     * Used to pass attributes to the cells with the + and - markers.
     */
    marker?: PassThroughOption<HTMLTableCellElement, I>;
    /**
     * Used to pass attributes to the code cells.
     */
    code?: PassThroughOption<HTMLTableCellElement, I>;
    /**
     * Used to pass attributes to the empty side of a split row.
     */
    emptyCell?: PassThroughOption<HTMLTableCellElement, I>;
    /**
     * Used to pass attributes to the rows that stand for collapsed unchanged lines.
     */
    gap?: PassThroughOption<HTMLTableRowElement, I>;
    /**
     * Used to pass attributes to the buttons that show collapsed lines.
     */
    gapButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the header row of a change in review mode.
     */
    hunkHeader?: PassThroughOption<HTMLTableRowElement, I>;
    /**
     * Used to pass attributes to the status of a change in review mode.
     */
    hunkStatus?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the accept and reject buttons of a change.
     */
    hunkButton?: PassThroughOption<HTMLButtonElement, I>;
}

/**
 * Defines valid pass-through options in DiffViewer component.
 * @see {@link DiffViewerPassThroughOptions}
 * @template I Type of instance.
 */
export type DiffViewerPassThrough<I = unknown> = PassThrough<I, DiffViewerPassThroughOptions<I>>;

/**
 * Texts of the component. `{0}` and `{1}` are replaced by values.
 * @group Interface
 */
export interface DiffViewerLabels {
    /**
     * Read by screen readers before an added line.
     */
    added: string;
    /**
     * Read by screen readers before a removed line.
     */
    removed: string;
    /**
     * Default title of the original text.
     */
    original: string;
    /**
     * Default title of the modified text.
     */
    modified: string;
    /**
     * Read by screen readers between the two titles of the unified view.
     */
    to: string;
    /**
     * Accessible name of the scrollable region.
     */
    region: string;
    /**
     * Accessible name of the scrollable region when both titles are set. {0} original title, {1} modified title.
     */
    regionTitles: string;
    /**
     * Statistics read by screen readers. {0} added lines, {1} removed lines.
     */
    stats: string;
    /**
     * Number of changes when there is one. {0} number. Used only when set: `changeCount` handles the plural on its own.
     * @deprecated Use the plural forms of `changeCount`.
     */
    changeCountOne?: string;
    /**
     * Number of changes, an ICU plural message such as `{count, plural, one {# change} other {# changes}}`. `{count}` and `{0}` are the number.
     */
    changeCount: string;
    /**
     * Message shown when the texts are identical.
     */
    noChanges: string;
    /**
     * Accessible name of the previous change button.
     */
    previousChange: string;
    /**
     * Accessible name of the next change button.
     */
    nextChange: string;
    /**
     * Position of a change. {0} position, {1} number of changes.
     */
    changePosition: string;
    /**
     * Content of a change, announced when it is reached. {0} added lines, {1} removed lines.
     */
    changeSummary: string;
    /**
     * Visible text of the button that shows all the collapsed lines of a region. An ICU plural message: `{count}` and `{0}` are the number of lines.
     */
    expandAll: string;
    /**
     * Accessible name of the button that shows the first collapsed lines of a region. An ICU plural message: `{count}` and `{0}` are the number of lines.
     */
    expandTop: string;
    /**
     * Accessible name of the button that shows the last collapsed lines of a region. An ICU plural message: `{count}` and `{0}` are the number of lines.
     */
    expandBottom: string;
    /**
     * Announced when collapsed lines are shown. An ICU plural message: `{count}` and `{0}` are the number of lines.
     */
    expanded: string;
    /**
     * Visible text of the button that accepts a change.
     */
    accept: string;
    /**
     * Visible text of the button that rejects a change.
     */
    reject: string;
    /**
     * Visible text of the button that accepts every change.
     */
    acceptAll: string;
    /**
     * Visible text of the button that rejects every change.
     */
    rejectAll: string;
    /**
     * Status of an accepted change.
     */
    accepted: string;
    /**
     * Status of a rejected change.
     */
    rejected: string;
    /**
     * Status of a change without decision.
     */
    pending: string;
    /**
     * Announced when a change is accepted. {0} position.
     */
    hunkAccepted: string;
    /**
     * Announced when a change is rejected. {0} position.
     */
    hunkRejected: string;
    /**
     * Description of the keyboard shortcuts, read by screen readers on the scrollable region.
     */
    keyboardHelp: string;
    /**
     * Description of the keyboard shortcuts in review mode.
     */
    keyboardHelpReview: string;
}

/**
 * Layout of the DiffViewer: the two texts side by side, or one column with the removed lines above the added ones.
 * @group Types
 */
export type DiffViewerView = 'split' | 'unified';

/**
 * Granularity of the highlight inside a modified line.
 * @group Types
 */
export type DiffInlineMode = 'word' | 'char' | 'none';

/**
 * Options of the diff functions.
 * @group Interface
 */
export interface DiffOptions {
    /**
     * Whether lines that differ only by whitespace at their start, at their end or by the amount of whitespace inside are equal.
     */
    ignoreWhitespace?: boolean;
    /**
     * Whether lines that differ only by case are equal.
     */
    ignoreCase?: boolean;
    /**
     * Granularity of the highlight inside the modified lines.
     * @defaultValue 'word'
     */
    inline?: DiffInlineMode;
    /**
     * Number of edits the Myers algorithm looks for before it falls back to anchoring the lines that appear once in each text.
     * @defaultValue 1000
     */
    maxEditLength?: number;
}

/**
 * A run of items of the same kind in an edit script.
 * @group Interface
 */
export interface DiffRun {
    type: 'equal' | 'added' | 'removed';
    /**
     * Number of items.
     */
    count: number;
}

/**
 * A part of a modified line, unchanged or changed.
 * @group Interface
 */
export interface DiffSegment {
    type: 'equal' | 'added' | 'removed';
    text: string;
}

/**
 * A line of a diff.
 * @group Interface
 */
export interface DiffLine {
    type: 'equal' | 'added' | 'removed';
    /**
     * Number of the line in the original text, null for an added line.
     */
    oldNumber: number | null;
    /**
     * Number of the line in the modified text, null for a removed line.
     */
    newNumber: number | null;
    /**
     * Text of the line: the original line when removed, the modified line otherwise.
     */
    text: string;
    /**
     * Original text of an equal line, when it differs from the modified one because whitespace or case are ignored.
     */
    oldText?: string;
    /**
     * Changed and unchanged parts, for a removed or added line paired with a similar line on the other side.
     */
    segments?: DiffSegment[];
    /**
     * Index of the hunk of a changed line, -1 for an equal line.
     */
    hunk: number;
}

/**
 * A hunk: consecutive removed and added lines between unchanged lines.
 * @group Interface
 */
export interface DiffHunk {
    /**
     * Position of the hunk, from 0.
     */
    index: number;
    /**
     * First removed line in the original text, or the line after which the lines are added.
     */
    oldStart: number;
    /**
     * Number of removed lines.
     */
    oldLines: number;
    /**
     * First added line in the modified text, or the line after which the lines are removed.
     */
    newStart: number;
    /**
     * Number of added lines.
     */
    newLines: number;
    /**
     * Number of added lines.
     */
    added: number;
    /**
     * Number of removed lines.
     */
    removed: number;
    /**
     * Removed lines, then added lines.
     */
    lines: DiffLine[];
}

/**
 * Counts of a diff.
 * @group Interface
 */
export interface DiffStats {
    /**
     * Number of added lines.
     */
    added: number;
    /**
     * Number of removed lines.
     */
    removed: number;
    /**
     * Number of hunks.
     */
    changes: number;
}

/**
 * Result of computeDiff.
 * @group Interface
 */
export interface DiffResult {
    /**
     * Every line, in unified order.
     */
    lines: DiffLine[];
    hunks: DiffHunk[];
    stats: DiffStats;
    /**
     * Lines of the original text.
     */
    oldLines: string[];
    /**
     * Lines of the modified text.
     */
    newLines: string[];
    /**
     * The original text that was compared.
     */
    oldText: string;
    /**
     * The modified text that was compared.
     */
    newText: string;
}

/**
 * Decision on a hunk in review mode.
 * @group Types
 */
export type DiffHunkDecision = 'accepted' | 'rejected';

/**
 * Event of the hunkAccept and hunkReject outputs.
 * @group Events
 */
export interface DiffViewerHunkEvent {
    /**
     * Position of the hunk, from 0.
     */
    index: number;
    hunk: DiffHunk;
    /**
     * The merged text after the decision.
     */
    result: string;
}

/**
 * Highlights a text in a language and returns HTML, or `null` to keep it plain. It can return a Promise and is called in the browser only.
 * The `highlightJs` function of `@exhaustive-ui/core/markdown` creates one.
 * @group Types
 */
export type DiffViewerHighlighter = (code: string, language: string) => string | null | undefined | Promise<string | null | undefined>;

/**
 * A piece of highlighted text with its highlight.js classes.
 * @group Interface
 */
export interface DiffHighlightToken {
    text: string;
    /**
     * Space separated classes, empty for plain text.
     */
    className: string;
}
