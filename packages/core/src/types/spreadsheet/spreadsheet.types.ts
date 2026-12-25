import type { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { ContextMenuPassThrough } from '@exhaustive-ui/core/types/contextmenu';
import type { PivotSourceField } from '@exhaustive-ui/core/utils';

/******************** Engine ********************/

/**
 * A raw value of a cell, as stored in the data of the sheet: a text (a formula when it starts with `=`), a number, a boolean, a date or empty.
 * @group Types
 */
export type SpreadsheetCellInput = string | number | boolean | Date | null;

/**
 * The data of a sheet: rows of raw cell values. Rows may have different lengths; missing cells are empty. A text that starts with `=` is a
 * formula; to hold such a text, quote it with an apostrophe as in Excel: `"'=1+1"` is the text `=1+1`, and `"''x"` the text `'x`.
 * @group Types
 */
export type SpreadsheetData = SpreadsheetCellInput[][];

/**
 * Code of an error value.
 * - `#DIV/0!`: division by zero.
 * - `#REF!`: reference to a cell that was deleted or is outside the sheet.
 * - `#NAME?`: unknown function or name.
 * - `#VALUE!`: wrong type of value, such as text where a number is expected.
 * - `#N/A`: value not found by a lookup.
 * - `#NUM!`: invalid number, such as the square root of a negative number.
 * - `#CIRC!`: circular reference.
 * - `#ERROR!`: the formula can not be read.
 * @group Types
 */
export type SpreadsheetErrorCode = '#DIV/0!' | '#REF!' | '#NAME?' | '#VALUE!' | '#N/A' | '#NUM!' | '#CIRC!' | '#ERROR!';

/**
 * An error value, such as the `SpreadsheetError.DIV0` instance of the engine.
 * @group Interface
 */
export interface SpreadsheetErrorValue {
    readonly code: SpreadsheetErrorCode;
}

/**
 * A computed value of a cell: a number (dates are serial numbers, as in Excel), a text, a boolean, empty (null) or an error.
 * @group Types
 */
export type SpreadsheetValue = number | string | boolean | null | SpreadsheetErrorValue;

/**
 * A rectangle of cells, with zero-based and inclusive coordinates.
 * @group Interface
 */
export interface SpreadsheetRange {
    /** First row, from 0. */
    top: number;
    /** First column, from 0. */
    left: number;
    /** Last row, included. */
    bottom: number;
    /** Last column, included. */
    right: number;
}

/**
 * A cell address, with zero-based coordinates.
 * @group Interface
 */
export interface SpreadsheetCellAddress {
    row: number;
    col: number;
}

/**
 * A date and time on a wall clock. `month` goes from 1 to 12.
 * @group Interface
 */
export interface SpreadsheetDateParts {
    year: number;
    month: number;
    day: number;
    hour?: number;
    minute?: number;
    second?: number;
    millisecond?: number;
}

/**
 * A value given to a custom function: a single value, or the values of a range as rows of cells.
 * @group Types
 */
export type SpreadsheetArgument = SpreadsheetValue | SpreadsheetValue[][];

/**
 * Category of a function, used to group the functions in the documentation.
 * @group Types
 */
export type SpreadsheetFunctionCategory = 'math' | 'statistical' | 'logical' | 'text' | 'lookup' | 'date' | 'custom';

/**
 * A custom function of the formulas, registered with the `functions` input of Spreadsheet, `provideSpreadsheetFunctions` or the `functions` option of the engine.
 * Its arguments are evaluated first: an error in a single value is returned without calling the function, and a range arrives as rows of values.
 * @group Interface
 */
export interface SpreadsheetFunction {
    /**
     * Computes the result from the arguments, each a `SpreadsheetArgument`. A `Date` is turned into a date serial number; a thrown exception or an unsupported value gives `#VALUE!`.
     * Return `SpreadsheetError.NA` and the other shared errors for an error result.
     */
    evaluate: (...args: any[]) => SpreadsheetValue | Date | undefined;
    /** Names of the parameters shown in the signature, such as `['amount', '[rate]']`. Optional ones are in brackets, `…` repeats the previous one. */
    params?: string[];
    /** Description shown in the suggestions of the formula editor. Translate it in the application. */
    description?: string;
    /** Smallest number of arguments, 0 by default. */
    minArgs?: number;
    /** Largest number of arguments, unlimited by default. */
    maxArgs?: number;
    /** Whether the result changes without any change of its arguments, like `NOW()`: the function then runs at every recalculation. */
    volatile?: boolean;
    /** Display type of the result when its cell has no format, such as `date` for a function that returns a date. */
    resultType?: 'number' | 'percent' | 'currency' | 'date' | 'datetime';
}

/**
 * Description of a function of the engine.
 * @group Interface
 */
export interface SpreadsheetFunctionInfo {
    name: string;
    category: SpreadsheetFunctionCategory;
    /** Names of the parameters, such as `['number1', '[number2]', '…']`. */
    params: string[];
    /** Description of a custom function. The built-in ones are in the `functions` group of the texts. */
    description?: string;
}

/**
 * Options of the formula engine.
 * @group Interface
 */
export interface SpreadsheetEngineOptions {
    /** Data of the sheet. */
    data?: SpreadsheetData;
    /** Custom functions, by name. Names are case insensitive; a custom function replaces a built-in one of the same name. */
    functions?: Record<string, SpreadsheetFunction>;
    /** Reads the date and time of a `Date` value of the data, on the wall clock of the display zone. Defaults to the local clock of the device. */
    dateToParts?: (date: Date) => SpreadsheetDateParts;
    /** The current date and time, for `TODAY` and `NOW`. Defaults to the local clock of the device. */
    now?: () => SpreadsheetDateParts;
}

/******************** Component ********************/

/**
 * Type of the cells of a column: it decides how values are displayed, edited and validated.
 * @group Types
 */
export type SpreadsheetColumnType = 'text' | 'number' | 'currency' | 'percent' | 'date' | 'datetime' | 'boolean';

/**
 * Number format of a cell, chosen in the toolbar: `auto` follows the column and the value.
 * @group Types
 */
export type SpreadsheetFormatType = 'auto' | SpreadsheetColumnType;

/**
 * Horizontal alignment of the cells, in the reading direction.
 * @group Types
 */
export type SpreadsheetAlign = 'start' | 'center' | 'end';

/**
 * A column of the sheet. Without `columns`, the columns are named A, B, C…
 * @group Interface
 */
export interface SpreadsheetColumn {
    /** Caption shown in the column header, under its letter. It is not part of the data. */
    header?: string;
    /** Width in pixels. */
    width?: number;
    /** Type of the cells, `text` by default: numbers, dates and booleans still display as such. */
    type?: SpreadsheetColumnType;
    /** ISO 4217 code of a `currency` column, such as `EUR`. Defaults to `USD`. */
    currency?: string;
    /** Options of `Intl.NumberFormat` or `Intl.DateTimeFormat` for the display of the cells. */
    format?: Intl.NumberFormatOptions | Intl.DateTimeFormatOptions;
    /** Whether the cells of the column can not be edited. */
    readonly?: boolean;
    /** Horizontal alignment of the cells, `end` for numbers and `start` for the rest by default. */
    align?: SpreadsheetAlign;
    /**
     * Validates the value of a cell: return `true` when it is valid, `false` or a message when it is not. Invalid cells are marked and their message
     * is shown and read by screen readers.
     */
    validator?: (value: SpreadsheetValue, raw: SpreadsheetCellInput, row: number) => boolean | string;
    /** Whether the cells are rendered with the `#cell` template. Such cells are read-only. */
    template?: boolean;
}

/**
 * Format of a single cell, set with the toolbar or the context menu. It overrides the format of its column.
 * @group Interface
 */
export interface SpreadsheetCellFormat {
    /** Number format of the cell. */
    type?: SpreadsheetFormatType;
    /** ISO 4217 code of a `currency` cell. */
    currency?: string;
    /** Options of `Intl.NumberFormat` or `Intl.DateTimeFormat`. */
    format?: Intl.NumberFormatOptions | Intl.DateTimeFormatOptions;
    /** Horizontal alignment. */
    align?: SpreadsheetAlign;
    /** Whether the text is bold. */
    bold?: boolean;
}

/**
 * Formats of the cells, by A1 reference such as `B2`.
 * @group Types
 */
export type SpreadsheetFormats = Record<string, SpreadsheetCellFormat>;

/**
 * Mode shown in the status bar: `ready` while moving, `edit` while editing a value, `formula` while editing a formula.
 * @group Types
 */
export type SpreadsheetMode = 'ready' | 'edit' | 'formula';

/**
 * Event of a change of a cell.
 * @see {@link Spreadsheet.cellChange}
 * @group Events
 */
export interface SpreadsheetCellChangeEvent {
    /** A1 reference of the cell. */
    ref: string;
    row: number;
    col: number;
    oldValue: SpreadsheetCellInput;
    newValue: SpreadsheetCellInput;
}

/**
 * Event of a change of the selection.
 * @see {@link Spreadsheet.selectionChange}
 * @group Events
 */
export interface SpreadsheetSelectionChangeEvent {
    /** The selected range. */
    range: SpreadsheetRange;
    /** The active cell, inside the range. */
    active: SpreadsheetCellAddress;
    /** A1 reference of the range, such as `B2:D5`. */
    ref: string;
}

/**
 * Event emitted when the editing of a cell starts: call `preventDefault()` to keep the cell from being edited.
 * @see {@link Spreadsheet.cellEditStart}
 * @group Events
 */
export interface SpreadsheetCellEditStartEvent {
    ref: string;
    row: number;
    col: number;
    /** The raw value of the cell. */
    value: SpreadsheetCellInput;
    /** Cancels the editing. */
    preventDefault: () => void;
    /** Whether a listener called `preventDefault()`. */
    defaultPrevented: boolean;
}

/**
 * Event emitted when the editing of a cell ends: call `preventDefault()` to reject the new value and keep editing.
 * @see {@link Spreadsheet.cellEditEnd}
 * @group Events
 */
export interface SpreadsheetCellEditEndEvent {
    ref: string;
    row: number;
    col: number;
    /** The raw value before the edit. */
    oldValue: SpreadsheetCellInput;
    /** The raw value to commit; equal to `oldValue` when the edit was cancelled. */
    newValue: SpreadsheetCellInput;
    /** Whether the edit was cancelled with Escape. */
    cancelled: boolean;
    /** Rejects the value: the cell stays in edit mode. Ignored when the edit was cancelled. */
    preventDefault: () => void;
    /** Whether a listener called `preventDefault()`. */
    defaultPrevented: boolean;
}

/**
 * Event of a click on a cell.
 * @see {@link Spreadsheet.cellClick}
 * @group Events
 */
export interface SpreadsheetCellClickEvent {
    ref: string;
    row: number;
    col: number;
    /** The computed value of the cell. */
    value: SpreadsheetValue;
    originalEvent: MouseEvent;
}

/**
 * A range of the sheet as records and fields for a PivotGrid, given by `toPivotSource` and the `pivotRequest` event.
 * @group Interface
 */
export interface SpreadsheetPivotSource {
    /** One record per row of the range under the header, without the empty rows. */
    data: Record<string, unknown>[];
    /** The fields, one per column, named after the header row; number fields keep the number, currency or percent format of their column when it is the same for all its cells. */
    fields: PivotSourceField[];
    /** Number of cells left empty because their formula gives an error. */
    skipped: number;
    /** The range read. */
    range: SpreadsheetRange;
    /** A1 reference of the range, such as `A1:D20`. */
    ref: string;
}

/**
 * Event of the "Summarize in a pivot table" item of the context menu.
 * @see {@link Spreadsheet.pivotRequest}
 * @group Events
 */
export interface SpreadsheetPivotRequestEvent {
    /** The range to summarize. */
    range: SpreadsheetRange;
    /** A1 reference of the range, such as `A1:D20`. */
    ref: string;
    /** The records and fields of the range. */
    source: SpreadsheetPivotSource;
}

/**
 * Context of the `#cell` template.
 * @group Interface
 */
export interface SpreadsheetCellTemplateContext {
    /** The computed value. */
    $implicit: SpreadsheetValue;
    /** The raw value. */
    raw: SpreadsheetCellInput;
    row: number;
    col: number;
    /** A1 reference of the cell. */
    ref: string;
}

/**
 * Templates of Spreadsheet.
 * @group Templates
 */
export interface SpreadsheetTemplates {
    /** Content at the start of the toolbar. */
    toolbarStart(): TemplateRef<void>;
    /** Content at the end of the toolbar. */
    toolbarEnd(): TemplateRef<void>;
    /** Read-only rendering of the cells of the columns with `template: true`. */
    cell(context: SpreadsheetCellTemplateContext): TemplateRef<SpreadsheetCellTemplateContext>;
}

/**
 * Explanations of the error values, read by screen readers and shown in the tooltip of the cell.
 * @group Interface
 */
export interface SpreadsheetErrorLabels {
    div0: string;
    ref: string;
    name: string;
    value: string;
    na: string;
    num: string;
    circ: string;
    error: string;
}

/**
 * Names of the number formats of the toolbar and the context menu.
 * @group Interface
 */
export interface SpreadsheetFormatLabels {
    auto: string;
    text: string;
    number: string;
    currency: string;
    percent: string;
    date: string;
    datetime: string;
    boolean: string;
}

/**
 * Texts of Spreadsheet, merged with the `spreadsheet` section of the translation and the English defaults. Messages with a `count` are ICU plural
 * messages; `{name}` placeholders are replaced by values. Function names and parameter names stay in English.
 * @group Interface
 */
export interface SpreadsheetLabels {
    /** Accessible name of the grid. */
    spreadsheet: string;
    /** Accessible name of the toolbar. */
    toolbar: string;
    undo: string;
    redo: string;
    /** Label of the number format select. */
    format: string;
    /** Names of the number formats. */
    formats: SpreadsheetFormatLabels;
    /** Visible text of the toggle button that freezes the rows above and the columns before the active cell. */
    freeze: string;
    /** Visible text of the import button. */
    import: string;
    /** Description of the import button. */
    importDescription: string;
    /** Visible text of the export button. */
    export: string;
    /** Description of the export button. */
    exportDescription: string;
    /** Accessible name of the name box, where a reference can be typed to go to a cell. */
    nameBox: string;
    /** Accessible name of the formula input. */
    formulaBar: string;
    /** Accessible name of the cell editor. {ref} reference of the cell. */
    cellEditor: string;
    /** Accessible name of the list of function suggestions. */
    functionList: string;
    /** Help of the function suggestions, read by screen readers. */
    functionListHelp: string;
    /** Accessible name of the status bar. */
    statusBar: string;
    /** Mode of the status bar while moving. */
    ready: string;
    /** Mode of the status bar while editing a value. */
    edit: string;
    /** Mode of the status bar while editing a formula. */
    formula: string;
    sum: string;
    average: string;
    count: string;
    /** Displayed text of the TRUE boolean. */
    true: string;
    /** Displayed text of the FALSE boolean. */
    false: string;
    /** Accessible name of the button of the corner, which selects every cell. */
    selectAll: string;
    /** Accessible name of a cell: {ref} reference, {header} caption of the column, {value} displayed value. */
    cellName: string;
    /** Accessible name of a cell of a column without caption: {ref} reference, {value} displayed value. */
    cellNameNoHeader: string;
    /** Read for an empty cell. */
    empty: string;
    /** Description of a formula cell: {formula} the formula. */
    formulaDescription: string;
    /** Description of a read-only cell. */
    readonlyCell: string;
    /** Message of an invalid cell when its validator returns false. */
    invalid: string;
    /** Message of a cell whose value does not match the type of its column: {type} name of the format. */
    typeMismatch: string;
    /** Keyboard help of the grid, read by screen readers. */
    keyboardHelp: string;
    /** Explanations of the error values. */
    errors: SpreadsheetErrorLabels;
    /** Descriptions of the built-in functions, by name. */
    functions: Record<string, string>;
    // Context menu
    /** Accessible name of the context menu. */
    contextMenu: string;
    cut: string;
    copy: string;
    paste: string;
    insertRowAbove: string;
    insertRowBelow: string;
    insertColumnLeft: string;
    insertColumnRight: string;
    /** ICU plural message: {count} number of rows. */
    deleteRows: string;
    /** ICU plural message: {count} number of columns. */
    deleteColumns: string;
    /** Clears the contents of the selected cells. */
    clear: string;
    widenColumn: string;
    narrowColumn: string;
    autoFitColumn: string;
    /** Item of the context menu shown with `showPivotAction`. */
    summarizeInPivot: string;
    /** {name} letter of a column without a header, as the name of its field in a pivot table. */
    pivotColumn: string;
    // Announcements
    /** {range} reference of the range, {count} number of cells (ICU plural). */
    rangeSelected: string;
    /** {ref} reference, {value} displayed value. */
    cellCommitted: string;
    /** {count} number of cells (ICU plural). */
    cellsCleared: string;
    /** {count} number of cells (ICU plural). */
    cellsCopied: string;
    /** {count} number of cells (ICU plural). */
    cellsCut: string;
    /** {count} number of cells (ICU plural). */
    cellsPasted: string;
    /** {count} number of cells (ICU plural). */
    cellsFilled: string;
    undone: string;
    redone: string;
    /** {count} number of rows (ICU plural). */
    rowsInserted: string;
    /** {count} number of rows (ICU plural). */
    rowsDeleted: string;
    /** {count} number of columns (ICU plural). */
    columnsInserted: string;
    /** {count} number of columns (ICU plural). */
    columnsDeleted: string;
    /** {column} letter of the column, {width} width in pixels. */
    columnResized: string;
    panesFrozen: string;
    panesUnfrozen: string;
    /** Announced when a read-only cell is edited. */
    cellReadonly: string;
    /** {format} name of the format. */
    formatApplied: string;
    /** {name} file name. */
    fileImported: string;
    /** {name} file name. */
    fileExported: string;
    /** {name} file name. */
    importFailed: string;
    /** Announced when the clipboard can not be read from the menu. */
    pasteUnavailable: string;
    /** {ref} reference typed in the name box that is not a cell or a range. */
    invalidReference: string;
    /** {ref} reference of the cell, {message} explanation of the error. */
    cellError: string;
}

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Spreadsheet.pt}
 * @group Interface
 */
export interface SpreadsheetPassThroughOptions<I = unknown> {
    /** Used to pass attributes to the host element. */
    host?: PassThroughOption<HTMLElement, I>;
    /** Used to pass attributes to the root's DOM element. */
    root?: PassThroughOption<HTMLElement, I>;
    /** Used to pass attributes to the toolbar. */
    toolbar?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the buttons of the toolbar. */
    toolbarButton?: PassThroughOption<HTMLButtonElement, I>;
    /** Used to pass attributes to the icons of the toolbar buttons. */
    toolbarIcon?: PassThroughOption<SVGElement, I>;
    /** Used to pass attributes to the separators of the toolbar. */
    toolbarSeparator?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the label around the format select. */
    formatLabel?: PassThroughOption<HTMLLabelElement, I>;
    /** Used to pass attributes to the number format select. */
    formatSelect?: PassThroughOption<HTMLSelectElement, I>;
    /** Used to pass attributes to the formula bar. */
    formulaBar?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the name box input. */
    nameBox?: PassThroughOption<HTMLInputElement, I>;
    /** Used to pass attributes to the fx label of the formula bar. */
    formulaLabel?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the formula input. */
    formulaInput?: PassThroughOption<HTMLInputElement, I>;
    /** Used to pass attributes to the scrollable grid element. */
    grid?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the content of the grid, sized to the whole sheet. */
    content?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the header row. */
    headerRow?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the corner above the row headers. */
    corner?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the column headers. */
    columnHeader?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the captions of the column headers. */
    columnCaption?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the resize handles of the column headers. */
    columnResizer?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the rows. */
    row?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the row headers. */
    rowHeader?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the cells. */
    cell?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the text of the cells. */
    cellText?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the in-cell editor. */
    cellEditor?: PassThroughOption<HTMLInputElement, I>;
    /** Used to pass attributes to the fill handle. */
    fillHandle?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the list of function suggestions. */
    suggestions?: PassThroughOption<HTMLUListElement, I>;
    /** Used to pass attributes to a function suggestion. */
    suggestion?: PassThroughOption<HTMLLIElement, I>;
    /** Used to pass attributes to the signature hint shown inside a function call. */
    signatureHint?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the status bar. */
    statusBar?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the mode of the status bar. */
    mode?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the statistics of the status bar. */
    stat?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the ContextMenu component. */
    pcContextMenu?: ContextMenuPassThrough;
}

/**
 * Defines valid pass-through options in Spreadsheet.
 * @see {@link SpreadsheetPassThroughOptions}
 * @template I Type of instance.
 */
export type SpreadsheetPassThrough<I = unknown> = PassThrough<I, SpreadsheetPassThroughOptions<I>>;
