import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterEveryRender,
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    effect,
    ElementRef,
    forwardRef,
    inject,
    InjectionToken,
    input,
    model,
    NgModule,
    numberAttribute,
    output,
    Provider,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { MenuItem, SharedModule } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { BaseEditableHolder } from '@exhaustive-ui/core/baseeditableholder';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { formatMessage, injectFormatLocale, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { ContextMenu, ContextMenuModule } from '@exhaustive-ui/core/contextmenu';
import { DateAdapter } from '@exhaustive-ui/core/date';
import { Fluid } from '@exhaustive-ui/core/fluid';
import type {
    SpreadsheetCellChangeEvent,
    SpreadsheetCellClickEvent,
    SpreadsheetCellEditEndEvent,
    SpreadsheetCellEditStartEvent,
    SpreadsheetCellFormat,
    SpreadsheetCellInput,
    SpreadsheetCellTemplateContext,
    SpreadsheetColumn,
    SpreadsheetData,
    SpreadsheetFormats,
    SpreadsheetFormatType,
    SpreadsheetFunction,
    SpreadsheetLabels,
    SpreadsheetMode,
    SpreadsheetPassThrough,
    SpreadsheetPivotRequestEvent,
    SpreadsheetPivotSource,
    SpreadsheetRange,
    SpreadsheetSelectionChangeEvent,
    SpreadsheetValue
} from '@exhaustive-ui/core/types/spreadsheet';
import { logicalArrowKey, pivotSourceFromCells } from '@exhaustive-ui/core/utils';
import { downloadXlsx, readXlsx, type XlsxCell, type XlsxSheet } from '@exhaustive-ui/core/xlsx';
import { uuid } from '@exhaustive-ui/utils';
import { fromSerialDate } from './formula/dates';
import { SpreadsheetEngine } from './formula/engine';
import { functionSignature } from './formula/functions';
import { formulaSyntax, numberSymbols, parseSpreadsheetInput } from './formula/locale';
import { cellRef, columnLetters, normalizeRange, parseCellRef, parseRangeRef, SPREADSHEET_MAX_COLUMNS, SPREADSHEET_MAX_ROWS } from './formula/references';
import { refRange, shiftFormula } from './formula/rewrite';
import { isRefToken, parseRefToken, tokenizeFormula } from './formula/tokenizer';
import { EngineValue, quoteText, SpreadsheetError, unquoteText } from './formula/values';
import { DisplayFormat, SpreadsheetFormatter } from './spreadsheet.format';
import { parseCsv, parseHtmlTable, parseTsv, toCsv, toHtmlTable, toTsv } from './spreadsheet.text';
import { SpreadsheetStyle } from './style/spreadsheetstyle';

export const SPREADSHEET_VALUE_ACCESSOR: Provider = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => Spreadsheet),
    multi: true
};

/**
 * Custom functions available to every Spreadsheet of the injector, see `provideSpreadsheetFunctions`.
 * @group Constants
 */
export const SPREADSHEET_FUNCTIONS = new InjectionToken<Record<string, SpreadsheetFunction>[]>('SPREADSHEET_FUNCTIONS');

/**
 * Registers custom functions for every Spreadsheet of the application or of a component: `providers: [provideSpreadsheetFunctions({ TAX: { evaluate: (amount) => amount * 0.2 } })]`.
 * The `functions` input of a spreadsheet adds to them.
 * @param functions - The functions, by name.
 * @group Functions
 */
export function provideSpreadsheetFunctions(functions: Record<string, SpreadsheetFunction>): Provider {
    return { provide: SPREADSHEET_FUNCTIONS, useValue: functions, multi: true };
}

/**
 * Default texts of Spreadsheet.
 * @group Constants
 */
export const SPREADSHEET_DEFAULT_LABELS: SpreadsheetLabels = {
    spreadsheet: 'Spreadsheet',
    toolbar: 'Spreadsheet tools',
    undo: 'Undo',
    redo: 'Redo',
    format: 'Format',
    formats: {
        auto: 'Automatic',
        text: 'Text',
        number: 'Number',
        currency: 'Currency',
        percent: 'Percent',
        date: 'Date',
        datetime: 'Date and time',
        boolean: 'Boolean'
    },
    freeze: 'Freeze',
    import: 'Import',
    importDescription: 'Import an .xlsx or .csv file',
    export: 'Export',
    exportDescription: 'Export as an .xlsx file',
    nameBox: 'Cell reference',
    formulaBar: 'Formula',
    cellEditor: 'Edit {ref}',
    functionList: 'Functions',
    functionListHelp: 'Use the up and down arrows to choose a function, then Tab to insert it.',
    statusBar: 'Status',
    ready: 'Ready',
    edit: 'Edit',
    formula: 'Formula',
    sum: 'Sum',
    average: 'Average',
    count: 'Count',
    true: 'TRUE',
    false: 'FALSE',
    selectAll: 'Select all',
    cellName: '{ref}, {header}, {value}',
    cellNameNoHeader: '{ref}, {value}',
    empty: 'empty',
    formulaDescription: 'Formula {formula}',
    readonlyCell: 'Read-only',
    invalid: 'Invalid value',
    typeMismatch: 'The value is not of the type {type}',
    keyboardHelp: 'Arrow keys move, Shift with the arrows selects, Enter or F2 edits, F6 moves to the toolbar and the formula bar.',
    errors: {
        div0: 'Division by zero',
        ref: 'Reference to a deleted cell or outside the sheet',
        name: 'Unknown function or name',
        value: 'Wrong type of value',
        na: 'Value not found',
        num: 'Invalid number',
        circ: 'Circular reference',
        error: 'The formula can not be read'
    },
    functions: {
        SUM: 'Adds numbers and ranges',
        PRODUCT: 'Multiplies numbers and ranges',
        ROUND: 'Rounds a number to a number of digits',
        ROUNDUP: 'Rounds a number away from zero',
        ROUNDDOWN: 'Rounds a number toward zero',
        ABS: 'Absolute value of a number',
        MOD: 'Remainder of a division',
        POWER: 'A number raised to a power',
        SQRT: 'Square root of a number',
        AVERAGE: 'Average of the numbers',
        MIN: 'Smallest number',
        MAX: 'Largest number',
        COUNT: 'Counts the numbers',
        COUNTA: 'Counts the cells that are not empty',
        SUMIF: 'Adds the cells that meet a condition',
        COUNTIF: 'Counts the cells that meet a condition',
        AVERAGEIF: 'Average of the cells that meet a condition',
        IF: 'One value or another, by a condition',
        IFS: 'The value of the first condition that is true',
        AND: 'True when every condition is true',
        OR: 'True when one of the conditions is true',
        NOT: 'Reverses a condition',
        IFERROR: 'A replacement value when the first one is an error',
        CONCAT: 'Joins texts and ranges',
        LEN: 'Number of characters of a text',
        LEFT: 'First characters of a text',
        RIGHT: 'Last characters of a text',
        MID: 'Characters from the middle of a text',
        UPPER: 'Text in capitals',
        LOWER: 'Text in lower case',
        TRIM: 'Removes the extra spaces of a text',
        TEXT: 'A number as text, with a number format',
        VLOOKUP: 'Looks for a value in the first column of a table',
        XLOOKUP: 'Looks for a value in a range and returns the matching value of another',
        INDEX: 'Value at a row and column of a range',
        MATCH: 'Position of a value in a range',
        TODAY: 'Date of today',
        NOW: 'Date and time of now',
        DATE: 'A date from a year, a month and a day',
        YEAR: 'Year of a date',
        MONTH: 'Month of a date',
        DAY: 'Day of the month of a date',
        DAYS: 'Number of days between two dates'
    },
    contextMenu: 'Cell actions',
    cut: 'Cut',
    copy: 'Copy',
    paste: 'Paste',
    insertRowAbove: 'Insert row above',
    insertRowBelow: 'Insert row below',
    insertColumnLeft: 'Insert column before',
    insertColumnRight: 'Insert column after',
    deleteRows: '{count, plural, one {Delete row} other {Delete # rows}}',
    deleteColumns: '{count, plural, one {Delete column} other {Delete # columns}}',
    clear: 'Clear contents',
    widenColumn: 'Widen column',
    narrowColumn: 'Narrow column',
    autoFitColumn: 'Fit column to contents',
    summarizeInPivot: 'Summarize in a pivot table',
    pivotColumn: 'Column {name}',
    rangeSelected: '{start} to {end} selected, {count, plural, one {# cell} other {# cells}}',
    cellCommitted: '{ref} set to {value}',
    cellsCleared: '{count, plural, one {# cell cleared} other {# cells cleared}}',
    cellsCopied: '{count, plural, one {# cell copied} other {# cells copied}}',
    cellsCut: '{count, plural, one {# cell cut} other {# cells cut}}',
    cellsPasted: '{count, plural, one {# cell pasted} other {# cells pasted}}',
    cellsFilled: '{count, plural, one {# cell filled} other {# cells filled}}',
    undone: 'Undone',
    redone: 'Redone',
    rowsInserted: '{count, plural, one {# row inserted} other {# rows inserted}}',
    rowsDeleted: '{count, plural, one {# row deleted} other {# rows deleted}}',
    columnsInserted: '{count, plural, one {# column inserted} other {# columns inserted}}',
    columnsDeleted: '{count, plural, one {# column deleted} other {# columns deleted}}',
    columnResized: 'Column {column}: {width} pixels',
    panesFrozen: 'Rows and columns frozen',
    panesUnfrozen: 'Rows and columns unfrozen',
    cellReadonly: 'This cell is read-only',
    formatApplied: 'Format {format} applied',
    fileImported: '{name} imported',
    fileExported: '{name} exported',
    importFailed: 'The file {name} could not be read',
    pasteUnavailable: 'The clipboard can not be read from the menu: use the paste shortcut of the keyboard.',
    invalidReference: '{ref} is not a cell or a range',
    cellError: '{ref}: {message}'
};

function isBlankCell(value: unknown): boolean {
    return value === null || value === undefined || value === '';
}

function rangeRef(range: SpreadsheetRange): string {
    const start = cellRef(range.top, range.left);
    const end = cellRef(range.bottom, range.right);
    return start === end ? start : `${start}:${end}`;
}

/**
 * ISO text of a date serial number: the day, and the time with `withTime` when it is not midnight. `null` for a serial that is not a real day: out of
 * range, below 1 (the 0 January 1900 of Excel, or a time alone) or 60 (the 29 February 1900 that Excel keeps for compatibility).
 */
function isoOfSerial(serial: number, withTime: boolean): string | null {
    if (!Number.isFinite(serial) || serial < 1 || serial >= 2958466 || Math.floor(serial) === 60) return null;
    const parts = fromSerialDate(serial);
    const pad = (value: number, length = 2) => String(value).padStart(length, '0');
    const day = `${pad(parts.year, 4)}-${pad(parts.month)}-${pad(parts.day)}`;
    if (!withTime || (parts.hour === 0 && parts.minute === 0 && parts.second === 0)) return day;
    return `${day}T${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`;
}

/** `Intl` options of the number, currency and percent cells, as the sheet shows them; none for the other cells. */
function numberFormatOf(display: DisplayFormat): Intl.NumberFormatOptions | undefined {
    const own = (display.format ?? {}) as Intl.NumberFormatOptions;
    switch (display.type) {
        case 'number':
            return { maximumFractionDigits: 2, ...own };
        case 'currency':
            return { style: 'currency', currency: display.currency || 'USD', ...own };
        case 'percent':
            return { style: 'percent', maximumFractionDigits: 2, ...own };
        default:
            return undefined;
    }
}

const ICONS = {
    undo: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
    redo: 'm15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13',
    freeze: 'M5.5 3.5h13a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM3.5 9h17M9 3.5v17',
    import: 'M12 15V3m0 12-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
    export: 'M12 3v12m0-12-4 4m4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2'
};

const FORMAT_TYPES: SpreadsheetFormatType[] = ['auto', 'text', 'number', 'currency', 'percent', 'date', 'datetime', 'boolean'];

const ERROR_KEYS: Record<string, keyof SpreadsheetLabels['errors']> = {
    '#DIV/0!': 'div0',
    '#REF!': 'ref',
    '#NAME?': 'name',
    '#VALUE!': 'value',
    '#N/A': 'na',
    '#NUM!': 'num',
    '#CIRC!': 'circ',
    '#ERROR!': 'error'
};

/** Number of reference colors of the formula editor, and the colors used in unstyled mode. */
const REFERENCE_COLORS = 5;
const FALLBACK_REFERENCE_COLORS = ['#2563eb', '#db2777', '#7c3aed', '#c2410c', '#0f766e'];

const EMPTY_DATA: SpreadsheetData = [];

const OVERSCAN_ROWS = 6;
const OVERSCAN_COLS = 2;
const DEFAULT_COLUMN_WIDTH = 104;
const ROW_HEADER_WIDTH = 48;
const MIN_COLUMN_WIDTH = 24;
const HISTORY_LIMIT = 200;
const STATS_LIMIT = 1_000_000;

interface Address {
    row: number;
    col: number;
}

interface EditState {
    row: number;
    col: number;
    /** `enter`: started by typing, the arrows commit and move; `edit`: started with F2, a double click or the formula bar, the arrows move the caret. */
    mode: 'enter' | 'edit';
    source: 'cell' | 'bar';
    original: SpreadsheetCellInput;
}

/** A reference being inserted in a formula with the arrows or the mouse. */
interface PointState {
    start: number;
    end: number;
    anchor: Address;
    focus: Address;
}

interface HistoryEntry {
    cells?: { row: number; col: number; before: SpreadsheetCellInput; after: SpreadsheetCellInput }[];
    snapshot?: { before: SpreadsheetData; after: SpreadsheetData };
    formats?: { before: SpreadsheetFormats; after: SpreadsheetFormats };
    widths?: { before: Record<number, number>; after: Record<number, number> };
    frozen?: { before: [number, number]; after: [number, number] };
    /** Cached results of imported formulas, when the change moved or removed some. */
    imported?: { before: ImportedResults; after: ImportedResults };
    range: SpreadsheetRange;
    active: Address;
}

type ImportedResults = Map<string, { value: string | number | boolean | null; error?: string }>;

interface ClipState {
    id: string;
    range: SpreadsheetRange;
    raw: SpreadsheetCellInput[][];
    formats: (SpreadsheetCellFormat | undefined)[][];
    text: string;
    cut: boolean;
}

interface ColumnView {
    col: number;
    id: string;
    letter: string;
    caption?: string;
    width: number;
    frozen: boolean;
    lastFrozen: boolean;
    offset: number;
}

interface CellView {
    col: number;
    id: string;
    text: string;
    value: EngineValue;
    raw: SpreadsheetCellInput;
    width: number;
    frozen: boolean;
    lastFrozen: boolean;
    offset: number;
    align: 'start' | 'center' | 'end';
    numeric: boolean;
    bold: boolean;
    error: boolean;
    invalid: boolean;
    message?: string;
    readonly: boolean;
    template: boolean;
}

interface RowView {
    row: number;
    id: string;
    frozen: boolean;
    lastFrozen: boolean;
    top: number;
    cells: CellView[];
}

interface DecoratedCell extends CellView {
    selected: boolean;
    active: boolean;
    fill: boolean;
    editing: boolean;
    marks?: string;
    className: string;
}

interface DecoratedRow extends RowView {
    selected: boolean;
    headerClass: string;
    cells: DecoratedCell[];
}

interface Suggestion {
    name: string;
    signature: string;
    description: string;
}

/**
 * Spreadsheet is an accessible, keyboard-first spreadsheet with an Excel compatible formula engine: formulas with 45 functions and custom ones, a
 * formula bar with suggestions, virtualized rows and columns for large sheets, frozen panes, clipboard interoperability with Excel and Google Sheets,
 * fill, undo and redo, and import and export of .xlsx and .csv files. Its value is the data of the sheet, in template-driven forms, reactive forms
 * and Signal Forms.
 * @group Components
 */
@Component({
    selector: 'p-spreadsheet',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule, ContextMenuModule],
    template: `
        @if (showToolbar()) {
            <div [class]="cx('toolbar')" role="toolbar" [attr.aria-label]="texts().toolbar" [attr.aria-controls]="gridId" (keydown)="onToolbarKeydown($event)" [pBind]="ptm('toolbar')">
                @if (toolbarStartTemplate()) {
                    <ng-container *ngTemplateOutlet="toolbarStartTemplate()!" />
                }
                <button type="button" [class]="cx('toolbarButton')" [attr.aria-label]="texts().undo" [attr.title]="texts().undo" aria-keyshortcuts="Control+Z" [disabled]="!editable() || !canUndo()" (click)="undo()" [pBind]="ptm('toolbarButton')">
                    <svg
                        [class]="cx('toolbarIcon', { flip: true })"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.75"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                        focusable="false"
                        [pBind]="ptm('toolbarIcon')"
                    >
                        <path [attr.d]="icons.undo" />
                    </svg>
                </button>
                <button type="button" [class]="cx('toolbarButton')" [attr.aria-label]="texts().redo" [attr.title]="texts().redo" aria-keyshortcuts="Control+Y" [disabled]="!editable() || !canRedo()" (click)="redo()" [pBind]="ptm('toolbarButton')">
                    <svg
                        [class]="cx('toolbarIcon', { flip: true })"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.75"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                        focusable="false"
                        [pBind]="ptm('toolbarIcon')"
                    >
                        <path [attr.d]="icons.redo" />
                    </svg>
                </button>
                <span [class]="cx('toolbarSeparator')" aria-hidden="true" [pBind]="ptm('toolbarSeparator')"></span>
                <label [class]="cx('formatLabel')" [pBind]="ptm('formatLabel')">
                    <span>{{ texts().format }}</span>
                    <select [class]="cx('formatSelect')" [disabled]="!editable()" [value]="activeFormatType()" (change)="onFormatChange($event)" [pBind]="ptm('formatSelect')">
                        @for (type of formatTypes; track type) {
                            <option [value]="type" [selected]="type === activeFormatType()">{{ texts().formats[type] }}</option>
                        }
                    </select>
                </label>
                <span [class]="cx('toolbarSeparator')" aria-hidden="true" [pBind]="ptm('toolbarSeparator')"></span>
                <button type="button" [class]="cx('toolbarButton', { text: true })" [attr.aria-pressed]="isFrozen()" [disabled]="$disabled()" (click)="toggleFreeze()" [pBind]="ptm('toolbarButton')">
                    <svg [class]="cx('toolbarIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [pBind]="ptm('toolbarIcon')">
                        <path [attr.d]="icons.freeze" />
                    </svg>
                    <span>{{ texts().freeze }}</span>
                </button>
                <span [class]="cx('toolbarSpacer')"></span>
                @if (toolbarEndTemplate()) {
                    <ng-container *ngTemplateOutlet="toolbarEndTemplate()!" />
                }
                <button type="button" [class]="cx('toolbarButton', { text: true })" [attr.title]="texts().importDescription" [disabled]="!editable()" (click)="openImport()" [pBind]="ptm('toolbarButton')">
                    <svg [class]="cx('toolbarIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [pBind]="ptm('toolbarIcon')">
                        <path [attr.d]="icons.import" />
                    </svg>
                    <span>{{ texts().import }}</span>
                </button>
                <button type="button" [class]="cx('toolbarButton', { text: true })" [attr.title]="texts().exportDescription" [disabled]="$disabled()" (click)="exportXlsx()" [pBind]="ptm('toolbarButton')">
                    <svg [class]="cx('toolbarIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [pBind]="ptm('toolbarIcon')">
                        <path [attr.d]="icons.export" />
                    </svg>
                    <span>{{ texts().export }}</span>
                </button>
                <input #fileInput type="file" hidden tabindex="-1" aria-hidden="true" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" (change)="onFileChosen($event)" />
            </div>
        }
        @if (showFormulaBar()) {
            <div [class]="cx('formulaBar')" [pBind]="ptm('formulaBar')">
                <input
                    #nameBox
                    type="text"
                    [class]="cx('nameBox')"
                    [attr.aria-label]="texts().nameBox"
                    [value]="nameBoxText()"
                    [disabled]="$disabled()"
                    spellcheck="false"
                    autocomplete="off"
                    (keydown)="onNameBoxKeydown($event)"
                    (focus)="selectAllText($event)"
                    [pBind]="ptm('nameBox')"
                />
                <span [class]="cx('formulaLabel')" aria-hidden="true" [pBind]="ptm('formulaLabel')">fx</span>
                <input
                    #formulaInput
                    type="text"
                    [class]="cx('formulaInput')"
                    [attr.aria-label]="texts().formulaBar"
                    [attr.role]="editing()?.source === 'bar' ? 'combobox' : null"
                    [attr.aria-autocomplete]="editing()?.source === 'bar' ? 'list' : null"
                    [attr.aria-expanded]="editing()?.source === 'bar' ? suggestionsOpen() : null"
                    [attr.aria-controls]="editing()?.source === 'bar' && suggestionsOpen() ? listboxId : null"
                    [attr.aria-activedescendant]="editing()?.source === 'bar' && suggestionsOpen() ? optionId(suggestionIndex()) : null"
                    [attr.aria-describedby]="editing()?.source === 'bar' && signatureHint() ? hintId : null"
                    [value]="formulaBarText()"
                    [readOnly]="!activeEditable()"
                    [disabled]="$disabled()"
                    spellcheck="false"
                    autocomplete="off"
                    (focus)="onFormulaBarFocus()"
                    (input)="onEditorInput($event)"
                    (keydown)="onEditorKeydown($event)"
                    (click)="updateCaret($event)"
                    (keyup)="updateCaret($event)"
                    [pBind]="ptm('formulaInput')"
                />
            </div>
        }
        <div
            #viewport
            [class]="cx('grid')"
            [attr.id]="gridId"
            role="grid"
            [attr.tabindex]="$disabled() ? -1 : 0"
            [attr.aria-label]="ariaLabelledBy() ? null : ariaLabel() || texts().spreadsheet"
            [attr.aria-labelledby]="ariaLabelledBy()"
            [attr.aria-describedby]="helpId"
            [attr.aria-rowcount]="ariaRowCount()"
            [attr.aria-colcount]="ariaColCount()"
            aria-multiselectable="true"
            [attr.aria-readonly]="readonly() || null"
            [attr.aria-disabled]="$disabled() || null"
            [attr.aria-invalid]="$invalid() || null"
            [attr.aria-activedescendant]="editing() || $disabled() ? null : activeDescendant()"
            [style.max-height]="scrollHeight()"
            (scroll)="onScroll()"
            (keydown)="onGridKeydown($event)"
            (pointerdown)="onGridPointerDown($event)"
            (dblclick)="onGridDoubleClick($event)"
            (contextmenu)="onGridContextMenu($event)"
            (click)="onGridClick($event)"
            [pBind]="ptm('grid')"
        >
            <div [class]="cx('content')" role="presentation" [style.width.px]="contentWidth()" [style.height.px]="contentHeight()" [pBind]="ptm('content')">
                @if (showHeaders()) {
                    <div [class]="cx('headerRow')" role="row" aria-rowindex="1" [style.height.px]="headerHeight()" [pBind]="ptm('headerRow')">
                        <div [class]="cx('corner')" aria-hidden="true" [attr.title]="texts().selectAll" [style.width.px]="rowHeaderWidth" data-p-corner="true" [pBind]="ptm('corner')"></div>
                        @for (column of headerView().frozen; track column.col) {
                            <ng-container *ngTemplateOutlet="columnHeader; context: { $implicit: column }" />
                        }
                        <div [class]="cx('spacer')" [style.width.px]="headerView().spacer" aria-hidden="true"></div>
                        @for (column of headerView().columns; track column.col) {
                            <ng-container *ngTemplateOutlet="columnHeader; context: { $implicit: column }" />
                        }
                    </div>
                }
                @for (row of view().frozen; track row.row) {
                    <ng-container *ngTemplateOutlet="rowTemplate; context: { $implicit: row }" />
                }
                <div [class]="cx('spacer')" [style.height.px]="view().spacer" aria-hidden="true"></div>
                @for (row of view().rows; track row.row) {
                    <ng-container *ngTemplateOutlet="rowTemplate; context: { $implicit: row }" />
                }
            </div>
        </div>

        <ng-template #columnHeader let-column>
            <div
                [class]="headerCellClass(column)"
                role="columnheader"
                [attr.id]="column.id"
                [attr.aria-colindex]="column.col + colIndexOffset()"
                [attr.aria-selected]="isColumnSelected(column.col)"
                [style.width.px]="column.width"
                [style.inset-inline-start.px]="column.frozen ? column.offset : null"
                [attr.data-p-header-col]="column.col"
                [pBind]="ptm('columnHeader')"
            >
                <span [class]="cx('columnLetter')">{{ column.letter }}</span>
                @if (column.caption) {
                    <span [class]="cx('columnCaption')" [pBind]="ptm('columnCaption')">{{ column.caption }}</span>
                }
                <span [class]="cx('columnResizer')" aria-hidden="true" [attr.data-p-resize-col]="column.col" (pointerdown)="onResizeStart($event, column.col)" (dblclick)="autoFitColumn(column.col)" [pBind]="ptm('columnResizer')"></span>
            </div>
        </ng-template>

        <ng-template #rowTemplate let-row>
            <div [class]="cx('row')" role="row" [attr.aria-rowindex]="row.row + rowIndexOffset()" [style.height.px]="rowHeight()" [style.top.px]="row.frozen ? row.top : null" [attr.data-p-frozen]="row.frozen || null" [pBind]="ptm('row')">
                @if (showHeaders()) {
                    <div [class]="row.headerClass" role="rowheader" [attr.id]="row.id" aria-colindex="1" [attr.aria-selected]="row.selected" [style.width.px]="rowHeaderWidth" [attr.data-p-header-row]="row.row" [pBind]="ptm('rowHeader')">
                        {{ row.row + 1 }}
                    </div>
                }
                @for (cell of row.cells; track cell.col) {
                    @if (cell.col === firstScrollColumn()) {
                        <div [class]="cx('spacer')" [style.width.px]="headerView().spacer" aria-hidden="true"></div>
                    }
                    <div
                        [class]="cell.className"
                        role="gridcell"
                        [attr.id]="cell.id"
                        [attr.aria-colindex]="cell.col + colIndexOffset()"
                        [attr.aria-selected]="cell.selected"
                        [attr.aria-readonly]="cell.readonly || null"
                        [attr.aria-invalid]="cell.invalid || null"
                        [attr.aria-describedby]="cell.active ? descriptionId : null"
                        [attr.title]="cell.message || null"
                        [attr.data-p-active]="cell.active || null"
                        [attr.data-p-selected]="cell.selected || null"
                        [attr.data-p-invalid]="cell.invalid || null"
                        [style.width.px]="cell.width"
                        [style.inset-inline-start.px]="cell.frozen ? cell.offset : null"
                        [style.font-weight]="cell.bold ? 600 : null"
                        [pBind]="cellPt()"
                    >
                        @if (cell.active) {
                            <span class="p-hidden-accessible">{{ activeCellSpoken() }}</span>
                        }
                        @if (cell.template && cellTemplate()) {
                            <span [class]="cx('cellText')" [attr.aria-hidden]="cell.active || null">
                                <ng-container *ngTemplateOutlet="cellTemplate()!; context: templateContext(row.row, cell)" />
                            </span>
                        } @else if (!cell.editing) {
                            <span [class]="cx('cellText')" [attr.aria-hidden]="cell.active || null" [pBind]="cellTextPt()">{{ cell.text }}</span>
                        }
                        @if (cell.marks) {
                            <span [class]="cx('marks')" [attr.style]="cell.marks" aria-hidden="true"></span>
                        }
                        @if (cell.editing) {
                            <input
                                #cellEditor
                                type="text"
                                [class]="cx('cellEditor')"
                                role="combobox"
                                aria-autocomplete="list"
                                [attr.aria-label]="cellEditorLabel()"
                                [attr.aria-expanded]="suggestionsOpen()"
                                [attr.aria-controls]="suggestionsOpen() ? listboxId : null"
                                [attr.aria-activedescendant]="suggestionsOpen() ? optionId(suggestionIndex()) : null"
                                [attr.aria-describedby]="signatureHint() ? hintId : null"
                                [value]="editValue()"
                                spellcheck="false"
                                autocomplete="off"
                                (input)="onEditorInput($event)"
                                (keydown)="onEditorKeydown($event)"
                                (click)="updateCaret($event)"
                                (keyup)="updateCaret($event)"
                                (pointerdown)="$event.stopPropagation()"
                                [pBind]="ptm('cellEditor')"
                            />
                        }
                        @if (cell.fill) {
                            <span [class]="cx('fillHandle')" aria-hidden="true" data-p-fill="true" [pBind]="ptm('fillHandle')"></span>
                        }
                    </div>
                }
            </div>
        </ng-template>

        @if (suggestionsOpen()) {
            <ul [class]="cx('suggestions')" role="listbox" [attr.id]="listboxId" [attr.aria-label]="texts().functionList" [style.top.px]="popupPosition().top" [style.inset-inline-start.px]="popupPosition().start" [pBind]="ptm('suggestions')">
                @for (suggestion of suggestions(); track suggestion.name; let i = $index) {
                    <li
                        [class]="cx('suggestion', { active: i === suggestionIndex() })"
                        role="option"
                        [attr.id]="optionId(i)"
                        [attr.aria-selected]="i === suggestionIndex()"
                        (pointerdown)="$event.preventDefault(); acceptSuggestion(suggestion)"
                        [pBind]="ptm('suggestion')"
                    >
                        <span [class]="cx('suggestionSignature')">{{ suggestion.signature }}</span>
                        <span [class]="cx('suggestionDescription')">{{ suggestion.description }}</span>
                    </li>
                }
            </ul>
        } @else if (signatureHint()) {
            <div [class]="cx('signatureHint')" [attr.id]="hintId" role="tooltip" [style.top.px]="popupPosition().top" [style.inset-inline-start.px]="popupPosition().start" [pBind]="ptm('signatureHint')">
                <span>{{ signatureHint()!.name }}(</span>
                @for (param of signatureHint()!.params; track $index; let i = $index; let last = $last) {
                    <span [class]="cx('signatureParam', { active: i === signatureHint()!.active })">{{ param }}</span>
                    @if (!last) {
                        <span>{{ argumentSeparator() }} </span>
                    }
                }
                <span>)</span>
            </div>
        }

        @if (showStatusBar()) {
            <div [class]="cx('statusBar')" role="group" [attr.aria-label]="texts().statusBar" [pBind]="ptm('statusBar')">
                <span [class]="cx('mode')" [pBind]="ptm('mode')"><span [class]="cx('modeDot')" aria-hidden="true"></span>{{ modeText() }}</span>
                <span [class]="cx('statusSpacer')"></span>
                @if (stats(); as s) {
                    <span [class]="cx('stat')" [pBind]="ptm('stat')"
                        >{{ texts().sum }} <strong>{{ s.sum }}</strong></span
                    >
                    <span [class]="cx('stat')" [pBind]="ptm('stat')"
                        >{{ texts().average }} <strong>{{ s.average }}</strong></span
                    >
                    <span [class]="cx('stat')" [pBind]="ptm('stat')"
                        >{{ texts().count }} <strong>{{ s.count }}</strong></span
                    >
                }
            </div>
        }

        <span [attr.id]="helpId" hidden>{{ texts().keyboardHelp }}</span>
        <span [attr.id]="descriptionId" hidden>{{ activeDescription() }}</span>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
        <p-context-menu #contextMenu [model]="menuItems()" appendTo="body" [ariaLabel]="texts().contextMenu" (onHide)="onContextMenuHide()" [pt]="ptm('pcContextMenu')" [unstyled]="unstyled()" />
    `,
    providers: [SPREADSHEET_VALUE_ACCESSOR, SpreadsheetStyle, { provide: PARENT_INSTANCE, useExisting: Spreadsheet }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        '(focusout)': 'onFocusOut($event)'
    },
    hostDirectives: [Bind]
})
export class Spreadsheet extends BaseEditableHolder<SpreadsheetPassThrough> {
    componentName = 'Spreadsheet';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(SpreadsheetStyle);

    pcFluid: Fluid | null = inject(Fluid, { optional: true, host: true, skipSelf: true });

    private readonly dateAdapter = inject(DateAdapter);

    private readonly providedFunctions = inject(SPREADSHEET_FUNCTIONS, { optional: true }) ?? [];

    /******************** Inputs ********************/

    /**
     * Data of the sheet, two-way bindable for use outside forms. A new array is emitted at each change; unchanged rows are shared.
     * @group Props
     */
    readonly data = model<SpreadsheetData>(EMPTY_DATA);
    /**
     * Columns of the sheet, with their captions, widths, types, formats and validators. Without them, the columns are named A, B, C…
     * @group Props
     */
    readonly columns = input<SpreadsheetColumn[] | undefined>();
    /**
     * Smallest number of rows shown; the sheet grows with its data and when the active cell moves past the last row.
     * @defaultValue 100
     * @group Props
     */
    readonly rowCount = input<number, unknown>(100, { transform: numberAttribute });
    /**
     * Smallest number of columns shown.
     * @defaultValue 26
     * @group Props
     */
    readonly colCount = input<number, unknown>(26, { transform: numberAttribute });
    /**
     * Largest number of rows.
     * @defaultValue 1048576
     * @group Props
     */
    readonly maxRows = input<number, unknown>(SPREADSHEET_MAX_ROWS, { transform: numberAttribute });
    /**
     * Largest number of columns.
     * @defaultValue 16384
     * @group Props
     */
    readonly maxCols = input<number, unknown>(SPREADSHEET_MAX_COLUMNS, { transform: numberAttribute });
    /**
     * Formats of the cells by A1 reference, set by the format select of the toolbar. Two-way bindable.
     * @group Props
     */
    readonly formats = model<SpreadsheetFormats>({});
    /**
     * Number of rows that stay visible at the top when scrolling. Two-way bindable: the Freeze button of the toolbar changes it.
     * @defaultValue 0
     * @group Props
     */
    readonly frozenRows = model<number>(0);
    /**
     * Number of columns that stay visible at the start when scrolling. Two-way bindable.
     * @defaultValue 0
     * @group Props
     */
    readonly frozenColumns = model<number>(0);
    /**
     * Whether the lines between the cells are shown.
     * @defaultValue true
     * @group Props
     */
    readonly showGridlines = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the toolbar is shown.
     * @defaultValue true
     * @group Props
     */
    readonly showToolbar = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the formula bar is shown.
     * @defaultValue true
     * @group Props
     */
    readonly showFormulaBar = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the status bar is shown.
     * @defaultValue true
     * @group Props
     */
    readonly showStatusBar = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the context menu has a "Summarize in a pivot table" item, which emits `pivotRequest` with the range around the selection as records and
     * fields. The sheet does not show the pivot table itself: open a PivotGrid with them.
     * @defaultValue false
     * @group Props
     */
    readonly showPivotAction = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the column letters and the row numbers are shown.
     * @defaultValue true
     * @group Props
     */
    readonly showHeaders = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * When present, the cells can be selected and copied but not changed.
     * @defaultValue false
     * @group Props
     */
    readonly readonly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Size of the component: rows of 26px when small, 32px by default, 38px when large.
     * @group Props
     */
    readonly size = input<'small' | 'large' | undefined>();
    /**
     * Spans 100% width of the container when enabled.
     * @defaultValue undefined
     * @group Props
     */
    readonly fluid = input(undefined, { transform: booleanAttribute });
    /**
     * Largest height of the scrollable grid, a CSS length.
     * @defaultValue '24rem'
     * @group Props
     */
    readonly scrollHeight = input<string>('24rem');
    /**
     * Locale of the numbers, the dates and the separators of the formulas. Defaults to the locale of the configuration, then to the browser.
     * @group Props
     */
    readonly locale = input<string | undefined>();
    /**
     * Separator of the arguments of the formulas as they are typed and shown: `auto` uses `;` when the decimal separator of the locale is a comma.
     * Formulas are always stored with `,` and `.`.
     * @defaultValue 'auto'
     * @group Props
     */
    readonly formulaArgumentSeparator = input<'auto' | ',' | ';'>('auto');
    /**
     * Custom functions of the formulas, by name, added to the built-in ones and to `provideSpreadsheetFunctions`.
     * @group Props
     */
    readonly functions = input<Record<string, SpreadsheetFunction> | undefined>();
    /**
     * Texts of the component, merged with the `spreadsheet` section of the translation and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<SpreadsheetLabels> | undefined>();
    /**
     * Accessible name of the grid, used instead of the Spreadsheet label.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the grid.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Name of the file of the Export button, without extension.
     * @defaultValue 'spreadsheet'
     * @group Props
     */
    readonly fileName = input<string>('spreadsheet');

    /******************** Outputs ********************/

    /**
     * Callback to invoke when a cell changes, by editing, pasting, filling, clearing, or undoing; once per changed cell.
     * @param {SpreadsheetCellChangeEvent} event - Custom change event.
     * @group Emits
     */
    readonly cellChange = output<SpreadsheetCellChangeEvent>();
    /**
     * Callback to invoke when the selection changes.
     * @param {SpreadsheetSelectionChangeEvent} event - Custom selection event.
     * @group Emits
     */
    readonly selectionChange = output<SpreadsheetSelectionChangeEvent>();
    /**
     * Callback to invoke before a cell is edited; `event.preventDefault()` keeps the cell from being edited.
     * @param {SpreadsheetCellEditStartEvent} event - Custom edit event.
     * @group Emits
     */
    readonly cellEditStart = output<SpreadsheetCellEditStartEvent>();
    /**
     * Callback to invoke when the editing of a cell ends; `event.preventDefault()` rejects the value and keeps editing.
     * @param {SpreadsheetCellEditEndEvent} event - Custom edit event.
     * @group Emits
     */
    readonly cellEditEnd = output<SpreadsheetCellEditEndEvent>();
    /**
     * Callback to invoke when a cell is clicked.
     * @param {SpreadsheetCellClickEvent} event - Custom click event.
     * @group Emits
     */
    readonly cellClick = output<SpreadsheetCellClickEvent>();
    /**
     * Callback to invoke when "Summarize in a pivot table" is chosen in the context menu, shown with `showPivotAction`: the range, its reference and
     * its records and fields, to give to a PivotGrid.
     * @param {SpreadsheetPivotRequestEvent} event - Custom pivot event.
     * @group Emits
     */
    readonly pivotRequest = output<SpreadsheetPivotRequestEvent>();

    /******************** Templates ********************/

    /**
     * Content at the start of the toolbar.
     * @group Templates
     */
    readonly toolbarStartTemplate = contentChild<TemplateRef<void>>('toolbarStart', { descendants: false });
    /**
     * Content at the end of the toolbar, before the import and export buttons.
     * @group Templates
     */
    readonly toolbarEndTemplate = contentChild<TemplateRef<void>>('toolbarEnd', { descendants: false });
    /**
     * Read-only rendering of the cells of the columns with `template: true`.
     * @param {SpreadsheetCellTemplateContext} context - cell context.
     * @group Templates
     */
    readonly cellTemplate = contentChild<TemplateRef<SpreadsheetCellTemplateContext>>('cell', { descendants: false });

    readonly viewportRef = viewChild<ElementRef<HTMLDivElement>>('viewport');

    readonly cellEditorRef = viewChild<ElementRef<HTMLInputElement>>('cellEditor');

    readonly formulaInputRef = viewChild<ElementRef<HTMLInputElement>>('formulaInput');

    readonly nameBoxRef = viewChild<ElementRef<HTMLInputElement>>('nameBox');

    readonly fileInputRef = viewChild<ElementRef<HTMLInputElement>>('fileInput');

    readonly contextMenu = viewChild<ContextMenu>('contextMenu');

    /******************** State ********************/

    readonly icons = ICONS;

    readonly formatTypes = FORMAT_TYPES;

    readonly rowHeaderWidth = ROW_HEADER_WIDTH;

    readonly uid = uuid('pn_id_');

    readonly gridId = `${this.uid}_grid`;

    readonly helpId = `${this.uid}_help`;

    readonly descriptionId = `${this.uid}_desc`;

    readonly listboxId = `${this.uid}_functions`;

    readonly hintId = `${this.uid}_hint`;

    /** Texts of the component: the labels input, then the `spreadsheet` section of the translation, then English. */
    readonly texts = injectLabels<SpreadsheetLabels>('spreadsheet', SPREADSHEET_DEFAULT_LABELS, this.labels);

    private readonly formatLocale = injectFormatLocale(() => this.locale());

    private readonly messageLocale = injectLocale(() => this.locale());

    private engine: SpreadsheetEngine;

    /** Incremented at each change of the engine, so that the views read it again. */
    readonly version = signal(0);

    /** The active cell. */
    readonly active = signal<Address>({ row: 0, col: 0 });

    /** The selected range; it contains the active cell. */
    readonly range = signal<SpreadsheetRange>({ top: 0, left: 0, bottom: 0, right: 0 });

    /** The corner of the range opposite to the active cell, moved by Shift with the arrows. */
    private focusCell: Address = { row: 0, col: 0 };

    readonly editing = signal<EditState | null>(null);

    readonly editValue = signal('');

    readonly caret = signal(0);

    private point: PointState | null = null;

    readonly suggestionIndex = signal(0);

    private suggestionsDismissed = signal(false);

    readonly scrollTop = signal(0);

    readonly scrollLeft = signal(0);

    readonly viewportHeight = signal(0);

    readonly viewportWidth = signal(0);

    readonly widths = signal<Record<number, number>>({});

    readonly fillPreview = signal<SpreadsheetRange | null>(null);

    readonly clip = signal<ClipState | null>(null);

    readonly announcement = signal('');

    readonly popupPosition = signal({ top: 0, start: 0 });

    readonly menuItems = signal<MenuItem[]>([]);

    private past: HistoryEntry[] = [];

    private future: HistoryEntry[] = [];

    readonly historyVersion = signal(0);

    private announceTimer: any;

    private resizeObserver: ResizeObserver | undefined;

    private drag: { kind: 'cells' | 'rows' | 'cols' | 'fill'; pointerId: number; lastX: number; lastY: number; frame: number } | null = null;

    private removeDocumentListeners: (() => void) | undefined;

    private menuReturnFocus = false;

    private lastEmitted: SpreadsheetData | null = null;

    /** Cached results of formulas read from a file, by reference, kept for the export of the formulas the engine does not support. */
    private importedResults: ImportedResults = new Map();

    private destroyed = false;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        this.engine = new SpreadsheetEngine({
            functions: this.mergedFunctions(),
            dateToParts: (date) => this.dateAdapter.toParts(this.dateAdapter.deserialize(date) ?? date),
            now: () => this.dateAdapter.toParts(this.dateAdapter.now())
        });

        // the data input, when it is not the data the component emitted
        effect(() => {
            const data = this.data();
            untracked(() => {
                // the default value does not replace a value written by a form
                if (data !== EMPTY_DATA && data !== this.engine.data && data !== this.lastEmitted) this.loadData(data, true);
            });
        });

        effect(() => {
            this.functions();
            untracked(() => {
                this.engine.setFunctions(this.mergedFunctions());
                this.version.update((v) => v + 1);
            });
        });

        // the editor follows the active cell, the suggestions follow the caret
        afterEveryRender({
            read: () => this.updatePopupPosition()
        });
    }

    onAfterViewInit() {
        if (!isPlatformBrowser(this.platformId)) return;
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        this.measure();
        if (typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(() => this.measure());
            this.resizeObserver.observe(viewport);
        }
        const doc = this.document;
        const onCopy = (event: ClipboardEvent) => this.onCopy(event, false);
        const onCut = (event: ClipboardEvent) => this.onCopy(event, true);
        const onPaste = (event: ClipboardEvent) => this.onPaste(event);
        doc.addEventListener('copy', onCopy);
        doc.addEventListener('cut', onCut);
        doc.addEventListener('paste', onPaste);
        this.removeDocumentListeners = () => {
            doc.removeEventListener('copy', onCopy);
            doc.removeEventListener('cut', onCut);
            doc.removeEventListener('paste', onPaste);
        };
    }

    onDestroy() {
        this.destroyed = true;
        this.resizeObserver?.disconnect();
        this.removeDocumentListeners?.();
        this.stopDrag();
        this.stopResize?.();
        clearTimeout(this.announceTimer);
    }

    /******************** Derived state ********************/

    readonly editable = computed(() => !this.$disabled() && !this.readonly());

    readonly rowHeight = computed(() => (this.size() === 'small' ? 26 : this.size() === 'large' ? 38 : 32));

    readonly hasCaptions = computed(() => !!this.columns()?.some((column) => column.header));

    readonly headerHeight = computed(() => (this.showHeaders() ? (this.hasCaptions() ? this.rowHeight() + 14 : Math.max(24, this.rowHeight() - 4)) : 0));

    readonly rowIndexOffset = computed(() => (this.showHeaders() ? 2 : 1));

    readonly colIndexOffset = computed(() => (this.showHeaders() ? 2 : 1));

    readonly syntax = computed(() => formulaSyntax(this.formatLocale(), this.formulaArgumentSeparator()));

    readonly argumentSeparator = computed(() => this.syntax().argumentSeparator);

    readonly formatter = computed(() => {
        const texts = this.texts();
        return new SpreadsheetFormatter(this.formatLocale(), this.dateAdapter, { true: texts.true, false: texts.false });
    });

    /** Number of rows shown. */
    readonly rowTotal = computed(() => {
        this.version();
        return Math.min(this.maxRows(), Math.max(this.rowCount(), this.engine.rowCount, this.active().row + 1, this.range().bottom + 1));
    });

    /** Number of columns shown. */
    readonly colTotal = computed(() => {
        this.version();
        return Math.min(this.maxCols(), Math.max(this.colCount(), this.columns()?.length ?? 0, this.engine.columnCount, this.active().col + 1, this.range().right + 1));
    });

    readonly ariaRowCount = computed(() => this.rowTotal() + (this.showHeaders() ? 1 : 0));

    readonly ariaColCount = computed(() => this.colTotal() + (this.showHeaders() ? 1 : 0));

    /** Offsets of the columns: `offsets[c]` is the start of column c from the first column, `offsets[colTotal]` the total width. */
    readonly columnOffsets = computed(() => {
        const total = this.colTotal();
        const widths = this.widths();
        const columns = this.columns() ?? [];
        const offsets = new Float64Array(total + 1);
        for (let c = 0; c < total; c++) offsets[c + 1] = offsets[c] + (widths[c] ?? columns[c]?.width ?? DEFAULT_COLUMN_WIDTH);
        return offsets;
    });

    readonly rowHeaderSpace = computed(() => (this.showHeaders() ? ROW_HEADER_WIDTH : 0));

    readonly contentWidth = computed(() => this.rowHeaderSpace() + this.columnOffsets()[this.colTotal()]);

    readonly contentHeight = computed(() => this.headerHeight() + this.rowTotal() * this.rowHeight());

    readonly frozenRowCount = computed(() => Math.max(0, Math.min(Math.floor(this.frozenRows() || 0), this.rowTotal())));

    readonly frozenColCount = computed(() => Math.max(0, Math.min(Math.floor(this.frozenColumns() || 0), this.colTotal())));

    readonly isFrozen = computed(() => this.frozenRowCount() > 0 || this.frozenColCount() > 0);

    /** The rows and columns to render: the visible ones plus a few around, the frozen ones apart. */
    readonly window = computed(() => {
        const rowH = this.rowHeight();
        const offsets = this.columnOffsets();
        const rows = this.rowTotal();
        const cols = this.colTotal();
        const frozenR = this.frozenRowCount();
        const frozenC = this.frozenColCount();
        const height = this.viewportHeight() || 600;
        const width = this.viewportWidth() || 1400;
        const top = this.scrollTop();
        const left = this.scrollLeft();
        const frozenHeight = frozenR * rowH;
        const frozenWidth = offsets[frozenC];
        const firstRow = Math.max(frozenR, Math.floor((top + frozenHeight) / rowH) - OVERSCAN_ROWS);
        const lastRow = Math.min(rows - 1, Math.ceil((top + height - this.headerHeight()) / rowH) + OVERSCAN_ROWS);
        const firstCol = Math.max(frozenC, this.columnAt(left + frozenWidth) - OVERSCAN_COLS);
        const lastCol = Math.min(cols - 1, this.columnAt(left + width - this.rowHeaderSpace()) + OVERSCAN_COLS);
        return { firstRow, lastRow, firstCol, lastCol, frozenR, frozenC };
    });

    readonly firstScrollColumn = computed(() => this.window().firstCol);

    readonly headerView = computed(() => {
        const { firstCol, lastCol, frozenC } = this.window();
        const offsets = this.columnOffsets();
        const columns = this.columns() ?? [];
        const make = (col: number): ColumnView => ({
            col,
            id: `${this.uid}_ch${col}`,
            letter: columnLetters(col),
            caption: columns[col]?.header,
            width: offsets[col + 1] - offsets[col],
            frozen: col < frozenC,
            lastFrozen: col === frozenC - 1,
            offset: this.rowHeaderSpace() + offsets[col]
        });
        const frozen: ColumnView[] = [];
        for (let col = 0; col < frozenC; col++) frozen.push(make(col));
        const visible: ColumnView[] = [];
        for (let col = firstCol; col <= lastCol; col++) visible.push(make(col));
        return { frozen, columns: visible, spacer: Math.max(0, offsets[firstCol] - offsets[frozenC]) };
    });

    /** Texts and states of the rendered cells, without the selection: recomputed when the data, the formats or the window change. */
    readonly baseView = computed(() => {
        this.version();
        const { firstRow, lastRow, firstCol, lastCol, frozenR, frozenC } = this.window();
        const offsets = this.columnOffsets();
        const rowH = this.rowHeight();
        const headerH = this.headerHeight();
        const cols: number[] = [];
        for (let col = 0; col < frozenC; col++) cols.push(col);
        for (let col = firstCol; col <= lastCol; col++) cols.push(col);
        const build = (row: number): RowView => ({
            row,
            id: `${this.uid}_rh${row}`,
            frozen: row < frozenR,
            lastFrozen: row === frozenR - 1,
            top: headerH + row * rowH,
            cells: cols.map((col) => this.cellView(row, col, offsets, frozenC))
        });
        const frozen: RowView[] = [];
        for (let row = 0; row < frozenR; row++) frozen.push(build(row));
        const rows: RowView[] = [];
        for (let row = firstRow; row <= lastRow; row++) rows.push(build(row));
        return { frozen, rows, spacer: Math.max(0, (firstRow - frozenR) * rowH) };
    });

    /** The rendered rows with the selection, the active cell, the editor and the reference marks. */
    readonly view = computed(() => {
        const base = this.baseView();
        const range = this.range();
        const active = this.active();
        const editing = this.editing();
        const fill = this.fillPreview();
        const refs = this.referenceBoxes();
        const clip = this.clip();
        const unstyled = this.$unstyled();
        const showFill = !editing && this.editable();
        const decorate = (row: RowView): DecoratedRow => {
            const rowSelected = row.row >= range.top && row.row <= range.bottom;
            return {
                ...row,
                selected: rowSelected,
                headerClass: unstyled ? '' : `p-spreadsheet-row-header${rowSelected ? ' p-spreadsheet-header-selected' : ''}${row.lastFrozen ? ' p-spreadsheet-frozen-row-end' : ''}${row.frozen ? ' p-spreadsheet-frozen' : ''}`,
                cells: row.cells.map((cell) => {
                    const selected = rowSelected && cell.col >= range.left && cell.col <= range.right;
                    const isActive = row.row === active.row && cell.col === active.col;
                    const marks = this.marksOf(row.row, cell.col, refs, clip?.range, fill);
                    const decorated = cell as DecoratedCell;
                    return {
                        ...decorated,
                        selected,
                        active: isActive,
                        editing: !!editing && editing.source === 'cell' && isActive,
                        fill: showFill && row.row === range.bottom && cell.col === range.right,
                        marks,
                        className: unstyled ? '' : this.cellClass(cell, row, selected && !(isActive && range.top === range.bottom && range.left === range.right), isActive)
                    };
                })
            };
        };
        return { frozen: base.frozen.map(decorate), rows: base.rows.map(decorate), spacer: base.spacer };
    });

    readonly cellPt = computed(() => this.ptm('cell'));

    readonly cellTextPt = computed(() => this.ptm('cellText'));

    readonly activeCellId = computed(() => `${this.uid}_r${this.active().row}c${this.active().col}`);

    /** The active cell for `aria-activedescendant`, only while it is rendered: a scrolled out cell has no element to point to. */
    readonly activeDescendant = computed(() => {
        const { row, col } = this.active();
        const view = this.view();
        const line = view.frozen.find((r) => r.row === row) ?? view.rows.find((r) => r.row === row);
        return line?.cells.some((cell) => cell.col === col) ? this.activeCellId() : null;
    });

    readonly nameBoxText = computed(() => {
        const range = this.range();
        return range.top === range.bottom && range.left === range.right ? cellRef(this.active().row, this.active().col) : `${cellRef(range.top, range.left)}:${cellRef(range.bottom, range.right)}`;
    });

    readonly activeEditable = computed(() => this.editable() && !this.isReadonlyCell(this.active().row, this.active().col));

    readonly formulaBarText = computed(() => {
        if (this.editing()) return this.editValue();
        this.version();
        const { row, col } = this.active();
        return this.editTextOf(row, col);
    });

    readonly mode = computed<SpreadsheetMode>(() => (this.editing() ? (this.editValue().startsWith('=') ? 'formula' : 'edit') : 'ready'));

    readonly modeText = computed(() => this.texts()[this.mode() === 'ready' ? 'ready' : this.mode() === 'edit' ? 'edit' : 'formula']);

    readonly canUndo = computed(() => (this.historyVersion(), this.past.length > 0));

    readonly canRedo = computed(() => (this.historyVersion(), this.future.length > 0));

    readonly activeFormatType = computed<SpreadsheetFormatType>(() => {
        const { row, col } = this.active();
        return this.formats()[cellRef(row, col)]?.type ?? 'auto';
    });

    readonly dataP = computed(() =>
        this.cn({
            invalid: this.$invalid(),
            disabled: this.$disabled(),
            readonly: this.readonly(),
            fluid: this.hasFluid,
            editing: !!this.editing(),
            [this.size() as string]: !!this.size()
        })
    );

    get hasFluid() {
        return this.fluid() ?? !!this.pcFluid;
    }

    /** Sum, average and count of the numbers of a selection of several cells. */
    readonly stats = computed(() => {
        this.version();
        const range = this.range();
        if (range.top === range.bottom && range.left === range.right) return null;
        const bottom = Math.min(range.bottom, this.engine.rowCount - 1);
        const right = Math.min(range.right, this.engine.columnCount - 1);
        let sum = 0;
        let count = 0;
        let visited = 0;
        for (let row = range.top; row <= bottom && visited < STATS_LIMIT; row++) {
            for (let col = range.left; col <= right; col++, visited++) {
                const value = this.engine.getValue(row, col);
                if (typeof value === 'number') {
                    sum += value;
                    count++;
                }
            }
        }
        if (!count) return null;
        const display = this.displayOf(this.active().row, this.active().col, this.engine.getValue(this.active().row, this.active().col));
        const statDisplay: DisplayFormat = display.type === 'currency' || display.type === 'percent' ? display : { type: 'number' };
        const formatter = this.formatter();
        return {
            sum: formatter.format(Number(sum.toPrecision(15)), statDisplay),
            average: formatter.format(sum / count, statDisplay),
            count: formatter.format(count, { type: 'general' })
        };
    });

    /** What screen readers read for the active cell: reference, caption and value. */
    readonly activeCellSpoken = computed(() => {
        this.version();
        const { row, col } = this.active();
        const value = this.engine.getValue(row, col);
        const display = this.displayOf(row, col, value);
        const texts = this.texts();
        const spoken = value === null ? texts.empty : this.formatter().format(value, display, true);
        const caption = this.columns()?.[col]?.header;
        const params = { ref: cellRef(row, col), header: caption, value: spoken };
        return formatMessage(caption ? texts.cellName : texts.cellNameNoHeader, params, this.messageLocale());
    });

    /** Description of the active cell: its formula, its error, its validation message, read-only. */
    readonly activeDescription = computed(() => {
        this.version();
        const { row, col } = this.active();
        const texts = this.texts();
        const parts: string[] = [];
        const raw = this.engine.getCell(row, col);
        if (typeof raw === 'string' && raw.startsWith('=')) parts.push(formatMessage(texts.formulaDescription, { formula: this.editTextOf(row, col) }, this.messageLocale()));
        const value = this.engine.getValue(row, col);
        if (value instanceof SpreadsheetError) parts.push(this.errorText(value));
        const message = this.validationMessage(row, col, value, raw);
        if (message) parts.push(message);
        if (this.isReadonlyCell(row, col)) parts.push(texts.readonlyCell);
        return parts.join('. ');
    });

    readonly cellEditorLabel = computed(() => formatMessage(this.texts().cellEditor, { ref: cellRef(this.active().row, this.active().col) }, this.messageLocale()));

    /** Ranges referenced by the formula being edited, with their colors. */
    readonly referenceBoxes = computed(() => {
        const editing = this.editing();
        const text = this.editValue();
        if (!editing || !text.startsWith('=')) return [];
        const boxes: { range: SpreadsheetRange; color: number }[] = [];
        const seen = new Map<string, number>();
        for (const token of tokenizeFormula(text.slice(1), this.syntax())) {
            if (!isRefToken(token)) continue;
            const ref = parseRefToken(token);
            if (!ref) continue;
            const key = token.text.replace(/\$/g, '').toUpperCase();
            if (seen.has(key)) continue;
            seen.set(key, boxes.length);
            const range = refRange(ref);
            boxes.push({ range: { ...range, bottom: Math.min(range.bottom, this.rowTotal() - 1), right: Math.min(range.right, this.colTotal() - 1) }, color: boxes.length % REFERENCE_COLORS });
        }
        return boxes;
    });

    /** The function name typed before the caret, when the suggestions apply. */
    private readonly typedFunction = computed(() => {
        const editing = this.editing();
        const text = this.editValue();
        if (!editing || !text.startsWith('=')) return null;
        const before = text.slice(0, this.caret());
        if ((before.match(/"/g)?.length ?? 0) % 2) return null;
        const match = /(?:^=|[-+*/^&=<>(,;:\s])([A-Za-z][A-Za-z0-9.]*)$/.exec(before);
        return match ? match[1].toUpperCase() : null;
    });

    readonly suggestions = computed<Suggestion[]>(() => {
        const prefix = this.typedFunction();
        if (!prefix || this.suggestionsDismissed()) return [];
        this.version();
        const descriptions = this.texts().functions;
        const separator = this.argumentSeparator();
        return this.engine
            .getFunctions()
            .filter((fn) => fn.name.startsWith(prefix))
            .slice(0, 8)
            .map((fn) => ({ name: fn.name, signature: functionSignature(fn.name, fn.params, separator), description: fn.description ?? descriptions[fn.name] ?? '' }));
    });

    readonly suggestionsOpen = computed(() => this.suggestions().length > 0);

    /** The function call around the caret and the index of its argument at the caret. */
    readonly signatureHint = computed(() => {
        const editing = this.editing();
        const text = this.editValue();
        if (!editing || !text.startsWith('=')) return null;
        const tokens = tokenizeFormula(text.slice(1, this.caret()), this.syntax());
        const stack: { name: string; args: number }[] = [];
        let pendingFunction: string | null = null;
        for (const token of tokens) {
            if (token.type === 'function') pendingFunction = token.text.toUpperCase();
            else if (token.type === 'open') {
                stack.push({ name: pendingFunction ?? '', args: 0 });
                pendingFunction = null;
            } else if (token.type === 'close') stack.pop();
            else if (token.type === 'separator' && stack.length) stack[stack.length - 1].args++;
            else if (token.type !== 'whitespace') pendingFunction = null;
        }
        for (let i = stack.length - 1; i >= 0; i--) {
            const call = stack[i];
            if (!call.name) continue;
            this.version();
            const info = this.engine.getFunctions().find((fn) => fn.name === call.name);
            if (!info) return null;
            const params = info.params;
            const repeat = params.indexOf('…');
            let active = call.args;
            if (repeat > 0 && active >= repeat) active = repeat - 1;
            return { name: info.name, params, active: Math.min(active, params.length - 1) };
        }
        return null;
    });

    /******************** Public methods ********************/

    /**
     * The raw value of a cell: what was typed or given, such as `=SUM(A1:A3)`.
     * @param ref - A reference such as `B2`, or the zero-based row with `col`.
     * @group Method
     */
    getCell(ref: string): SpreadsheetCellInput;
    getCell(row: number, col: number): SpreadsheetCellInput;
    getCell(refOrRow: string | number, col?: number): SpreadsheetCellInput {
        const address = this.addressOf(refOrRow, col);
        return this.engine.getCell(address.row, address.col);
    }

    /**
     * The computed value of a cell. Dates are serial numbers, errors are `SpreadsheetError` values.
     * @param ref - A reference such as `B2`, or the zero-based row with `col`.
     * @group Method
     */
    getValue(ref: string): SpreadsheetValue;
    getValue(row: number, col: number): SpreadsheetValue;
    getValue(refOrRow: string | number, col?: number): SpreadsheetValue {
        const address = this.addressOf(refOrRow, col);
        return this.engine.getValue(address.row, address.col);
    }

    /**
     * Changes a cell, as typing would, with undo.
     * @param ref - A reference such as `B2`, or the zero-based row with `col`.
     * @group Method
     */
    setCell(ref: string, value: SpreadsheetCellInput): void;
    setCell(row: number, col: number, value: SpreadsheetCellInput): void;
    setCell(refOrRow: string | number, colOrValue: number | SpreadsheetCellInput, value?: SpreadsheetCellInput): void {
        const address = typeof refOrRow === 'string' ? this.addressOf(refOrRow) : { row: refOrRow, col: colOrValue as number };
        const raw = typeof refOrRow === 'string' ? (colOrValue as SpreadsheetCellInput) : (value ?? null);
        this.applyCells([{ ...address, value: raw }]);
    }

    /**
     * Writes a block of cells from a top-left cell, as one change that one undo reverts, such as the result of `toCells()` of a PivotGrid. `formats`
     * gives the formats of the cells, in the same shape (`null` or `undefined` keeps a format as it is). The sheet grows to hold the block, up to
     * `maxRows` and `maxCols`; cells beyond are dropped.
     * @param ref - The top-left cell, such as `G1`, or its zero-based address.
     * @param values - Rows of raw values.
     * @param formats - Rows of formats, matching `values`.
     * @group Method
     */
    setCells(ref: string | { row: number; col: number }, values: readonly (readonly SpreadsheetCellInput[])[], formats?: readonly (readonly (SpreadsheetCellFormat | null | undefined)[])[]): void {
        const origin = typeof ref === 'string' ? this.addressOf(ref) : ref;
        const changes: { row: number; col: number; value: SpreadsheetCellInput }[] = [];
        const formatChanges: Record<string, SpreadsheetCellFormat | undefined> = {};
        values.forEach((line, r) =>
            line.forEach((value, c) => {
                const row = origin.row + r;
                const col = origin.col + c;
                if (row < 0 || col < 0 || row >= this.maxRows() || col >= this.maxCols()) return;
                changes.push({ row, col, value: value ?? null });
                const format = formats?.[r]?.[c];
                if (format) formatChanges[cellRef(row, col)] = format;
            })
        );
        this.applyCells(changes, formatChanges);
    }

    /**
     * Selects a range, such as `B2:D5`, a cell, or a range object, and scrolls it into view.
     * @group Method
     */
    select(range: string | SpreadsheetRange): void {
        const parsed = typeof range === 'string' ? parseRangeRef(range) : normalizeRange(range);
        if (!parsed) return;
        this.setSelection({ row: parsed.top, col: parsed.left }, { row: parsed.bottom, col: parsed.right });
        this.scrollIntoView(parsed.top, parsed.left);
    }

    /**
     * Undoes the last change.
     * @group Method
     */
    undo(): void {
        const entry = this.past.pop();
        if (!entry) return;
        this.applyHistory(entry, 'before');
        this.future.push(entry);
        this.historyVersion.update((v) => v + 1);
        this.announce(this.texts().undone);
    }

    /**
     * Redoes the last undone change.
     * @group Method
     */
    redo(): void {
        const entry = this.future.pop();
        if (!entry) return;
        this.applyHistory(entry, 'after');
        this.past.push(entry);
        this.historyVersion.update((v) => v + 1);
        this.announce(this.texts().redone);
    }

    /**
     * Clears the contents of a range, the selection by default.
     * @group Method
     */
    clear(range?: string | SpreadsheetRange): void {
        const target = range === undefined ? this.range() : typeof range === 'string' ? parseRangeRef(range) : normalizeRange(range);
        if (!target) return;
        const changes: { row: number; col: number; value: SpreadsheetCellInput }[] = [];
        const bottom = Math.min(target.bottom, this.engine.rowCount - 1);
        const right = Math.min(target.right, this.engine.columnCount - 1);
        for (let row = target.top; row <= bottom; row++) {
            for (let col = target.left; col <= right; col++) {
                if (this.engine.getCell(row, col) !== null && !this.isReadonlyCell(row, col)) changes.push({ row, col, value: null });
            }
        }
        if (!changes.length) return;
        this.applyCells(changes);
        this.announce(formatMessage(this.texts().cellsCleared, { count: changes.length }, this.messageLocale()));
    }

    /**
     * Inserts empty rows before `at`, rewriting the references of the formulas.
     * @group Method
     */
    insertRows(at: number, count = 1): void {
        this.structural(() => this.engine.insertRows(at, count), 'row', at, count);
        this.announce(formatMessage(this.texts().rowsInserted, { count }, this.messageLocale()));
    }

    /**
     * Deletes rows from `at`. References to the deleted cells become `#REF!`.
     * @group Method
     */
    deleteRows(at: number, count = 1): void {
        this.structural(() => this.engine.deleteRows(at, count), 'row', at, -count);
        this.announce(formatMessage(this.texts().rowsDeleted, { count }, this.messageLocale()));
    }

    /**
     * Inserts empty columns before `at`, rewriting the references of the formulas.
     * @group Method
     */
    insertColumns(at: number, count = 1): void {
        this.structural(() => this.engine.insertColumns(at, count), 'col', at, count);
        this.announce(formatMessage(this.texts().columnsInserted, { count }, this.messageLocale()));
    }

    /**
     * Deletes columns from `at`. References to the deleted cells become `#REF!`.
     * @group Method
     */
    deleteColumns(at: number, count = 1): void {
        this.structural(() => this.engine.deleteColumns(at, count), 'col', at, -count);
        this.announce(formatMessage(this.texts().columnsDeleted, { count }, this.messageLocale()));
    }

    /**
     * Saves the sheet as an Excel workbook, with its formulas, number formats, column widths and frozen panes. Does nothing outside the browser.
     * @param fileName - Name of the file; `.xlsx` is added when missing. Defaults to the `fileName` input.
     * @group Method
     */
    async exportXlsx(fileName?: string): Promise<void> {
        const name = /\.xlsx$/i.test(fileName ?? '') ? fileName! : `${fileName || this.fileName()}.xlsx`;
        await downloadXlsx({ sheets: [this.toXlsxSheet()] }, name, { dateAdapter: this.dateAdapter as any });
        this.announce(formatMessage(this.texts().fileExported, { name }, this.messageLocale()));
    }

    /**
     * The sheet as an `XlsxSheet` of `@exhaustive-ui/core/xlsx`, to add to a workbook of several sheets.
     * @group Method
     */
    toXlsxSheet(): XlsxSheet {
        const data = this.engine.data;
        const width = this.engine.columnCount;
        const rows: (XlsxCell | null)[][] = [];
        for (let row = 0; row < data.length; row++) {
            const cells: (XlsxCell | null)[] = [];
            for (let col = 0; col < width; col++) cells.push(this.toXlsxCell(row, col));
            rows.push(cells);
        }
        const offsets = this.columnOffsets();
        return {
            name: this.ariaLabel() || undefined,
            columns: Array.from({ length: Math.max(width, 1) }, (_, col) => ({ width: pixelsToChars((offsets[col + 1] ?? offsets[col] + DEFAULT_COLUMN_WIDTH) - (offsets[col] ?? 0)) })),
            rows: rows as XlsxSheet['rows'],
            frozenRows: this.frozenRowCount(),
            frozenColumns: this.frozenColCount(),
            rightToLeft: this.isRtl()
        };
    }

    /**
     * Replaces the sheet with the first sheet of an Excel workbook: values, formulas, number formats, bold cells, column widths and frozen panes.
     * Formulas with functions the engine does not know are kept and show `#NAME?`; their cached results are exported back as they were. Undo brings
     * the previous sheet back.
     * @param file - The .xlsx file.
     * @group Method
     */
    async importXlsx(file: Blob | ArrayBuffer): Promise<void> {
        const name = file instanceof File ? file.name : 'workbook.xlsx';
        let workbook;
        try {
            workbook = await readXlsx(file, { shiftFormula: (formula, rows, cols) => shiftFormula(`=${formula}`, rows, cols).slice(1) });
        } catch (error) {
            this.announce(formatMessage(this.texts().importFailed, { name }, this.messageLocale()));
            throw error;
        }
        const sheet = workbook.sheets[0];
        if (!sheet) return;
        const data: SpreadsheetData = [];
        const formats: SpreadsheetFormats = {};
        const imported: ImportedResults = new Map();
        sheet.rows.forEach((cells, row) => {
            data[row] = cells.map((cell, col) => {
                if (!cell) return null;
                const ref = cellRef(row, col);
                const format = cell.numFmt ? formatFromCode(cell.numFmt) : undefined;
                if (format || cell.bold) formats[ref] = { ...format, ...(cell.bold ? { bold: true } : {}) };
                if (cell.formula) {
                    imported.set(ref, { value: cell.value, error: cell.error });
                    return `=${cell.formula}`;
                }
                // an error without a formula is an error value, held as a formula of the error literal
                if (cell.error) return SpreadsheetError.of(cell.error) ? `=${SpreadsheetError.of(cell.error)!.code}` : quoteText(cell.error);
                if (cell.isDate && typeof cell.value === 'number') return this.serialToDate(cell.value);
                // a text that starts with = stays a text
                return typeof cell.value === 'string' ? quoteText(cell.value) : cell.value;
            });
        });
        const widths: Record<number, number> = {};
        for (const [col, chars] of Object.entries(sheet.columnWidths)) widths[Number(col)] = Math.max(MIN_COLUMN_WIDTH, charsToPixels(Number(chars)));
        this.replaceAll(data, formats, widths, [sheet.frozenRows, sheet.frozenColumns], imported);
        this.announce(formatMessage(this.texts().fileImported, { name }, this.messageLocale()));
    }

    /**
     * Saves the sheet as a CSV file of the displayed values. Does nothing outside the browser.
     * @param fileName - Name of the file; `.csv` is added when missing. Defaults to the `fileName` input.
     * @param separator - Separator of the fields: `;` where the decimal separator is a comma, `,` otherwise, by default.
     * @group Method
     */
    exportCsv(fileName?: string, separator?: string): void {
        const name = /\.csv$/i.test(fileName ?? '') ? fileName! : `${fileName || this.fileName()}.csv`;
        const text = this.toCsv(separator);
        this.download(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }), name);
        this.announce(formatMessage(this.texts().fileExported, { name }, this.messageLocale()));
    }

    /**
     * The sheet as CSV text of the displayed values.
     * @param separator - Separator of the fields: `;` where the decimal separator is a comma, `,` otherwise, by default.
     * @group Method
     */
    toCsv(separator?: string): string {
        const sep = separator ?? (numberSymbols(this.formatLocale()).decimal === ',' ? ';' : ',');
        const rows: string[][] = [];
        for (let row = 0; row < this.engine.rowCount; row++) {
            const line: string[] = [];
            for (let col = 0; col < this.engine.columnCount; col++) line.push(this.displayText(row, col));
            rows.push(line);
        }
        return toCsv(rows, sep);
    }

    /**
     * Replaces the sheet with CSV data: numbers, dates, percentages and formulas are read with the locale. Undo brings the previous sheet back.
     * @param source - The CSV text or file.
     * @param separator - Separator of the fields, guessed when undefined.
     * @group Method
     */
    async importCsv(source: string | Blob, separator?: string): Promise<void> {
        const text = typeof source === 'string' ? source : await source.text();
        const formats: SpreadsheetFormats = {};
        const data = parseCsv(text, separator).map((line, row) =>
            line.map((field, col) => {
                const { value, format } = this.parseTyped(field, row, col);
                if (format) formats[cellRef(row, col)] = { type: format };
                return value;
            })
        );
        this.replaceAll(data, formats, this.widths(), [this.frozenRowCount(), this.frozenColCount()]);
        if (typeof source !== 'string') this.announce(formatMessage(this.texts().fileImported, { name: source instanceof File ? source.name : 'data.csv' }, this.messageLocale()));
    }

    /**
     * Moves the focus to the grid.
     * @group Method
     */
    focus(): void {
        this.viewportRef()?.nativeElement.focus({ preventScroll: true });
    }

    /******************** Forms ********************/

    writeControlValue(value: any, setModelValue: (value: any) => void): void {
        const data = Array.isArray(value) ? (value as SpreadsheetData) : [];
        if (value !== this.engine.data) this.loadData(data, true);
        setModelValue(data);
    }

    /******************** Cells ********************/

    private mergedFunctions(): Record<string, SpreadsheetFunction> {
        return Object.assign({}, ...this.providedFunctions, this.functions() ?? {});
    }

    private loadData(data: SpreadsheetData, resetHistory: boolean): void {
        if (this.clip()?.cut) this.clip.set(null);
        this.engine.load(Array.isArray(data) ? data : []);
        this.lastEmitted = this.engine.data;
        if (resetHistory) {
            this.past = [];
            this.future = [];
            this.historyVersion.update((v) => v + 1);
            this.importedResults = new Map();
        }
        this.version.update((v) => v + 1);
    }

    private addressOf(refOrRow: string | number, col?: number): Address {
        if (typeof refOrRow === 'number') return { row: refOrRow, col: col ?? 0 };
        const address = parseCellRef(refOrRow);
        if (!address) throw new Error(`Invalid cell reference: ${refOrRow}`);
        return address;
    }

    private columnAt(x: number): number {
        const offsets = this.columnOffsets();
        let low = 0;
        let high = offsets.length - 2;
        while (low < high) {
            const mid = (low + high + 1) >> 1;
            if (offsets[mid] <= x) low = mid;
            else high = mid - 1;
        }
        return Math.max(0, low);
    }

    /** The type of a cell: its own format, then its column. */
    private cellType(row: number, col: number): string | undefined {
        const own = this.formats()[cellRef(row, col)]?.type;
        return own && own !== 'auto' ? own : this.columns()?.[col]?.type;
    }

    isReadonlyCell(row: number, col: number): boolean {
        const column = this.columns()?.[col];
        return !!column?.readonly || (!!column?.template && !!this.cellTemplate());
    }

    /** How a cell is displayed: its own format, then its column, then its value. */
    private displayOf(row: number, col: number, value: EngineValue): DisplayFormat {
        const own = this.formats()[cellRef(row, col)];
        const column = this.columns()?.[col];
        const type = own?.type && own.type !== 'auto' ? own.type : column?.type;
        if (type && type !== 'text') return { type, currency: own?.currency ?? column?.currency, format: own?.format ?? column?.format };
        if (type === 'text') return { type: 'text' };
        const raw = this.engine.getCell(row, col);
        if (raw instanceof Date && typeof value === 'number') return { type: value % 1 ? 'datetime' : 'date', format: own?.format };
        const resultType = this.engine.getResultType(row, col);
        if (resultType && typeof value === 'number') return { type: resultType, format: own?.format };
        return { type: 'general', format: own?.format };
    }

    private displayText(row: number, col: number): string {
        const value = this.engine.getValue(row, col);
        return this.formatter().format(value, this.displayOf(row, col, value));
    }

    private editTextOf(row: number, col: number): string {
        const raw = this.engine.getCell(row, col);
        const value = this.engine.getValue(row, col);
        return this.formatter().editText(raw, value, this.displayOf(row, col, value).type, this.syntax());
    }

    private validationMessage(row: number, col: number, value: EngineValue, raw: SpreadsheetCellInput): string | undefined {
        const column = this.columns()?.[col];
        if (!column || value === null || value instanceof SpreadsheetError) return undefined;
        const texts = this.texts();
        const type = this.formats()[cellRef(row, col)]?.type;
        const expected = type && type !== 'auto' ? type : column.type;
        if (expected && expected !== 'text') {
            const ok = expected === 'boolean' ? typeof value === 'boolean' : typeof value === 'number';
            if (!ok) return formatMessage(texts.typeMismatch, { type: texts.formats[expected] }, this.messageLocale());
        }
        if (column.validator) {
            let result: boolean | string;
            try {
                result = column.validator(value, raw, row);
            } catch {
                result = false;
            }
            if (result === false) return texts.invalid;
            if (typeof result === 'string' && result) return result;
        }
        return undefined;
    }

    private cellView(row: number, col: number, offsets: Float64Array, frozenC: number): CellView {
        const raw = this.engine.getCell(row, col);
        const value = this.engine.getValue(row, col);
        const display = this.displayOf(row, col, value);
        const column = this.columns()?.[col];
        const own = this.formats()[cellRef(row, col)];
        const numeric = typeof value === 'number' || value instanceof SpreadsheetError;
        const message = this.validationMessage(row, col, value, raw) ?? (value instanceof SpreadsheetError ? this.errorText(value) : undefined);
        return {
            col,
            id: `${this.uid}_r${row}c${col}`,
            text: this.formatter().format(value, display),
            value,
            raw,
            width: offsets[col + 1] - offsets[col],
            frozen: col < frozenC,
            lastFrozen: col === frozenC - 1,
            offset: this.rowHeaderSpace() + offsets[col],
            align: own?.align ?? column?.align ?? (typeof value === 'boolean' ? 'center' : numeric && display.type !== 'text' ? 'end' : 'start'),
            numeric,
            bold: !!own?.bold,
            error: value instanceof SpreadsheetError,
            invalid: !!message && !(value instanceof SpreadsheetError),
            message,
            readonly: this.isReadonlyCell(row, col),
            template: !!column?.template
        };
    }

    private cellClass(cell: CellView, row: RowView, selected: boolean, active: boolean): string {
        let className = 'p-spreadsheet-cell';
        if (cell.align !== 'start') className += ` p-spreadsheet-cell-${cell.align}`;
        if (selected) className += ' p-spreadsheet-cell-selected';
        if (active) className += ' p-spreadsheet-cell-active';
        if (cell.error) className += ' p-spreadsheet-cell-error';
        if (cell.invalid) className += ' p-spreadsheet-cell-invalid';
        if (cell.readonly) className += ' p-spreadsheet-cell-readonly';
        if (cell.frozen) className += ' p-spreadsheet-frozen';
        if (cell.lastFrozen) className += ' p-spreadsheet-frozen-column-end';
        if (row.lastFrozen) className += ' p-spreadsheet-frozen-row-end';
        return className;
    }

    headerCellClass(column: ColumnView): string {
        if (this.$unstyled()) return '';
        const range = this.range();
        let className = 'p-spreadsheet-column-header';
        if (column.col >= range.left && column.col <= range.right) className += ' p-spreadsheet-header-selected';
        if (column.frozen) className += ' p-spreadsheet-frozen';
        if (column.lastFrozen) className += ' p-spreadsheet-frozen-column-end';
        return className;
    }

    isColumnSelected(col: number): boolean {
        const range = this.range();
        return col >= range.left && col <= range.right;
    }

    /** Inline style of the marks of a cell: reference outlines while editing a formula, the copied range, the fill preview. */
    private marksOf(row: number, col: number, refs: { range: SpreadsheetRange; color: number }[], clip: SpreadsheetRange | undefined, fill: SpreadsheetRange | null): string | undefined {
        const edges = (range: SpreadsheetRange, color: string, style: string, background?: string) => {
            if (row < range.top || row > range.bottom || col < range.left || col > range.right) return undefined;
            const width = (edge: boolean) => (edge ? '2px' : '0');
            return (
                `border-style:${style};border-color:${color};` +
                `border-block-start-width:${width(row === range.top)};border-block-end-width:${width(row === range.bottom)};` +
                `border-inline-start-width:${width(col === range.left)};border-inline-end-width:${width(col === range.right)};` +
                (background ? `background:${background};` : '')
            );
        };
        for (let i = refs.length - 1; i >= 0; i--) {
            const color = `var(--p-spreadsheet-ref-${refs[i].color + 1}, ${FALLBACK_REFERENCE_COLORS[refs[i].color]})`;
            const style = edges(refs[i].range, color, 'solid', `color-mix(in srgb, ${color} 10%, transparent)`);
            if (style) return style;
        }
        if (fill) {
            const style = edges(fill, 'var(--p-spreadsheet-fill-color, currentColor)', 'dashed');
            if (style) return style;
        }
        if (clip) return edges(clip, 'var(--p-spreadsheet-clip-color, currentColor)', 'dashed');
        return undefined;
    }

    errorText(error: SpreadsheetError): string {
        const key = ERROR_KEYS[error.code];
        return key ? this.texts().errors[key] : error.code;
    }

    templateContext(row: number, cell: CellView): SpreadsheetCellTemplateContext {
        return { $implicit: cell.value, raw: cell.raw, row, col: cell.col, ref: cellRef(row, cell.col) };
    }

    /** Reads a typed text with the locale, the translated booleans included. In a cell of the text type, anything typed is a text, as in Excel. */
    private parseTyped(text: string, row?: number, col?: number): { value: SpreadsheetCellInput; format?: SpreadsheetFormatType } {
        if (row !== undefined && col !== undefined && this.cellType(row, col) === 'text' && text !== '' && !text.startsWith("'")) return { value: quoteText(text) };
        const texts = this.texts();
        const trimmed = text.trim().toLocaleUpperCase(this.formatLocale());
        if (trimmed && trimmed === texts.true.toLocaleUpperCase(this.formatLocale())) return { value: true };
        if (trimmed && trimmed === texts.false.toLocaleUpperCase(this.formatLocale())) return { value: false };
        const parsed = parseSpreadsheetInput(text, this.formatLocale(), this.syntax());
        if (parsed.date) {
            const value = this.dateAdapter.fromParts({ ...parsed.date, hour: parsed.date.hour ?? 0, minute: parsed.date.minute ?? 0, second: parsed.date.second ?? 0 });
            return { value: new Date(this.dateAdapter.toTimestamp(value)), format: parsed.format };
        }
        return { value: parsed.value, format: parsed.format };
    }

    private serialToDate(serial: number): Date {
        const parts = fromSerialDate(serial);
        return new Date(this.dateAdapter.toTimestamp(this.dateAdapter.fromParts(parts)));
    }

    private toXlsxCell(row: number, col: number): XlsxCell | null {
        const raw = this.engine.getCell(row, col);
        if (raw === null || raw === '') return null;
        const value = this.engine.getValue(row, col);
        const display = this.displayOf(row, col, value);
        const own = this.formats()[cellRef(row, col)];
        const numFmt = numFmtOf(display, this.formatLocale());
        const bold = own?.bold || undefined;
        if (typeof raw === 'string' && raw.startsWith('=')) {
            const imported = this.importedResults.get(cellRef(row, col));
            if (this.engine.hasSyntaxError(row, col)) {
                // a formula of the file that the engine can not read, such as Sheet2!A1, goes back with its cached result
                if (imported) return { value: imported.value, formula: raw.slice(1), error: imported.error, numFmt, bold };
                return { value: raw, type: 'string', bold };
            }
            // an error value, such as an imported #N/A, is written as an error cell
            if (value instanceof SpreadsheetError && raw.slice(1).trim().toUpperCase() === value.code) return { value: null, error: value.code, numFmt, bold };
            if (imported && value === SpreadsheetError.NAME) return { value: imported.value, formula: raw.slice(1), error: imported.error, numFmt, bold };
            if (value instanceof SpreadsheetError) return { value: null, formula: raw.slice(1), error: value.code, numFmt, bold };
            return { value, formula: raw.slice(1), numFmt, bold };
        }
        if (raw instanceof Date) return { value: raw, type: display.type === 'datetime' ? 'datetime' : 'date', numFmt, bold };
        if (typeof raw === 'number') return { value: raw, type: 'number', numFmt, bold };
        if (typeof raw === 'boolean') return { value: raw, type: 'boolean', bold };
        return { value: typeof raw === 'string' ? unquoteText(raw) : raw, type: 'string', bold };
    }

    /******************** Changes and history ********************/

    /** Changes cells with one undo step, and emits the value and the changes. */
    private applyCells(changes: { row: number; col: number; value: SpreadsheetCellInput }[], formatChanges?: Record<string, SpreadsheetCellFormat | undefined>): void {
        const cells = changes
            .filter((change) => change.row >= 0 && change.col >= 0 && change.row < this.maxRows() && change.col < this.maxCols())
            .map((change) => ({ row: change.row, col: change.col, before: this.engine.getCell(change.row, change.col), after: change.value }))
            .filter((change) => !sameRaw(change.before, change.after));
        let formats: HistoryEntry['formats'];
        if (formatChanges && Object.keys(formatChanges).length) {
            const before = this.formats();
            const after = { ...before };
            for (const [ref, format] of Object.entries(formatChanges)) {
                if (format && Object.keys(format).length) after[ref] = format;
                else delete after[ref];
            }
            formats = { before, after };
        }
        if (!cells.length && !formats) return;
        let imported: HistoryEntry['imported'];
        if (cells.some((change) => this.importedResults.has(cellRef(change.row, change.col)))) {
            const after = new Map(this.importedResults);
            for (const change of cells) after.delete(cellRef(change.row, change.col));
            imported = { before: this.importedResults, after };
        }
        this.push({ cells, formats, imported, range: this.range(), active: this.active() });
        if (imported) this.importedResults = imported.after;
        if (cells.length) this.engine.setCells(cells.map((change) => ({ row: change.row, col: change.col, value: change.after })));
        if (formats) this.formats.set(formats.after);
        this.afterChange(cells);
    }

    private push(entry: HistoryEntry): void {
        this.past.push(entry);
        if (this.past.length > HISTORY_LIMIT) this.past.shift();
        this.future = [];
        this.historyVersion.update((v) => v + 1);
        if (this.clip()?.cut) this.clip.set(null);
    }

    private afterChange(cells: { row: number; col: number; before: SpreadsheetCellInput; after: SpreadsheetCellInput }[]): void {
        this.version.update((v) => v + 1);
        this.emitValue();
        for (const change of cells) this.cellChange.emit({ ref: cellRef(change.row, change.col), row: change.row, col: change.col, oldValue: change.before, newValue: change.after });
    }

    private emitValue(): void {
        const data = this.engine.data;
        this.lastEmitted = data;
        this.data.set(data);
        this.writeModelValue(data);
        this.onModelChange(data);
    }

    private applyHistory(entry: HistoryEntry, side: 'before' | 'after'): void {
        const changed: { row: number; col: number; before: SpreadsheetCellInput; after: SpreadsheetCellInput }[] = [];
        if (entry.snapshot) {
            this.engine.load(entry.snapshot[side]);
        } else if (entry.cells?.length) {
            this.engine.setCells(entry.cells.map((cell) => ({ row: cell.row, col: cell.col, value: cell[side] })));
            for (const cell of entry.cells) changed.push({ row: cell.row, col: cell.col, before: side === 'before' ? cell.after : cell.before, after: cell[side] });
        }
        if (entry.formats) this.formats.set(entry.formats[side]);
        if (entry.widths) this.widths.set(entry.widths[side]);
        if (entry.imported) this.importedResults = entry.imported[side];
        if (entry.frozen) {
            this.frozenRows.set(entry.frozen[side][0]);
            this.frozenColumns.set(entry.frozen[side][1]);
        }
        this.active.set(entry.active);
        this.range.set(entry.range);
        this.focusCell = { row: entry.range.bottom, col: entry.range.right };
        this.afterChange(changed);
        this.scrollIntoView(entry.active.row, entry.active.col);
    }

    /** A change of rows or columns: the data is saved before and after, and the formats and widths follow the cells. */
    private structural(change: () => void, axis: 'row' | 'col', at: number, delta: number): void {
        if (!this.editable() || !delta) return;
        this.commitEdit(null);
        const before = this.engine.data;
        const formatsBefore = this.formats();
        const widthsBefore = this.widths();
        change();
        const formatsAfter = shiftFormats(formatsBefore, axis, at, delta);
        const widthsAfter = axis === 'col' ? shiftWidths(widthsBefore, at, delta) : widthsBefore;
        const importedAfter: ImportedResults = new Map(Object.entries(shiftFormats(Object.fromEntries(this.importedResults), axis, at, delta)));
        this.push({
            snapshot: { before, after: this.engine.data },
            formats: { before: formatsBefore, after: formatsAfter },
            widths: { before: widthsBefore, after: widthsAfter },
            imported: { before: this.importedResults, after: importedAfter },
            range: this.range(),
            active: this.active()
        });
        this.formats.set(formatsAfter);
        this.widths.set(widthsAfter);
        this.importedResults = importedAfter;
        this.afterChange([]);
    }

    private replaceAll(data: SpreadsheetData, formats: SpreadsheetFormats, widths: Record<number, number>, frozen: [number, number], imported: ImportedResults = new Map()): void {
        this.commitEdit(null);
        const before = this.engine.data;
        const entry: HistoryEntry = {
            snapshot: { before, after: data },
            formats: { before: this.formats(), after: formats },
            widths: { before: this.widths(), after: widths },
            frozen: { before: [this.frozenRowCount(), this.frozenColCount()], after: frozen },
            imported: { before: this.importedResults, after: imported },
            range: this.range(),
            active: this.active()
        };
        this.engine.load(data);
        entry.snapshot!.after = this.engine.data;
        this.push(entry);
        this.importedResults = imported;
        this.formats.set(formats);
        this.widths.set(widths);
        this.frozenRows.set(frozen[0]);
        this.frozenColumns.set(frozen[1]);
        this.setSelection({ row: 0, col: 0 });
        this.afterChange([]);
    }

    /******************** Selection ********************/

    private setSelection(anchor: Address, focus: Address = anchor, emit = true): void {
        const clamp = (address: Address): Address => ({ row: Math.max(0, Math.min(address.row, this.maxRows() - 1)), col: Math.max(0, Math.min(address.col, this.maxCols() - 1)) });
        const a = clamp(anchor);
        const f = clamp(focus);
        const previous = this.range();
        const range = normalizeRange({ top: a.row, left: a.col, bottom: f.row, right: f.col });
        this.active.set(a);
        this.focusCell = f;
        this.range.set(range);
        if (!emit) return;
        if (previous.top !== range.top || previous.left !== range.left || previous.bottom !== range.bottom || previous.right !== range.right || this.active() !== a) {
            this.selectionChange.emit({ range, active: a, ref: this.nameBoxText() });
            if (range.top !== range.bottom || range.left !== range.right) {
                const count = (range.bottom - range.top + 1) * (range.right - range.left + 1);
                this.announce(formatMessage(this.texts().rangeSelected, { start: cellRef(range.top, range.left), end: cellRef(range.bottom, range.right), count }, this.messageLocale()), true);
            }
        }
    }

    /** Moves the active cell inside the selection, as Enter and Tab do in Excel: wrapping to the next row or column. */
    private moveInSelection(dRow: number, dCol: number): void {
        const range = this.range();
        const { row, col } = this.active();
        if (range.top === range.bottom && range.left === range.right) {
            this.moveTo({ row: row + dRow, col: col + dCol });
            return;
        }
        let r = row;
        let c = col;
        if (dCol) {
            c += dCol;
            if (c > range.right) {
                c = range.left;
                r = r + 1 > range.bottom ? range.top : r + 1;
            } else if (c < range.left) {
                c = range.right;
                r = r - 1 < range.top ? range.bottom : r - 1;
            }
        } else {
            r += dRow;
            if (r > range.bottom) {
                r = range.top;
                c = c + 1 > range.right ? range.left : c + 1;
            } else if (r < range.top) {
                r = range.bottom;
                c = c - 1 < range.left ? range.right : c - 1;
            }
        }
        this.active.set({ row: r, col: c });
        this.scrollIntoView(r, c);
        this.selectionChange.emit({ range, active: { row: r, col: c }, ref: this.nameBoxText() });
    }

    private moveTo(address: Address, extend = false): void {
        const target = { row: Math.max(0, Math.min(address.row, this.maxRows() - 1)), col: Math.max(0, Math.min(address.col, this.maxCols() - 1)) };
        if (extend) this.setSelection(this.active(), target);
        else this.setSelection(target);
        this.scrollIntoView(target.row, target.col);
    }

    /** The cell reached by Ctrl with an arrow: the edge of the block of data, as in Excel. */
    private jump(from: Address, dRow: number, dCol: number): Address {
        const filled = (row: number, col: number) => this.engine.getCell(row, col) !== null;
        const maxRow = Math.max(this.rowTotal() - 1, 0);
        const maxCol = Math.max(this.colTotal() - 1, 0);
        const inside = (row: number, col: number) => row >= 0 && col >= 0 && row <= maxRow && col <= maxCol;
        let { row, col } = from;
        const next = () => ({ row: row + dRow, col: col + dCol });
        if (!inside(next().row, next().col)) return from;
        if (filled(row, col) && filled(next().row, next().col)) {
            while (inside(next().row, next().col) && filled(next().row, next().col)) ({ row, col } = next());
            return { row, col };
        }
        ({ row, col } = next());
        const limitRow = dRow > 0 ? Math.max(this.engine.rowCount - 1, row) : 0;
        const limitCol = dCol > 0 ? Math.max(this.engine.columnCount - 1, col) : 0;
        while (!filled(row, col)) {
            const n = next();
            if (!inside(n.row, n.col) || (dRow > 0 && n.row > limitRow) || (dCol > 0 && n.col > limitCol)) {
                return { row: dRow > 0 ? maxRow : dRow < 0 ? 0 : row, col: dCol > 0 ? maxCol : dCol < 0 ? 0 : col };
            }
            ({ row, col } = n);
        }
        return { row, col };
    }

    /******************** Scrolling ********************/

    onScroll(): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        this.scrollTop.set(viewport.scrollTop);
        this.scrollLeft.set(Math.abs(viewport.scrollLeft));
    }

    private measure(): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        this.viewportHeight.set(viewport.clientHeight);
        this.viewportWidth.set(viewport.clientWidth);
    }

    /** Scrolls the viewport so that a cell is visible below the frozen rows and after the frozen columns. */
    scrollIntoView(row: number, col: number): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        const rowH = this.rowHeight();
        const frozenHeight = this.frozenRowCount() * rowH;
        const offsets = this.columnOffsets();
        const frozenWidth = offsets[this.frozenColCount()];
        const height = viewport.clientHeight - this.headerHeight();
        const width = viewport.clientWidth - this.rowHeaderSpace();
        let top = viewport.scrollTop;
        let left = Math.abs(viewport.scrollLeft);
        if (row >= this.frozenRowCount()) {
            const cellTop = row * rowH;
            if (cellTop < top + frozenHeight) top = cellTop - frozenHeight;
            else if (cellTop + rowH > top + height) top = cellTop + rowH - height;
        }
        if (col >= this.frozenColCount() && col < offsets.length - 1) {
            const cellLeft = offsets[col];
            const cellRight = offsets[col + 1];
            if (cellLeft < left + frozenWidth) left = cellLeft - frozenWidth;
            else if (cellRight > left + width) left = Math.min(cellLeft - frozenWidth, cellRight - width);
        }
        top = Math.max(0, top);
        left = Math.max(0, left);
        if (top !== viewport.scrollTop) viewport.scrollTop = top;
        if (left !== Math.abs(viewport.scrollLeft)) viewport.scrollLeft = this.isRtl() ? -left : left;
        this.scrollTop.set(viewport.scrollTop);
        this.scrollLeft.set(Math.abs(viewport.scrollLeft));
    }

    /** The cell under a point of the screen, clamped to the sheet: frozen rows and columns first, then the scrolled ones. */
    private cellAtPoint(clientX: number, clientY: number): Address {
        const viewport = this.viewportRef()!.nativeElement;
        const rect = viewport.getBoundingClientRect();
        const rtl = this.isRtl();
        // measured from the inline start of the padding box: clientLeft covers the border and a scrollbar on the left, as browsers put it in right to left
        const start = rect.left + viewport.clientLeft;
        const x = (rtl ? start + viewport.clientWidth - clientX : clientX - start) - this.rowHeaderSpace();
        const y = clientY - rect.top - this.headerHeight();
        const rowH = this.rowHeight();
        const frozenHeight = this.frozenRowCount() * rowH;
        const offsets = this.columnOffsets();
        const frozenWidth = offsets[this.frozenColCount()];
        const row = y < frozenHeight ? Math.floor(Math.max(0, y) / rowH) : Math.floor((y + viewport.scrollTop) / rowH);
        const col = x < frozenWidth ? this.columnAt(Math.max(0, x)) : this.columnAt(x + Math.abs(viewport.scrollLeft));
        return { row: Math.max(0, Math.min(row, this.rowTotal() - 1)), col: Math.max(0, Math.min(col, this.colTotal() - 1)) };
    }

    private isRtl(): boolean {
        if (!isPlatformBrowser(this.platformId)) return false;
        const view = this.document.defaultView;
        return !!view && view.getComputedStyle(this.el.nativeElement).direction === 'rtl';
    }

    /******************** Keyboard ********************/

    onGridKeydown(event: KeyboardEvent): void {
        if (event.target !== this.viewportRef()?.nativeElement || this.$disabled()) return;
        if (this.editing()?.source === 'cell') {
            this.onEarlyEditorKey(event);
            return;
        }
        const key = logicalArrowKey(event.key, this.el.nativeElement);
        const mod = event.ctrlKey || event.metaKey;
        const { row, col } = this.active();
        const arrows: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
        const handled = () => {
            event.preventDefault();
            event.stopPropagation();
        };
        if (arrows[key]) {
            const [dRow, dCol] = arrows[key];
            const from = event.shiftKey ? this.focusCell : this.active();
            const target = mod ? this.jump(from, dRow, dCol) : { row: from.row + dRow, col: from.col + dCol };
            if (event.shiftKey) this.extendTo(target);
            else this.moveTo(target);
            return handled();
        }
        switch (key) {
            case 'Home':
                if (mod) this.moveTo({ row: 0, col: 0 }, event.shiftKey);
                else this.moveTo({ row: event.shiftKey ? this.focusCell.row : row, col: 0 }, event.shiftKey);
                return handled();
            case 'End':
                if (mod) this.moveTo({ row: Math.max(0, this.engine.rowCount - 1), col: Math.max(0, this.engine.columnCount - 1) }, event.shiftKey);
                else this.moveTo({ row: event.shiftKey ? this.focusCell.row : row, col: Math.max(0, (this.engine.data[row]?.length ?? 1) - 1) }, event.shiftKey);
                return handled();
            case 'PageDown':
            case 'PageUp': {
                const page = Math.max(1, Math.floor((this.viewportHeight() - this.headerHeight()) / this.rowHeight()) - 1);
                const delta = key === 'PageDown' ? page : -page;
                if (event.altKey) this.moveTo({ row, col: col + Math.sign(delta) * Math.max(1, Math.floor(this.viewportWidth() / DEFAULT_COLUMN_WIDTH) - 1) }, event.shiftKey);
                else this.moveTo({ row: (event.shiftKey ? this.focusCell.row : row) + delta, col: event.shiftKey ? this.focusCell.col : col }, event.shiftKey);
                return handled();
            }
            case 'Enter':
                this.moveInSelection(event.shiftKey ? -1 : 1, 0);
                return handled();
            case 'Tab': {
                // Tab leaves the grid at its edges, so the keyboard is never trapped
                const range = this.range();
                const single = range.top === range.bottom && range.left === range.right;
                if (single && ((!event.shiftKey && col >= this.colTotal() - 1) || (event.shiftKey && col === 0))) return;
                this.moveInSelection(0, event.shiftKey ? -1 : 1);
                return handled();
            }
            case 'F2':
                this.startEdit({ mode: 'edit' });
                return handled();
            case 'F6':
                this.focusRegion(event.shiftKey ? -1 : 1);
                return handled();
            case 'Escape':
                if (this.clip()) {
                    this.clip.set(null);
                    return handled();
                }
                return;
            case 'Delete':
            case 'Backspace':
                if (this.editable()) this.clear();
                return handled();
            case 'ContextMenu':
                this.openMenuFromKeyboard();
                return handled();
            case 'F10':
                if (event.shiftKey) {
                    this.openMenuFromKeyboard();
                    return handled();
                }
                return;
            case ' ':
                if (mod && event.shiftKey) {
                    this.selectAll();
                    return handled();
                }
                if (mod) {
                    this.setSelection({ row: 0, col }, { row: this.rowTotal() - 1, col }, true);
                    this.active.set({ row, col });
                    return handled();
                }
                if (event.shiftKey) {
                    this.setSelection({ row, col: 0 }, { row, col: this.colTotal() - 1 }, true);
                    this.active.set({ row, col });
                    return handled();
                }
                break;
        }
        if (mod && !event.altKey) {
            switch (event.key.toLowerCase()) {
                case 'a':
                    this.selectAll();
                    return handled();
                case 'z':
                    if (this.editable()) event.shiftKey ? this.redo() : this.undo();
                    return handled();
                case 'y':
                    if (this.editable()) this.redo();
                    return handled();
                case 'd':
                    if (this.editable()) this.fillDirection('down');
                    return handled();
                case 'r':
                    if (this.editable()) this.fillDirection('right');
                    return handled();
            }
            return;
        }
        if (event.key.length === 1 && !event.altKey && !mod) {
            this.startEdit({ mode: 'enter', initial: event.key });
            handled();
        }
    }

    /** Keys typed quickly after the first character reach the grid before the cell editor has the focus: they go to the edited text. */
    private onEarlyEditorKey(event: KeyboardEvent): void {
        const mod = event.ctrlKey || event.metaKey;
        const input = this.cellEditorRef()?.nativeElement;
        if (input && (event.key === 'Enter' || event.key === 'Tab' || event.key === 'Escape')) {
            event.preventDefault();
            event.stopPropagation();
            input.value = this.editValue();
            input.focus({ preventScroll: true });
            input.setSelectionRange(input.value.length, input.value.length);
            input.dispatchEvent(new KeyboardEvent('keydown', { key: event.key, shiftKey: event.shiftKey, ctrlKey: event.ctrlKey, metaKey: event.metaKey, altKey: event.altKey, bubbles: true, cancelable: true }));
            return;
        } else if (event.key === 'Backspace') {
            this.editValue.set(this.editValue().slice(0, -1));
        } else if (event.key.length === 1 && !event.altKey && !mod) {
            this.editValue.set(this.editValue() + event.key);
        } else {
            return;
        }
        this.caret.set(this.editValue().length);
        this.point = null;
        this.suggestionsDismissed.set(false);
        this.suggestionIndex.set(0);
        event.preventDefault();
        event.stopPropagation();
    }

    private extendTo(target: Address): void {
        const clamped = { row: Math.max(0, Math.min(target.row, this.maxRows() - 1)), col: Math.max(0, Math.min(target.col, this.maxCols() - 1)) };
        this.setSelection(this.active(), clamped);
        this.scrollIntoView(clamped.row, clamped.col);
    }

    private selectAll(): void {
        const active = this.active();
        this.setSelection({ row: 0, col: 0 }, { row: this.rowTotal() - 1, col: this.colTotal() - 1 });
        this.active.set(active);
    }

    /** F6: moves the focus between the toolbar, the formula bar and the grid. */
    private focusRegion(direction: number): void {
        const regions: (HTMLElement | null | undefined)[] = [
            this.el.nativeElement.querySelector('[role="toolbar"] button:not([disabled]), [role="toolbar"] select:not([disabled])') as HTMLElement | null,
            this.nameBoxRef()?.nativeElement,
            this.viewportRef()?.nativeElement
        ];
        const available = regions.filter((element): element is HTMLElement => !!element);
        const current = available.findIndex((element) => element === this.document.activeElement || element.contains(this.document.activeElement));
        const next = available[(current + direction + available.length) % available.length];
        next?.focus();
    }

    onToolbarKeydown(event: KeyboardEvent): void {
        if (event.key === 'F6') {
            this.focusRegion(event.shiftKey ? -1 : 1);
            event.preventDefault();
        }
    }

    onNameBoxKeydown(event: KeyboardEvent): void {
        if (event.key === 'Enter') {
            event.preventDefault();
            const text = (event.target as HTMLInputElement).value.trim().toUpperCase();
            const range = parseRangeRef(text);
            if (!range) {
                this.announce(formatMessage(this.texts().invalidReference, { ref: text }, this.messageLocale()));
                return;
            }
            this.select(range);
            this.focus();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            (event.target as HTMLInputElement).value = this.nameBoxText();
            this.focus();
        } else if (event.key === 'F6') {
            event.preventDefault();
            this.focusRegion(event.shiftKey ? -1 : 1);
        }
    }

    selectAllText(event: FocusEvent): void {
        (event.target as HTMLInputElement).select();
    }

    /******************** Editing ********************/

    /** Starts editing the active cell. */
    startEdit(options: { mode: 'enter' | 'edit'; initial?: string; source?: 'cell' | 'bar' }): boolean {
        const { row, col } = this.active();
        if (this.editing()) return true;
        if (!this.editable()) return false;
        if (this.isReadonlyCell(row, col)) {
            this.announce(this.texts().cellReadonly);
            return false;
        }
        const raw = this.engine.getCell(row, col);
        const event: SpreadsheetCellEditStartEvent = {
            ref: cellRef(row, col),
            row,
            col,
            value: raw,
            defaultPrevented: false,
            preventDefault() {
                this.defaultPrevented = true;
            }
        };
        this.cellEditStart.emit(event);
        if (event.defaultPrevented) return false;
        const text = options.initial ?? this.editTextOf(row, col);
        this.clip.set(this.clip()?.cut ? this.clip() : null);
        this.point = null;
        this.suggestionsDismissed.set(false);
        this.suggestionIndex.set(0);
        this.editValue.set(text);
        this.caret.set(text.length);
        this.editing.set({ row, col, mode: options.mode, source: options.source ?? 'cell', original: raw });
        this.scrollIntoView(row, col);
        this.announce(this.modeText());
        if ((options.source ?? 'cell') === 'cell') {
            afterNextRender(
                () => {
                    const input = this.cellEditorRef()?.nativeElement;
                    if (!input) return;
                    input.focus({ preventScroll: true });
                    const length = this.editValue().length;
                    input.setSelectionRange(length, length);
                },
                { injector: this.injector }
            );
        }
        return true;
    }

    /** Commits the edited value; moves the active cell by `move` afterwards. Returns false when a listener rejected the value. */
    commitEdit(move: { dRow: number; dCol: number } | null, refocus = true): boolean {
        const editing = this.editing();
        if (!editing) return true;
        const parsed = this.cellType(editing.row, editing.col) === 'text' && !this.editValue().startsWith("'") ? this.parseTyped(this.editValue(), editing.row, editing.col) : this.parseTyped(closeParentheses(this.editValue()));
        const ref = cellRef(editing.row, editing.col);
        const event: SpreadsheetCellEditEndEvent = {
            ref,
            row: editing.row,
            col: editing.col,
            oldValue: editing.original,
            newValue: parsed.value,
            cancelled: false,
            defaultPrevented: false,
            preventDefault() {
                this.defaultPrevented = true;
            }
        };
        this.cellEditEnd.emit(event);
        if (event.defaultPrevented) return false;
        this.editing.set(null);
        this.point = null;
        const column = this.columns()?.[editing.col];
        const own = this.formats()[ref];
        const formatChanges = parsed.format && !column?.type && (!own?.type || own.type === 'auto') ? { [ref]: { ...own, type: parsed.format } } : undefined;
        this.applyCells([{ row: editing.row, col: editing.col, value: parsed.value }], formatChanges);
        if (!sameRaw(editing.original, parsed.value)) {
            const value = this.engine.getValue(editing.row, editing.col);
            this.announce(
                value instanceof SpreadsheetError
                    ? formatMessage(this.texts().cellError, { ref, message: this.errorText(value) }, this.messageLocale())
                    : formatMessage(this.texts().cellCommitted, { ref, value: this.displayText(editing.row, editing.col) || this.texts().empty }, this.messageLocale())
            );
        }
        if (move) this.moveInSelection(move.dRow, move.dCol);
        if (refocus) this.focus();
        return true;
    }

    cancelEdit(): void {
        const editing = this.editing();
        if (!editing) return;
        const event: SpreadsheetCellEditEndEvent = {
            ref: cellRef(editing.row, editing.col),
            row: editing.row,
            col: editing.col,
            oldValue: editing.original,
            newValue: editing.original,
            cancelled: true,
            defaultPrevented: false,
            preventDefault() {
                this.defaultPrevented = true;
            }
        };
        this.cellEditEnd.emit(event);
        this.editing.set(null);
        this.point = null;
        this.announce(this.texts().ready);
        this.focus();
    }

    onFormulaBarFocus(): void {
        if (this.editing() || !this.activeEditable()) return;
        if (!this.startEdit({ mode: 'edit', source: 'bar' })) return;
        const input = this.formulaInputRef()?.nativeElement;
        if (input) {
            input.value = this.editValue();
            this.caret.set(input.selectionStart ?? input.value.length);
        }
    }

    onEditorInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (!this.editing()) return;
        this.editValue.set(input.value);
        this.caret.set(input.selectionStart ?? input.value.length);
        this.point = null;
        this.suggestionsDismissed.set(false);
        this.suggestionIndex.set(0);
    }

    updateCaret(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (this.editing()) this.caret.set(input.selectionStart ?? input.value.length);
    }

    onEditorKeydown(event: KeyboardEvent): void {
        const editing = this.editing();
        if (!editing) return;
        event.stopPropagation();
        const input = event.target as HTMLInputElement;
        const suggestions = this.suggestions();
        const key = logicalArrowKey(event.key, this.el.nativeElement);
        if (suggestions.length) {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                const delta = event.key === 'ArrowDown' ? 1 : -1;
                this.suggestionIndex.set((this.suggestionIndex() + delta + suggestions.length) % suggestions.length);
                return;
            }
            if (event.key === 'Tab') {
                event.preventDefault();
                this.acceptSuggestion(suggestions[this.suggestionIndex()] ?? suggestions[0]);
                return;
            }
            if (event.key === 'Escape') {
                event.preventDefault();
                this.suggestionsDismissed.set(true);
                return;
            }
        }
        switch (event.key) {
            case 'Enter':
                event.preventDefault();
                this.commitEdit({ dRow: event.shiftKey ? -1 : 1, dCol: 0 });
                return;
            case 'Tab':
                event.preventDefault();
                this.commitEdit({ dRow: 0, dCol: event.shiftKey ? -1 : 1 });
                return;
            case 'Escape':
                event.preventDefault();
                this.cancelEdit();
                return;
            case 'F2':
                event.preventDefault();
                this.editing.set({ ...editing, mode: editing.mode === 'enter' ? 'edit' : 'enter' });
                return;
            case 'F4':
                event.preventDefault();
                this.cycleAbsolute(input);
                return;
        }
        const arrows: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
        if (arrows[key] && editing.mode === 'enter') {
            const [dRow, dCol] = arrows[key];
            if (this.canPoint(input)) {
                event.preventDefault();
                this.pointWithArrows(input, dRow, dCol, event.shiftKey);
                return;
            }
            if (!event.shiftKey) {
                event.preventDefault();
                this.commitEdit({ dRow: 0, dCol: 0 });
                this.moveTo({ row: this.active().row + dRow, col: this.active().col + dCol });
            }
            return;
        }
        if (!['Shift', 'Control', 'Meta', 'Alt'].includes(event.key)) this.point = null;
    }

    acceptSuggestion(suggestion: Suggestion): void {
        const text = this.editValue();
        const caret = this.caret();
        const before = text.slice(0, caret).replace(/[A-Za-z][A-Za-z0-9.]*$/, '');
        const after = text.slice(caret);
        const inserted = `${suggestion.name}(`;
        const value = before + inserted + after;
        const position = before.length + inserted.length;
        this.editValue.set(value);
        this.caret.set(position);
        this.suggestionIndex.set(0);
        const input = this.activeEditorInput();
        if (input) {
            input.value = value;
            input.focus();
            input.setSelectionRange(position, position);
        }
    }

    private activeEditorInput(): HTMLInputElement | undefined {
        return this.editing()?.source === 'bar' ? this.formulaInputRef()?.nativeElement : this.cellEditorRef()?.nativeElement;
    }

    /** Whether a reference can be inserted at the caret: a formula whose text before the caret ends with an operator, a parenthesis or a separator. */
    private canPoint(input?: HTMLInputElement): boolean {
        const text = this.editValue();
        if (!text.startsWith('=')) return false;
        const caret = input ? (input.selectionStart ?? text.length) : this.caret();
        if (this.point && this.point.end === caret) return true;
        if (input && input.selectionStart !== input.selectionEnd) return false;
        const before = text.slice(0, caret);
        if ((before.match(/"/g)?.length ?? 0) % 2) return false;
        return /[=(,;+\-*/^&<>:]\s*$/.test(before);
    }

    private insertReference(input: HTMLInputElement | undefined, anchor: Address, focus: Address): void {
        const text = this.editValue();
        const range = normalizeRange({ top: anchor.row, left: anchor.col, bottom: focus.row, right: focus.col });
        const ref = range.top === range.bottom && range.left === range.right ? cellRef(range.top, range.left) : `${cellRef(range.top, range.left)}:${cellRef(range.bottom, range.right)}`;
        const start = this.point ? this.point.start : (input?.selectionStart ?? this.caret());
        const end = this.point ? this.point.end : start;
        const value = text.slice(0, start) + ref + text.slice(end);
        this.point = { start, end: start + ref.length, anchor, focus };
        this.editValue.set(value);
        this.caret.set(start + ref.length);
        if (input) {
            input.value = value;
            input.setSelectionRange(start + ref.length, start + ref.length);
        }
        this.suggestionsDismissed.set(true);
    }

    private pointWithArrows(input: HTMLInputElement, dRow: number, dCol: number, extend: boolean): void {
        const editing = this.editing()!;
        const current = this.point ?? { start: 0, end: 0, anchor: { row: editing.row, col: editing.col }, focus: { row: editing.row, col: editing.col } };
        const clamp = (address: Address) => ({ row: Math.max(0, Math.min(address.row, this.rowTotal() - 1)), col: Math.max(0, Math.min(address.col, this.colTotal() - 1)) });
        const focus = clamp({ row: current.focus.row + dRow, col: current.focus.col + dCol });
        const anchor = extend && this.point ? current.anchor : focus;
        this.insertReference(input, anchor, focus);
        this.scrollIntoView(focus.row, focus.col);
    }

    /** F4: cycles the reference at the caret through A1, $A$1, A$1 and $A1. */
    private cycleAbsolute(input: HTMLInputElement): void {
        const text = this.editValue();
        if (!text.startsWith('=')) return;
        const caret = (input.selectionStart ?? text.length) - 1;
        const tokens = tokenizeFormula(text.slice(1), this.syntax());
        const token = tokens.find((t) => isRefToken(t) && caret >= t.start && caret <= t.end);
        if (!token) return;
        const cycled = token.text
            .split(':')
            .map((part) => cycleRefPart(part))
            .join(':');
        const value = '=' + text.slice(1, token.start + 1) + cycled + text.slice(token.end + 1);
        const position = token.start + 1 + cycled.length;
        this.editValue.set(value);
        this.caret.set(position);
        input.value = value;
        input.setSelectionRange(position, position);
    }

    onFocusOut(event: FocusEvent): void {
        const next = event.relatedTarget as Node | null;
        if (next && this.el.nativeElement.contains(next)) return;
        if (next && (next as Element).closest?.('.p-contextmenu')) return;
        // the in-cell editor is removed when its cell scrolls out of the window: keep editing in the formula bar
        if (!next && this.editing()?.source === 'cell' && !this.cellEditorRef()) {
            this.formulaInputRef()?.nativeElement.focus({ preventScroll: true });
            return;
        }
        if (this.editing()) this.commitEdit(null, false);
        this.onModelTouched();
    }

    /******************** Mouse ********************/

    onGridPointerDown(event: PointerEvent): void {
        if (event.button !== 0 || this.$disabled()) return;
        const target = event.target as HTMLElement;
        if (target.closest('[data-p-resize-col]') || target.closest('input')) return;
        const viewport = this.viewportRef()!.nativeElement;
        if (target === viewport && (event.offsetX > viewport.clientWidth || event.offsetY > viewport.clientHeight)) return; // scrollbars
        const editing = this.editing();
        if (target.closest('[data-p-corner]')) {
            event.preventDefault();
            if (editing) this.commitEdit(null);
            this.selectAll();
            this.focus();
            return;
        }
        const headerCol = target.closest('[data-p-header-col]');
        const headerRow = target.closest('[data-p-header-row]');
        const address = this.cellAtPoint(event.clientX, event.clientY);
        if (editing && !headerCol && !headerRow && this.editValue().startsWith('=') && (this.canPoint(this.activeEditorInput()) || (event.shiftKey && this.point))) {
            event.preventDefault();
            const input = this.activeEditorInput();
            this.insertReference(input, event.shiftKey && this.point ? this.point.anchor : address, address);
            input?.focus();
            return;
        }
        if (editing && !this.commitEdit(null)) return;
        event.preventDefault();
        this.focus();
        if (target.closest('[data-p-fill]') && this.editable()) {
            this.startDrag('fill', event);
            return;
        }
        if (headerCol) {
            const col = Number(headerCol.getAttribute('data-p-header-col'));
            if (event.shiftKey) this.setSelection({ row: 0, col: this.active().col }, { row: this.rowTotal() - 1, col });
            else this.setSelection({ row: 0, col }, { row: this.rowTotal() - 1, col });
            this.startDrag('cols', event);
            return;
        }
        if (headerRow) {
            const row = Number(headerRow.getAttribute('data-p-header-row'));
            if (event.shiftKey) this.setSelection({ row: this.active().row, col: 0 }, { row, col: this.colTotal() - 1 });
            else this.setSelection({ row, col: 0 }, { row, col: this.colTotal() - 1 });
            this.startDrag('rows', event);
            return;
        }
        if (event.shiftKey) this.setSelection(this.active(), address);
        else this.setSelection(address);
        this.startDrag('cells', event);
    }

    onGridClick(event: MouseEvent): void {
        const target = event.target as HTMLElement;
        if (!target.closest('[role="gridcell"]') || this.editing()) return;
        const { row, col } = this.cellAtPoint(event.clientX, event.clientY);
        this.cellClick.emit({ ref: cellRef(row, col), row, col, value: this.engine.getValue(row, col), originalEvent: event });
    }

    onGridDoubleClick(event: MouseEvent): void {
        const target = event.target as HTMLElement;
        if (!target.closest('[role="gridcell"]') || this.editing()) return;
        const address = this.cellAtPoint(event.clientX, event.clientY);
        this.setSelection(address);
        this.startEdit({ mode: 'edit' });
    }

    private startDrag(kind: 'cells' | 'rows' | 'cols' | 'fill', event: PointerEvent): void {
        if (!isPlatformBrowser(this.platformId)) return;
        this.stopDrag();
        const doc = this.document;
        this.drag = { kind, pointerId: event.pointerId, lastX: event.clientX, lastY: event.clientY, frame: 0 };
        const move = (e: PointerEvent) => {
            if (!this.drag || e.pointerId !== this.drag.pointerId) return;
            this.drag.lastX = e.clientX;
            this.drag.lastY = e.clientY;
            this.dragTo(e.clientX, e.clientY);
        };
        const up = (e: PointerEvent) => {
            if (!this.drag || e.pointerId !== this.drag.pointerId) return;
            const finished = this.drag.kind;
            this.stopDrag();
            if (finished === 'fill') this.finishFill();
        };
        doc.addEventListener('pointermove', move);
        doc.addEventListener('pointerup', up);
        doc.addEventListener('pointercancel', up);
        const view = doc.defaultView;
        // scrolls when the pointer stays near or past an edge of the grid
        const tick = () => {
            if (!this.drag) return;
            const viewport = this.viewportRef()?.nativeElement;
            if (viewport) {
                const rect = viewport.getBoundingClientRect();
                const edge = 24;
                const dy = this.drag.lastY < rect.top + this.headerHeight() + edge ? -1 : this.drag.lastY > rect.bottom - edge ? 1 : 0;
                const physical = this.drag.lastX < rect.left + edge ? -1 : this.drag.lastX > rect.right - edge ? 1 : 0;
                if ((dy || physical) && this.drag.kind !== 'rows' && this.drag.kind !== 'cols') {
                    viewport.scrollTop += dy * this.rowHeight();
                    viewport.scrollLeft += physical * 24;
                    this.onScroll();
                    this.dragTo(this.drag.lastX, this.drag.lastY);
                } else if (dy && this.drag.kind === 'rows') {
                    viewport.scrollTop += dy * this.rowHeight();
                    this.onScroll();
                    this.dragTo(this.drag.lastX, this.drag.lastY);
                } else if (physical && this.drag.kind === 'cols') {
                    viewport.scrollLeft += physical * 24;
                    this.onScroll();
                    this.dragTo(this.drag.lastX, this.drag.lastY);
                }
            }
            this.drag.frame = view?.requestAnimationFrame ? view.requestAnimationFrame(tick) : 0;
        };
        this.drag.frame = view?.requestAnimationFrame ? view.requestAnimationFrame(tick) : 0;
        this.removeDragListeners = () => {
            doc.removeEventListener('pointermove', move);
            doc.removeEventListener('pointerup', up);
            doc.removeEventListener('pointercancel', up);
        };
    }

    private removeDragListeners: (() => void) | undefined;

    private stopDrag(): void {
        if (this.drag?.frame) this.document.defaultView?.cancelAnimationFrame?.(this.drag.frame);
        this.drag = null;
        this.removeDragListeners?.();
        this.removeDragListeners = undefined;
    }

    private dragTo(clientX: number, clientY: number): void {
        if (!this.drag) return;
        const address = this.cellAtPoint(clientX, clientY);
        const range = this.range();
        switch (this.drag.kind) {
            case 'cells':
                if (address.row !== this.focusCell.row || address.col !== this.focusCell.col) this.setSelection(this.active(), address);
                break;
            case 'rows':
                this.setSelection({ row: this.active().row, col: 0 }, { row: address.row, col: this.colTotal() - 1 });
                break;
            case 'cols':
                this.setSelection({ row: 0, col: this.active().col }, { row: this.rowTotal() - 1, col: address.col });
                break;
            case 'fill': {
                const down = Math.max(0, address.row - range.bottom);
                const up = Math.max(0, range.top - address.row);
                const right = Math.max(0, address.col - range.right);
                const left = Math.max(0, range.left - address.col);
                const vertical = Math.max(down, up) >= Math.max(right, left);
                let preview: SpreadsheetRange = range;
                if (vertical && (down || up)) preview = { ...range, top: up ? address.row : range.top, bottom: down ? address.row : range.bottom };
                else if (!vertical && (right || left)) preview = { ...range, left: left ? address.col : range.left, right: right ? address.col : range.right };
                this.fillPreview.set(preview === range ? null : preview);
                break;
            }
        }
    }

    onGridContextMenu(event: MouseEvent): void {
        if (this.$disabled()) return;
        const target = event.target as HTMLElement;
        if (target.closest('input')) return;
        event.preventDefault();
        if (this.editing() && !this.commitEdit(null)) return;
        const address = this.cellAtPoint(event.clientX, event.clientY);
        const range = this.range();
        const headerCol = target.closest('[data-p-header-col]');
        const headerRow = target.closest('[data-p-header-row]');
        if (headerCol && !(address.col >= range.left && address.col <= range.right)) this.setSelection({ row: 0, col: address.col }, { row: this.rowTotal() - 1, col: address.col });
        else if (headerRow && !(address.row >= range.top && address.row <= range.bottom)) this.setSelection({ row: address.row, col: 0 }, { row: address.row, col: this.colTotal() - 1 });
        else if (!headerCol && !headerRow && !(address.row >= range.top && address.row <= range.bottom && address.col >= range.left && address.col <= range.right)) this.setSelection(address);
        this.focus();
        this.showMenu(event);
    }

    private openMenuFromKeyboard(): void {
        const cell = this.document.getElementById(this.activeCellId());
        const rect = (cell ?? this.viewportRef()?.nativeElement)?.getBoundingClientRect();
        const view = this.document.defaultView;
        const event = { pageX: (rect?.left ?? 0) + 16 + (view?.scrollX ?? 0), pageY: (rect?.bottom ?? 0) + (view?.scrollY ?? 0), preventDefault() {}, stopPropagation() {} };
        this.showMenu(event);
    }

    private showMenu(event: any): void {
        this.menuItems.set(this.buildMenu());
        this.menuReturnFocus = true;
        this.contextMenu()?.show(event);
    }

    onContextMenuHide(): void {
        if (!this.menuReturnFocus || !isPlatformBrowser(this.platformId)) return;
        this.menuReturnFocus = false;
        setTimeout(() => {
            const active = this.document.activeElement;
            const lost = !active || active === this.document.body || !active.isConnected || !!active.closest('.p-contextmenu');
            if (!this.destroyed && lost && !this.editing()) this.focus();
        });
    }

    /** The items of the context menu for the selection. */
    buildMenu(): MenuItem[] {
        const texts = this.texts();
        const range = this.range();
        const editable = this.editable();
        const rows = range.bottom - range.top + 1;
        const cols = range.right - range.left + 1;
        const locale = this.messageLocale();
        return [
            { id: 'cut', label: texts.cut, disabled: !editable, command: () => this.copyFromMenu(true) },
            { id: 'copy', label: texts.copy, command: () => this.copyFromMenu(false) },
            { id: 'paste', label: texts.paste, disabled: !editable, command: () => this.pasteFromMenu() },
            { separator: true },
            { id: 'insertRowAbove', label: texts.insertRowAbove, disabled: !editable, command: () => this.insertRows(range.top, rows) },
            { id: 'insertRowBelow', label: texts.insertRowBelow, disabled: !editable, command: () => this.insertRows(range.bottom + 1, rows) },
            { id: 'insertColumnLeft', label: texts.insertColumnLeft, disabled: !editable, command: () => this.insertColumns(range.left, cols) },
            { id: 'insertColumnRight', label: texts.insertColumnRight, disabled: !editable, command: () => this.insertColumns(range.right + 1, cols) },
            { id: 'deleteRows', label: formatMessage(texts.deleteRows, { count: rows }, locale), disabled: !editable, command: () => this.deleteRows(range.top, rows) },
            { id: 'deleteColumns', label: formatMessage(texts.deleteColumns, { count: cols }, locale), disabled: !editable, command: () => this.deleteColumns(range.left, cols) },
            { separator: true },
            { id: 'clear', label: texts.clear, disabled: !editable, command: () => this.clear() },
            {
                id: 'format',
                label: texts.format,
                disabled: !editable,
                items: FORMAT_TYPES.map((type) => ({ id: `format-${type}`, label: texts.formats[type], command: () => this.applyFormat(type) }))
            },
            ...this.pivotMenuItems(),
            { separator: true },
            { id: 'widenColumn', label: texts.widenColumn, command: () => this.resizeColumns(16) },
            { id: 'narrowColumn', label: texts.narrowColumn, command: () => this.resizeColumns(-16) },
            { id: 'autoFitColumn', label: texts.autoFitColumn, command: () => this.autoFitColumn(range.left, range.right) }
        ];
    }

    /** The "Summarize in a pivot table" item and its separator, with `showPivotAction`. */
    private pivotMenuItems(): MenuItem[] {
        if (!this.showPivotAction()) return [];
        const target = this.pivotRange();
        const enabled = !!target && this.hasPivotData(target);
        return [{ separator: true }, { id: 'pivot', label: this.texts().summarizeInPivot, disabled: !enabled, command: () => target && this.requestPivot(target) }];
    }

    private requestPivot(range: SpreadsheetRange): void {
        const source = this.toPivotSource(range);
        this.pivotRequest.emit({ range: source.range, ref: source.ref, source });
    }

    /** Whether a range has a header cell that is not empty and a row under it with a cell that is not empty. */
    private hasPivotData(range: SpreadsheetRange): boolean {
        if (range.bottom <= range.top) return false;
        let header = false;
        for (let col = range.left; col <= range.right && !header; col++) header = !isBlankCell(this.engine.getCell(range.top, col));
        if (!header) return false;
        for (let row = range.top + 1; row <= range.bottom; row++) {
            for (let col = range.left; col <= range.right; col++) if (!isBlankCell(this.engine.getCell(row, col))) return true;
        }
        return false;
    }

    /**
     * The range given to a pivot table, within the cells that hold data: the range given, or the selection when it spans two rows or more, or else the
     * current region around the active cell.
     */
    private pivotRange(range?: string | SpreadsheetRange): SpreadsheetRange | null {
        let target: SpreadsheetRange | null;
        if (range !== undefined) target = typeof range === 'string' ? parseRangeRef(range) : normalizeRange(range);
        else {
            const selection = this.range();
            target = selection.bottom > selection.top ? selection : this.currentRegion(this.active().row, this.active().col);
        }
        if (!target) return null;
        const bottom = Math.min(target.bottom, this.engine.rowCount - 1);
        const right = Math.min(target.right, this.engine.columnCount - 1);
        if (bottom < target.top || right < target.left) return null;
        return { top: target.top, left: target.left, bottom, right };
    }

    /**
     * The current region around a cell, as Ctrl+A selects it in a spreadsheet: the smallest rectangle that holds the cell and that no cell that is not
     * empty touches from outside, diagonals included.
     */
    private currentRegion(row: number, col: number): SpreadsheetRange {
        const maxRow = this.engine.rowCount - 1;
        const maxCol = this.engine.columnCount - 1;
        const filled = (r: number, c: number) => r >= 0 && c >= 0 && r <= maxRow && c <= maxCol && !isBlankCell(this.engine.getCell(r, c));
        const rowFilled = (r: number, left: number, right: number) => {
            for (let c = left; c <= right; c++) if (filled(r, c)) return true;
            return false;
        };
        const colFilled = (c: number, top: number, bottom: number) => {
            for (let r = top; r <= bottom; r++) if (filled(r, c)) return true;
            return false;
        };
        let top = row;
        let bottom = row;
        let left = col;
        let right = col;
        for (let size = -1; size !== bottom - top + right - left;) {
            size = bottom - top + right - left;
            while (top > 0 && rowFilled(top - 1, left - 1, right + 1)) top--;
            while (bottom < maxRow && rowFilled(bottom + 1, left - 1, right + 1)) bottom++;
            while (left > 0 && colFilled(left - 1, top - 1, bottom + 1)) left--;
            while (right < maxCol && colFilled(right + 1, top - 1, bottom + 1)) right++;
        }
        return { top, left, bottom, right };
    }

    /**
     * A range as records and fields for a PivotGrid. The range is the one given, or the selection when it spans two rows or more, or else the current
     * region around the active cell (the block of cells that are not empty around it). The first row names the fields, unless `headerRow` is false;
     * the other rows give the records, with the computed values of the formulas: a cell whose formula gives an error is left empty and counted in
     * `skipped`, dates become ISO dates (`2026-03-01`, or empty for a serial that is not a real day such as 0 or 60), and a number field keeps the number, currency or percent format of its column when all its
     * cells share it. The sheet does not load the PivotGrid: bind `data` and `fields` to it.
     * @param range - A reference such as `A1:D20`, or a range object.
     * @param options - `headerRow: false` names the fields after the letters of the columns.
     * @group Method
     */
    toPivotSource(range?: string | SpreadsheetRange, options: { headerRow?: boolean } = {}): SpreadsheetPivotSource {
        const target = this.pivotRange(range);
        if (!target) {
            const empty = typeof range === 'string' ? parseRangeRef(range) : range ? normalizeRange(range) : null;
            const at = empty ?? { top: this.active().row, left: this.active().col, bottom: this.active().row, right: this.active().col };
            return { data: [], fields: [], skipped: 0, range: at, ref: rangeRef(at) };
        }
        const headerRow = options.headerRow ?? true;
        const width = target.right - target.left + 1;
        const cells: unknown[][] = [];
        const formatKeys: (string | undefined)[] = new Array(width).fill(undefined);
        const numberFormats: (Intl.NumberFormatOptions | undefined)[] = new Array(width).fill(undefined);
        const mixed: boolean[] = new Array(width).fill(false);
        let skipped = 0;
        for (let row = target.top; row <= target.bottom; row++) {
            const line: unknown[] = new Array(width);
            const header = headerRow && row === target.top;
            for (let i = 0; i < width; i++) {
                const col = target.left + i;
                const value = this.engine.getValue(row, col);
                if (header) {
                    line[i] = value === null || value instanceof SpreadsheetError ? null : this.displayText(row, col);
                    continue;
                }
                if (value instanceof SpreadsheetError) {
                    skipped++;
                    line[i] = null;
                } else if (typeof value === 'number') {
                    const display = this.displayOf(row, col, value);
                    if (display.type === 'date' || display.type === 'datetime') line[i] = isoOfSerial(value, display.type === 'datetime');
                    else {
                        line[i] = value;
                        if (!mixed[i]) {
                            const format = numberFormatOf(display);
                            const key = format ? JSON.stringify(format) : '';
                            if (formatKeys[i] === undefined) {
                                formatKeys[i] = key;
                                numberFormats[i] = format;
                            } else if (formatKeys[i] !== key) mixed[i] = true;
                        }
                    }
                } else line[i] = value;
            }
            cells.push(line);
        }
        const texts = this.texts();
        const locale = this.messageLocale();
        const source = pivotSourceFromCells(cells, {
            headerRow,
            columnLabel: (index) => formatMessage(texts.pivotColumn, { name: columnLetters(target.left + index) }, locale),
            columnKey: (index) => `col${columnLetters(target.left + index)}`,
            formats: numberFormats.map((format, i) => (mixed[i] ? undefined : format))
        });
        return { data: source.data, fields: source.fields, skipped, range: target, ref: rangeRef(target) };
    }

    /******************** Columns ********************/

    onResizeStart(event: PointerEvent, col: number): void {
        if (event.button !== 0 || !isPlatformBrowser(this.platformId)) return;
        event.preventDefault();
        event.stopPropagation();
        const startX = event.clientX;
        const offsets = this.columnOffsets();
        const startWidth = offsets[col + 1] - offsets[col];
        const rtl = this.isRtl();
        const doc = this.document;
        this.stopResize?.();
        const move = (e: PointerEvent) => {
            const delta = (e.clientX - startX) * (rtl ? -1 : 1);
            this.setColumnWidth(col, startWidth + delta);
        };
        const stop = () => {
            doc.removeEventListener('pointermove', move);
            doc.removeEventListener('pointerup', up);
            doc.removeEventListener('pointercancel', cancel);
            this.stopResize = undefined;
        };
        const up = () => {
            stop();
            const widths = this.columnOffsets();
            this.announce(formatMessage(this.texts().columnResized, { column: columnLetters(col), width: Math.round(widths[col + 1] - widths[col]) }, this.messageLocale()));
        };
        // a cancelled pointer, such as a touch taken by the browser, puts the width back
        const cancel = () => {
            stop();
            this.setColumnWidth(col, startWidth);
        };
        doc.addEventListener('pointermove', move);
        doc.addEventListener('pointerup', up);
        doc.addEventListener('pointercancel', cancel);
        this.stopResize = stop;
    }

    private stopResize?: () => void;

    private setColumnWidth(col: number, width: number): void {
        this.widths.update((widths) => ({ ...widths, [col]: Math.max(MIN_COLUMN_WIDTH, Math.round(width)) }));
    }

    private resizeColumns(delta: number): void {
        const range = this.range();
        const offsets = this.columnOffsets();
        for (let col = range.left; col <= range.right; col++) this.setColumnWidth(col, offsets[col + 1] - offsets[col] + delta);
        const width = Math.round(this.columnOffsets()[range.left + 1] - this.columnOffsets()[range.left]);
        this.announce(formatMessage(this.texts().columnResized, { column: columnLetters(range.left), width }, this.messageLocale()));
    }

    /** Sets the width of the columns to their widest content, measured on the first 2,000 rows. */
    autoFitColumn(from: number, to = from): void {
        if (!isPlatformBrowser(this.platformId)) return;
        const canvas = this.document.createElement('canvas').getContext('2d');
        const viewport = this.viewportRef()?.nativeElement;
        if (!canvas || !viewport) return;
        const style = this.document.defaultView!.getComputedStyle(viewport);
        canvas.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        for (let col = from; col <= to; col++) {
            let width = canvas.measureText(this.columns()?.[col]?.header ?? columnLetters(col)).width;
            const rows = Math.min(this.engine.rowCount, 2000);
            for (let row = 0; row < rows; row++) width = Math.max(width, canvas.measureText(this.displayText(row, col)).width);
            this.setColumnWidth(col, width + 24);
        }
        const offsets = this.columnOffsets();
        this.announce(formatMessage(this.texts().columnResized, { column: columnLetters(from), width: Math.round(offsets[from + 1] - offsets[from]) }, this.messageLocale()));
    }

    /******************** Formats and panes ********************/

    onFormatChange(event: Event): void {
        this.applyFormat((event.target as HTMLSelectElement).value as SpreadsheetFormatType);
    }

    /** Applies a number format to the selected cells, with undo. */
    applyFormat(type: SpreadsheetFormatType): void {
        if (!this.editable()) return;
        const range = this.range();
        const changes: Record<string, SpreadsheetCellFormat | undefined> = {};
        const bottom = Math.min(range.bottom, Math.max(range.top, this.engine.rowCount - 1));
        const right = Math.min(range.right, Math.max(range.left, this.engine.columnCount - 1));
        const formats = this.formats();
        for (let row = range.top; row <= bottom; row++) {
            for (let col = range.left; col <= right; col++) {
                const ref = cellRef(row, col);
                const { type: _, ...rest } = formats[ref] ?? {};
                changes[ref] = type === 'auto' ? (Object.keys(rest).length ? rest : undefined) : { ...rest, type };
            }
        }
        this.applyCells([], changes);
        this.announce(formatMessage(this.texts().formatApplied, { format: this.texts().formats[type] }, this.messageLocale()));
    }

    /** Freezes the rows above and the columns before the active cell, or unfreezes them. */
    toggleFreeze(): void {
        if (this.isFrozen()) {
            this.frozenRows.set(0);
            this.frozenColumns.set(0);
            this.announce(this.texts().panesUnfrozen);
        } else {
            const { row, col } = this.active();
            this.frozenRows.set(row || (col ? 0 : 1));
            this.frozenColumns.set(col);
            this.announce(this.texts().panesFrozen);
        }
    }

    /******************** Fill ********************/

    /** Ctrl+D and Ctrl+R: copies the first row (or column) of the selection into the rest, or the cells above (or before) a single row. */
    private fillDirection(direction: 'down' | 'right'): void {
        const range = this.range();
        if (direction === 'down') {
            if (range.bottom > range.top) this.fill({ ...range, bottom: range.top }, range, false);
            else if (range.top > 0) this.fill({ ...range, top: range.top - 1, bottom: range.top - 1 }, { ...range, top: range.top - 1 }, false);
        } else {
            if (range.right > range.left) this.fill({ ...range, right: range.left }, range, false);
            else if (range.left > 0) this.fill({ ...range, left: range.left - 1, right: range.left - 1 }, { ...range, left: range.left - 1 }, false);
        }
    }

    private finishFill(): void {
        const preview = this.fillPreview();
        this.fillPreview.set(null);
        if (!preview) return;
        const range = this.range();
        this.fill(range, preview, true);
        this.setSelection({ row: preview.top, col: preview.left }, { row: preview.bottom, col: preview.right });
        this.active.set({ row: range.top, col: range.left });
    }

    /** Fills `target` with the cells of `source`, repeated, shifting the relative references; with `series`, numbers continue their linear trend. */
    private fill(source: SpreadsheetRange, target: SpreadsheetRange, series: boolean): void {
        const height = source.bottom - source.top + 1;
        const width = source.right - source.left + 1;
        const vertical = target.top !== source.top || target.bottom !== source.bottom;
        const changes: { row: number; col: number; value: SpreadsheetCellInput }[] = [];
        const formatChanges: Record<string, SpreadsheetCellFormat | undefined> = {};
        const formats = this.formats();
        const trend = (line: SpreadsheetCellInput[]): ((k: number) => number) | null => {
            if (!series || line.length < 2 || !line.every((value) => typeof value === 'number')) return null;
            const numbers = line as number[];
            const step = (numbers[numbers.length - 1] - numbers[0]) / (numbers.length - 1);
            return (k) => Number((numbers[0] + step * k).toPrecision(15));
        };
        for (let row = target.top; row <= target.bottom; row++) {
            for (let col = target.left; col <= target.right; col++) {
                if (row >= source.top && row <= source.bottom && col >= source.left && col <= source.right) continue;
                if (this.isReadonlyCell(row, col)) continue;
                const sRow = source.top + mod(row - source.top, height);
                const sCol = source.left + mod(col - source.left, width);
                const line: SpreadsheetCellInput[] = [];
                if (vertical) for (let r = source.top; r <= source.bottom; r++) line.push(this.engine.getCell(r, col));
                else for (let c = source.left; c <= source.right; c++) line.push(this.engine.getCell(row, c));
                const next = trend(line);
                let value = this.engine.getCell(sRow, sCol);
                if (next) value = next(vertical ? row - source.top : col - source.left);
                else if (typeof value === 'string' && value.startsWith('=')) value = shiftFormula(value, row - sRow, col - sCol);
                changes.push({ row, col, value });
                const format = formats[cellRef(sRow, sCol)];
                if (format || formats[cellRef(row, col)]) formatChanges[cellRef(row, col)] = format;
            }
        }
        if (!changes.length) return;
        this.applyCells(changes, formatChanges);
        this.announce(formatMessage(this.texts().cellsFilled, { count: changes.length }, this.messageLocale()));
    }

    /******************** Clipboard ********************/

    private gridHasFocus(): boolean {
        const active = this.document.activeElement;
        return !!active && active === this.viewportRef()?.nativeElement && !this.editing();
    }

    /** The selection as a clip: raw values and formats for a paste here, displayed texts for other applications. */
    private makeClip(cut: boolean): ClipState {
        const range = this.range();
        const bottom = Math.min(range.bottom, Math.max(range.top, this.engine.rowCount - 1));
        const right = Math.min(range.right, Math.max(range.left, this.engine.columnCount - 1));
        const clipped = { ...range, bottom, right };
        const raw: SpreadsheetCellInput[][] = [];
        const formats: (SpreadsheetCellFormat | undefined)[][] = [];
        const texts: string[][] = [];
        for (let row = clipped.top; row <= clipped.bottom; row++) {
            const rawLine: SpreadsheetCellInput[] = [];
            const formatLine: (SpreadsheetCellFormat | undefined)[] = [];
            const textLine: string[] = [];
            for (let col = clipped.left; col <= clipped.right; col++) {
                rawLine.push(this.engine.getCell(row, col));
                formatLine.push(this.formats()[cellRef(row, col)]);
                textLine.push(this.displayText(row, col));
            }
            raw.push(rawLine);
            formats.push(formatLine);
            texts.push(textLine);
        }
        const clip: ClipState = { id: uuid('clip_'), range: clipped, raw, formats, text: toTsv(texts), cut };
        this.clip.set(clip);
        return clip;
    }

    private onCopy(event: ClipboardEvent, cut: boolean): void {
        if (!this.gridHasFocus() || !event.clipboardData) return;
        if (cut && !this.editable()) return;
        const clip = this.makeClip(cut);
        event.clipboardData.setData('text/plain', clip.text);
        event.clipboardData.setData('text/html', toHtmlTable(parseTsv(clip.text), clip.id));
        event.preventDefault();
        const count = clip.raw.length * (clip.raw[0]?.length ?? 0);
        this.announce(formatMessage(cut ? this.texts().cellsCut : this.texts().cellsCopied, { count }, this.messageLocale()));
    }

    private onPaste(event: ClipboardEvent): void {
        if (!this.gridHasFocus() || !event.clipboardData || !this.editable()) return;
        event.preventDefault();
        this.pasteData(event.clipboardData.getData('text/plain'), event.clipboardData.getData('text/html'));
    }

    private async copyFromMenu(cut: boolean): Promise<void> {
        const clip = this.makeClip(cut);
        const count = clip.raw.length * (clip.raw[0]?.length ?? 0);
        const clipboard = this.document.defaultView?.navigator?.clipboard;
        try {
            const ClipboardItemClass = (this.document.defaultView as any)?.ClipboardItem;
            if (clipboard?.write && ClipboardItemClass) {
                const html = toHtmlTable(parseTsv(clip.text), clip.id);
                await clipboard.write([new ClipboardItemClass({ 'text/plain': new Blob([clip.text], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })]);
            } else if (clipboard?.writeText) {
                await clipboard.writeText(clip.text);
            } else {
                this.focus();
                this.document.execCommand?.('copy');
            }
        } catch {
            // the internal clip still works for a paste in this sheet
        }
        this.announce(formatMessage(cut ? this.texts().cellsCut : this.texts().cellsCopied, { count }, this.messageLocale()));
    }

    private async pasteFromMenu(): Promise<void> {
        const clipboard = this.document.defaultView?.navigator?.clipboard;
        let text: string | null = null;
        try {
            text = clipboard?.readText ? await clipboard.readText() : null;
        } catch {
            text = null;
        }
        if (text === null) {
            // the system clipboard can not be read: a copy made in this sheet can still be pasted
            const clip = this.clip();
            if (clip) {
                this.pasteData(clip.text, toHtmlTable(parseTsv(clip.text), clip.id));
                return;
            }
            this.announce(this.texts().pasteUnavailable);
            return;
        }
        this.pasteData(text, '');
    }

    /** Pastes texts at the selection: a copy made in this sheet keeps its formulas (shifted) and formats, and a cut moves the cells. */
    pasteData(text: string, html: string): void {
        if (!this.editable()) return;
        const clip = this.clip();
        const range = this.range();
        const table = html ? parseHtmlTable(html, { rows: this.maxRows() - range.top, cols: this.maxCols() - range.left }) : null;
        const internal = clip && ((table?.id && table.id === clip.id) || (!table?.id && text.replace(/\r?\n$/, '') === clip.text));
        const { row: top, col: left } = { row: range.top, col: range.left };
        if (internal && clip) {
            const height = clip.raw.length;
            const width = clip.raw[0]?.length ?? 0;
            if (clip.cut) {
                if (top === clip.range.top && left === clip.range.left) {
                    // a paste in place changes nothing
                    this.clip.set(null);
                    this.setSelection({ row: top, col: left }, { row: top + height - 1, col: left + width - 1 });
                    return;
                }
                if (top + height > this.maxRows() || left + width > this.maxCols()) {
                    this.announce(formatMessage(this.texts().invalidReference, { ref: `${cellRef(top, left)}:${cellRef(top + height - 1, left + width - 1)}` }, this.messageLocale()));
                    return;
                }
                for (let i = 0; i < height; i++) {
                    for (let j = 0; j < width; j++) {
                        if (this.isReadonlyCell(clip.range.top + i, clip.range.left + j) || this.isReadonlyCell(top + i, left + j)) {
                            this.announce(this.texts().cellReadonly);
                            return;
                        }
                    }
                }
                const before = this.engine.data;
                const formatsBefore = this.formats();
                this.engine.moveRange(clip.range, top, left);
                const formatsAfter = { ...formatsBefore };
                const importedAfter: ImportedResults = new Map(this.importedResults);
                const moved: ImportedResults = new Map();
                clip.formats.forEach((line, i) =>
                    line.forEach((_, j) => {
                        const ref = cellRef(clip.range.top + i, clip.range.left + j);
                        delete formatsAfter[ref];
                        const result = importedAfter.get(ref);
                        if (result) moved.set(cellRef(top + i, left + j), result);
                        importedAfter.delete(ref);
                    })
                );
                clip.formats.forEach((line, i) =>
                    line.forEach((format, j) => {
                        const ref = cellRef(top + i, left + j);
                        if (format) formatsAfter[ref] = format;
                        else delete formatsAfter[ref];
                        importedAfter.delete(ref);
                    })
                );
                for (const [ref, result] of moved) importedAfter.set(ref, result);
                this.push({ snapshot: { before, after: this.engine.data }, formats: { before: formatsBefore, after: formatsAfter }, imported: { before: this.importedResults, after: importedAfter }, range, active: this.active() });
                this.formats.set(formatsAfter);
                this.importedResults = importedAfter;
                this.clip.set(null);
                this.afterChange([]);
                this.setSelection({ row: top, col: left }, { row: top + height - 1, col: left + width - 1 });
                this.announce(formatMessage(this.texts().cellsPasted, { count: height * width }, this.messageLocale()));
                return;
            }
            const repeatRows = (range.bottom - range.top + 1) % height === 0 ? (range.bottom - range.top + 1) / height : 1;
            const repeatCols = (range.right - range.left + 1) % width === 0 ? (range.right - range.left + 1) / width : 1;
            const changes: { row: number; col: number; value: SpreadsheetCellInput }[] = [];
            const formatChanges: Record<string, SpreadsheetCellFormat | undefined> = {};
            for (let rr = 0; rr < repeatRows; rr++) {
                for (let rc = 0; rc < repeatCols; rc++) {
                    clip.raw.forEach((line, i) =>
                        line.forEach((raw, j) => {
                            const row = top + rr * height + i;
                            const col = left + rc * width + j;
                            if (this.isReadonlyCell(row, col)) return;
                            const value = typeof raw === 'string' && raw.startsWith('=') ? shiftFormula(raw, row - (clip.range.top + i), col - (clip.range.left + j)) : raw;
                            changes.push({ row, col, value });
                            const format = clip.formats[i][j];
                            if (format || this.formats()[cellRef(row, col)]) formatChanges[cellRef(row, col)] = format;
                        })
                    );
                }
            }
            this.applyCells(changes, formatChanges);
            this.setSelection({ row: top, col: left }, { row: top + repeatRows * height - 1, col: left + repeatCols * width - 1 });
            this.announce(formatMessage(this.texts().cellsPasted, { count: changes.length }, this.messageLocale()));
            return;
        }
        const rows = (text ? parseTsv(text) : (table?.rows ?? [])).slice(0, Math.max(0, this.maxRows() - top)).map((line) => line.slice(0, Math.max(0, this.maxCols() - left)));
        if (!rows.length || !rows[0].length) return;
        const changes: { row: number; col: number; value: SpreadsheetCellInput }[] = [];
        const formatChanges: Record<string, SpreadsheetCellFormat | undefined> = {};
        rows.forEach((line, i) =>
            line.forEach((field, j) => {
                const row = top + i;
                const col = left + j;
                if (this.isReadonlyCell(row, col)) return;
                const parsed = this.parseTyped(field, row, col);
                changes.push({ row, col, value: parsed.value });
                if (parsed.format && !this.columns()?.[col]?.type) formatChanges[cellRef(row, col)] = { ...this.formats()[cellRef(row, col)], type: parsed.format };
            })
        );
        this.applyCells(changes, formatChanges);
        const width = Math.max(...rows.map((line) => line.length));
        this.setSelection({ row: top, col: left }, { row: top + rows.length - 1, col: left + width - 1 });
        this.announce(formatMessage(this.texts().cellsPasted, { count: changes.length }, this.messageLocale()));
    }

    /******************** Files ********************/

    openImport(): void {
        this.fileInputRef()?.nativeElement.click();
    }

    async onFileChosen(event: Event): Promise<void> {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        if (!file) return;
        try {
            if (/\.csv$/i.test(file.name) || file.type === 'text/csv') await this.importCsv(file);
            else await this.importXlsx(file);
        } catch {
            this.announce(formatMessage(this.texts().importFailed, { name: file.name }, this.messageLocale()));
        }
        this.focus();
    }

    private download(blob: Blob, name: string): void {
        if (!isPlatformBrowser(this.platformId) || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
        const url = URL.createObjectURL(blob);
        const link = this.document.createElement('a');
        link.href = url;
        link.download = name;
        link.style.display = 'none';
        this.document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    /******************** Announcements and popups ********************/

    /** Announces a message in the live region; `throttled` messages wait for the keyboard to settle, so moving with the arrows is not read cell by cell. */
    private announce(message: string, throttled = false): void {
        clearTimeout(this.announceTimer);
        const set = () => this.announcement.set(this.announcement() === message ? `${message} ` : message);
        if (throttled && isPlatformBrowser(this.platformId)) this.announceTimer = setTimeout(set, 300);
        else set();
    }

    optionId(index: number): string {
        return `${this.listboxId}_${index}`;
    }

    private updatePopupPosition(): void {
        if (!this.editing() || (!this.suggestionsOpen() && !this.signatureHint())) return;
        const input = this.activeEditorInput();
        if (!input) return;
        const host = this.el.nativeElement as HTMLElement;
        const hostRect = host.getBoundingClientRect();
        const rect = input.getBoundingClientRect();
        const rtl = this.isRtl();
        const top = Math.round(rect.bottom - hostRect.top + 4);
        const start = Math.round(rtl ? hostRect.right - rect.right : rect.left - hostRect.left);
        const current = this.popupPosition();
        if (current.top !== top || current.start !== start) this.popupPosition.set({ top, start });
    }
}

function sameRaw(a: SpreadsheetCellInput, b: SpreadsheetCellInput): boolean {
    if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
    return (a ?? null) === (b ?? null) || ((a === '' || a === null) && (b === '' || b === null));
}

/** Closes the parentheses left open at the end of a formula, as Excel does when a formula is committed. */
function closeParentheses(text: string): string {
    if (!text.startsWith('=')) return text;
    let depth = 0;
    let quoted = false;
    for (const char of text) {
        if (char === '"') quoted = !quoted;
        else if (!quoted && char === '(') depth++;
        else if (!quoted && char === ')') depth--;
    }
    return depth > 0 && !quoted ? text + ')'.repeat(depth) : text;
}

function mod(value: number, divisor: number): number {
    return ((value % divisor) + divisor) % divisor;
}

/** A1, $A$1, A$1, $A1, then A1 again. */
function cycleRefPart(part: string): string {
    const match = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)$/.exec(part);
    if (!match) return part;
    const [, colAbs, letters, rowAbs, digits] = match;
    const state = (colAbs ? 2 : 0) + (rowAbs ? 1 : 0);
    const next = state === 0 ? 3 : state === 3 ? 1 : state === 1 ? 2 : 0;
    return `${next & 2 ? '$' : ''}${letters}${next & 1 ? '$' : ''}${digits}`;
}

/** Moves the formats keyed by reference when rows or columns are inserted (delta > 0) or deleted (delta < 0). */
function shiftFormats<T>(formats: Record<string, T>, axis: 'row' | 'col', at: number, delta: number): Record<string, T> {
    const result: Record<string, T> = {};
    for (const [ref, format] of Object.entries(formats)) {
        const address = parseCellRef(ref);
        if (!address) continue;
        const index = axis === 'row' ? address.row : address.col;
        let next = index;
        if (delta > 0 && index >= at) next = index + delta;
        if (delta < 0) {
            if (index >= at && index < at - delta) continue;
            if (index >= at - delta) next = index + delta;
        }
        result[axis === 'row' ? cellRef(next, address.col) : cellRef(address.row, next)] = format;
    }
    return result;
}

function shiftWidths(widths: Record<number, number>, at: number, delta: number): Record<number, number> {
    const result: Record<number, number> = {};
    for (const [key, width] of Object.entries(widths)) {
        const index = Number(key);
        if (delta > 0) result[index >= at ? index + delta : index] = width;
        else if (index < at) result[index] = width;
        else if (index >= at - delta) result[index + delta] = width;
    }
    return result;
}

/** The Excel number format of a display format. */
function numFmtOf(display: DisplayFormat, locale: string | undefined): string | undefined {
    switch (display.type) {
        case 'number':
            return '#,##0.00';
        case 'currency': {
            let symbol = display.currency || 'USD';
            try {
                symbol = new Intl.NumberFormat(locale, { style: 'currency', currency: display.currency || 'USD', currencyDisplay: 'narrowSymbol' }).formatToParts(1).find((part) => part.type === 'currency')?.value ?? symbol;
            } catch {
                // keeps the code
            }
            return `"${symbol.replace(/"/g, '')}"#,##0.00`;
        }
        case 'percent':
            return '0.00%';
        case 'date':
            return 'm/d/yyyy';
        case 'datetime':
            return 'm/d/yyyy h:mm';
        case 'text':
            return '@';
    }
    return undefined;
}

/** The format of a cell from the Excel number format of a file. */
/** Width of a column of a file, in characters of the default font (7 pixels, with 5 pixels of padding), as Excel computes it. */
function pixelsToChars(pixels: number): number {
    return Math.max(0, Math.round(((pixels - 5) / 7) * 100) / 100);
}

/** Pixels of a width of a file: the inverse of `pixelsToChars`. */
function charsToPixels(chars: number): number {
    return Math.round(chars * 7 + 5);
}

function formatFromCode(code: string): SpreadsheetCellFormat | undefined {
    // [$-409] and [$-F800] name a locale, [Red] a color and [<0] a condition: they are not part of the type
    const withoutLocale = code.replace(/\[\$-[^\]]*\]/g, '');
    const cleaned = withoutLocale
        .replace(/"[^"]*"/g, (quoted) => (/[$€£¥]/.test(quoted) ? '$' : ''))
        .replace(/\\./g, '')
        .replace(/\[[^\]]*\]/g, (tag) => (/^\[[hms]+\]$/i.test(tag) ? tag.slice(1, -1) : ''));
    if (/%/.test(cleaned)) return { type: 'percent' };
    if (/[dy]/i.test(cleaned) || (/[mhs]/i.test(cleaned) && !/[#0?]/.test(cleaned))) return { type: /[hs]/i.test(cleaned) ? 'datetime' : 'date' };
    const tag = /\[\$([^\]-]+)(?:-[^\]]*)?\]/.exec(withoutLocale)?.[1];
    if (tag || /[$€£¥]/.test(withoutLocale)) {
        const symbols = tag ?? withoutLocale;
        const currency = tag && /^[A-Z]{3}$/.test(tag) ? tag : /€/.test(symbols) ? 'EUR' : /£/.test(symbols) ? 'GBP' : /¥/.test(symbols) ? 'JPY' : 'USD';
        return { type: 'currency', currency };
    }
    if (/[#0]/.test(cleaned)) return { type: 'number' };
    if (cleaned.trim() === '@') return { type: 'text' };
    return undefined;
}

@NgModule({
    imports: [Spreadsheet, SharedModule],
    exports: [Spreadsheet, SharedModule]
})
export class SpreadsheetModule {}
