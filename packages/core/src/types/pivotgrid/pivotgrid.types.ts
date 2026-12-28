import type { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { ButtonPassThrough } from '@exhaustive-ui/core/types/button';
import type { ContextMenuPassThrough } from '@exhaustive-ui/core/types/contextmenu';
import type { DialogPassThrough } from '@exhaustive-ui/core/types/dialog';
import type { ListBoxPassThrough } from '@exhaustive-ui/core/types/listbox';
import type { MenuPassThrough } from '@exhaustive-ui/core/types/menu';
import type { PopoverPassThrough } from '@exhaustive-ui/core/types/popover';
import type { SelectPassThrough } from '@exhaustive-ui/core/types/select';
import type { TablePassThrough } from '@exhaustive-ui/core/types/table';

/**
 * Type of the values of a field: it decides how its members are grouped, ordered and labelled. Inferred from the first value that is not empty
 * when undefined: numbers, booleans and `Date` objects keep their type, the rest is text.
 * @group Types
 */
export type PivotFieldType = 'string' | 'number' | 'date' | 'boolean';

/**
 * Grouping of a date field: each date falls in its year, quarter, month, week (starting on the first day of the week of the locale) or day, read
 * in the zone of the `DateAdapter`.
 * @group Types
 */
export type PivotDateGroup = 'year' | 'quarter' | 'month' | 'week' | 'day';

/**
 * Aggregation of a value field. `sum`, `avg`, `min` and `max` read the numbers and skip `null`, `undefined`, `NaN` and any value that is not a
 * number; `count` counts the records whose value is neither `null`, `undefined` nor `NaN`; `distinctCount` counts the distinct such values (dates by
 * their time). A function receives those values and the records of the cell, and returns the number to show.
 * @group Types
 */
export type PivotAggregate = 'sum' | 'avg' | 'count' | 'distinctCount' | 'min' | 'max' | PivotAggregateFunction;

/**
 * A custom aggregation: the values of the field in the records of a cell (without `null`, `undefined` and `NaN`), and those records.
 * @group Types
 */
export type PivotAggregateFunction<T = any> = (values: any[], records: T[]) => number | null | undefined;

/**
 * How the values are shown: as they are, or as a share of the grand total, of the total of their column or of the total of their row.
 * @group Types
 */
export type PivotShowAs = 'value' | 'percentOfGrandTotal' | 'percentOfColumnTotal' | 'percentOfRowTotal';

/**
 * Format of the numbers of a value field (`Intl.NumberFormatOptions`, in the locale of the component), or a function that writes a value.
 * @group Types
 */
export type PivotValueFormat = Intl.NumberFormatOptions | ((value: number, locale: string) => string);

/**
 * Label of a member of a row or column field: `Intl.NumberFormatOptions` for numbers, `Intl.DateTimeFormatOptions` for the days of a date field,
 * or a function that receives the value (for a date group, the {@link PivotDateMember}) and the locale.
 * @group Types
 */
export type PivotFieldFormat = Intl.NumberFormatOptions | Intl.DateTimeFormatOptions | ((value: any, locale: string) => string);

/**
 * The pivot as rows of cells with the number formats of its values, given by `toCells({ withFormats: true })`.
 * @group Interface
 */
export interface PivotCells {
    /** The cells: texts for the headers and labels, raw numbers for the values (fractions for percentages), `null` for empty cells. */
    cells: (string | number | null)[][];
    /** For each cell, the `Intl` number options its value is shown with; `null` for texts, empty cells and values written by a format function. */
    formats: (Intl.NumberFormatOptions | null)[][];
}

/**
 * A field of the records that the user can place in the rows, the columns or the values.
 * @group Interface
 */
export interface PivotField {
    /** Property of the records. */
    name: string;
    /** Text of the field in the headers and the field panel, the name by default. */
    header?: string;
    /** Type of the values, inferred when undefined. */
    type?: PivotFieldType;
    /** Label of the members in the headers. */
    format?: PivotFieldFormat;
    /** Order of the members, instead of the natural order of the type (text in the order of the locale, with numbers in their numeric order). */
    sort?: (a: any, b: any) => number;
    /** Grouping used when the date field is placed in the rows or columns without one, `year` by default. */
    dateGroup?: PivotDateGroup;
    /** Whether the field is hidden from the field panel; it can still be used in the layout. */
    hidden?: boolean;
}

/**
 * A field placed in the rows or the columns. A date field can be placed several times at different groupings, for example years then quarters.
 * @group Interface
 */
export interface PivotAxisField {
    /** Name of the field. */
    field: string;
    /** Grouping of a date field. */
    dateGroup?: PivotDateGroup;
    /** Text of the level, the header of the field by default. */
    header?: string;
}

/**
 * A value of the pivot: a field and its aggregation.
 * @group Interface
 */
export interface PivotValue<T = any> {
    /** Name of the field. */
    field: string;
    /** Aggregation, `sum` by default. */
    aggregate?: PivotAggregate | PivotAggregateFunction<T>;
    /** Text of the value, "Field (Aggregation)" by default. */
    header?: string;
    /** Format of the numbers. */
    format?: PivotValueFormat;
    /** How this value is shown, instead of the `showAs` of the layout. */
    showAs?: PivotShowAs;
}

/**
 * Condition on the labels of the members of a field.
 * @group Interface
 */
export interface PivotLabelCondition {
    operator: 'contains' | 'notContains' | 'startsWith' | 'endsWith' | 'equals' | 'notEquals';
    /** Text compared without case, in the locale of the component. */
    value: string;
}

/**
 * Condition on the totals of the members of a field: a member is kept when its total, for the value at `valueIndex` of the layout, meets it.
 * @group Interface
 */
export interface PivotValueCondition {
    operator: 'greaterThan' | 'greaterThanOrEqual' | 'lessThan' | 'lessThanOrEqual' | 'equals' | 'notEquals' | 'between' | 'notBetween';
    value: number;
    /** Upper bound of `between` and `notBetween`. */
    value2?: number;
    /** Index of the value in the layout, 0 by default. */
    valueIndex?: number;
}

/**
 * Keeps only the members with the highest (or lowest) totals of a field.
 * @group Interface
 */
export interface PivotTopFilter {
    count: number;
    /** `top` by default. */
    direction?: 'top' | 'bottom';
    /** Index of the value in the layout, 0 by default. */
    valueIndex?: number;
}

/**
 * Filter of a field, by key of the field (`name`, or `name:dateGroup` for a date group). The records it leaves out count nowhere, totals included.
 * Members are given as their values; `null` stands for the empty values, and the members of a date group as their keys (`2026`, `2026-Q1`,
 * `2026-03`, `2026-W09`, `2026-03-02`).
 *
 * A filter applies whether its field is in the rows, the columns or neither. The filters apply in a fixed order, whatever the order of their keys:
 * the levels of the rows, outermost first, then those of the columns, then the other keys in alphabetical order; the conditions on the totals
 * (`value`, `top`) of each are computed over the records the filters before it left.
 * @group Interface
 */
export interface PivotFilter {
    /** Members to keep: the others are left out. */
    include?: unknown[];
    /** Members to leave out. */
    exclude?: unknown[];
    /** Condition on the labels, as the grid shows them: a month under its year is `January`, a month on its own `January 2026`. */
    label?: PivotLabelCondition;
    /** Condition on the totals of the members, applied after the other filters. */
    value?: PivotValueCondition;
    /** The first members by their totals, applied after the other filters. */
    top?: PivotTopFilter;
}

/**
 * Sort of the pivot.
 * @group Interface
 */
export interface PivotSort {
    /** Order of the members of the fields, by key of the field (`name`, or `name:dateGroup`): `asc` by default. */
    fields?: Record<string, 'asc' | 'desc'>;
    /**
     * Sorts the rows, at every level, by the values of a column: its path of member keys (`[]` for the grand total column) and the index of the
     * value. Rows with the same value keep the order of their labels.
     */
    column?: { path: string[]; valueIndex?: number; direction: 'asc' | 'desc' };
}

/**
 * The view of a pivot: what goes in the rows, the columns and the values, the filters, the sort and the collapsed groups. It is plain data, so an
 * application can save it and restore it.
 * @group Interface
 */
export interface PivotLayout {
    /** Fields of the rows, outermost first. A field name stands for `{ field: name }`. */
    rows: (PivotAxisField | string)[];
    /** Fields of the columns, outermost first. */
    columns: (PivotAxisField | string)[];
    /** Values of the cells. Several values add a level of columns. */
    values: PivotValue[];
    /** Filters, by key of the field. */
    filters?: Record<string, PivotFilter>;
    /** Sort of the rows and the columns. */
    sort?: PivotSort;
    /** Keys of the collapsed row groups: the member keys of the path joined with `/` (a `/` or `%` inside a key is written `%2F` or `%25`). */
    collapsed?: string[];
    /** Keys of the collapsed column groups, written like `collapsed`. */
    collapsedColumns?: string[];
    /** How the values are shown, `value` by default. */
    showAs?: PivotShowAs;
}

/**
 * Member of a date group, passed to the `format` function of a date field.
 * @group Interface
 */
export interface PivotDateMember {
    group: PivotDateGroup;
    year: number;
    quarter?: number;
    month?: number;
    week?: number;
    day?: number;
}

/**
 * A cell of the pivot, in the cell events.
 * @group Interface
 */
export interface PivotCellEvent<T = any> {
    /** Member keys of the row, `[]` for the grand total row. */
    rowPath: string[];
    /** Member keys of the column, `[]` for the grand total column. */
    columnPath: string[];
    /** Labels of the row members. */
    rowLabels: string[];
    /** Labels of the column members. */
    columnLabels: string[];
    /** Index of the value in the layout. */
    valueIndex: number;
    /** The value shown, a share of a total when `showAs` asks for it; `null` for an empty cell. */
    value: number | null;
    /** The aggregated value. */
    rawValue: number | null;
    /** The records of the cell. */
    records: T[];
}

/**
 * Event emitted before the records of a cell are shown: call `preventDefault()` to show them in your own way.
 * @see {@link PivotGrid.drillDown}
 * @group Events
 */
export interface PivotDrillDownEvent<T = any> extends PivotCellEvent<T> {
    /** Keeps the dialog of the records closed. */
    preventDefault: () => void;
    /** Whether a listener called `preventDefault()`. */
    defaultPrevented: boolean;
}

/**
 * Event emitted when a group is expanded or collapsed.
 * @see {@link PivotGrid.expandedChange}
 * @group Events
 */
export interface PivotExpandedChangeEvent {
    /** `rows` or `columns`. */
    axis: 'rows' | 'columns';
    /** Member keys of the group. */
    path: string[];
    expanded: boolean;
}

/**
 * Context of the `cell` template: the content of a value cell.
 * @group Interface
 */
export interface PivotCellTemplateContext {
    /** The formatted value. */
    $implicit: string;
    /** The value shown, `null` for an empty cell. */
    value: number | null;
    /** The aggregated value. */
    rawValue: number | null;
    rowPath: string[];
    columnPath: string[];
    valueIndex: number;
    /** Whether the cell is in a total row or column. */
    total: boolean;
}

/**
 * Context of the `rowHeader` and `columnHeader` templates.
 * @group Interface
 */
export interface PivotHeaderTemplateContext {
    /** The label of the member. */
    $implicit: string;
    /** Member keys of the group, `[]` for a grand total. */
    path: string[];
    /** Name of the field of the level, undefined for totals and values. */
    field: string | undefined;
    /** `member`, `total`, `grandTotal` or `value`. */
    kind: 'member' | 'total' | 'grandTotal' | 'value';
}

/**
 * Custom templates of PivotGrid.
 * @group Templates
 */
export interface PivotGridTemplates {
    /** Content of the value cells. */
    cell(context: PivotCellTemplateContext): TemplateRef<PivotCellTemplateContext>;
    /** Content of the row headers. */
    rowHeader(context: PivotHeaderTemplateContext): TemplateRef<PivotHeaderTemplateContext>;
    /** Content of the column headers. */
    columnHeader(context: PivotHeaderTemplateContext): TemplateRef<PivotHeaderTemplateContext>;
    /** Content at the start of the toolbar. */
    toolbarStart(): TemplateRef<void>;
    /** Content at the end of the toolbar, before the export button. */
    toolbarEnd(): TemplateRef<void>;
}

/**
 * Texts of the aggregations.
 * @group Interface
 */
export interface PivotAggregateLabels {
    sum: string;
    avg: string;
    count: string;
    distinctCount: string;
    min: string;
    max: string;
    custom: string;
}

/**
 * Texts of the ways to show the values.
 * @group Interface
 */
export interface PivotShowAsLabels {
    value: string;
    percentOfGrandTotal: string;
    percentOfColumnTotal: string;
    percentOfRowTotal: string;
}

/**
 * Texts of the date groups.
 * @group Interface
 */
export interface PivotDateGroupLabels {
    year: string;
    quarter: string;
    month: string;
    week: string;
    day: string;
}

/**
 * Texts of the label conditions of the filter.
 * @group Interface
 */
export interface PivotConditionLabels {
    none: string;
    contains: string;
    notContains: string;
    startsWith: string;
    endsWith: string;
    equals: string;
    notEquals: string;
}

/**
 * Texts of PivotGrid, replaceable through the `labels` input or the `pivotGrid` section of the translation. Messages use the ICU syntax of
 * `formatMessage`: `{name}` placeholders and plural branches.
 * @group Interface
 */
export interface PivotGridLabels {
    grid: string;
    toolbar: string;
    fields: string;
    fieldPanel: string;
    availableFields: string;
    rows: string;
    columns: string;
    values: string;
    swapAxes: string;
    expandAll: string;
    collapseAll: string;
    showAs: string;
    heatmap: string;
    export: string;
    showAsOptions: PivotShowAsLabels;
    aggregates: PivotAggregateLabels;
    dateGroups: PivotDateGroupLabels;
    valueHeader: string;
    dateFieldHeader: string;
    grandTotal: string;
    total: string;
    empty: string;
    noValue: string;
    yes: string;
    no: string;
    quarterLabel: string;
    quarterYearLabel: string;
    weekLabel: string;
    weekYearLabel: string;
    addToRows: string;
    addToColumns: string;
    addToValues: string;
    moveToRows: string;
    moveToColumns: string;
    moveUp: string;
    moveDown: string;
    remove: string;
    fieldActions: string;
    filterField: string;
    filtered: string;
    groupBy: string;
    dropHere: string;
    allFieldsUsed: string;
    aggregation: string;
    records: string;
    showRecords: string;
    idle: string;
    recordsTitle: string;
    close: string;
    apply: string;
    clear: string;
    members: string;
    condition: string;
    conditionValue: string;
    conditions: PivotConditionLabels;
    sortAscending: string;
    sortDescending: string;
    clearSort: string;
    expand: string;
    collapse: string;
    expandLevel: string;
    collapseLevel: string;
    copy: string;
    contextMenu: string;
    noData: string;
    cellLabel: string;
    fieldAdded: string;
    fieldMoved: string;
    fieldReordered: string;
    fieldRemoved: string;
    axesSwapped: string;
    sortedBy: string;
    ascending: string;
    descending: string;
    sortCleared: string;
    expanded: string;
    collapsed: string;
    allExpanded: string;
    allCollapsed: string;
    filterApplied: string;
    filterCleared: string;
    copied: string;
    exported: string;
    showAsChanged: string;
    heatmapShown: string;
    heatmapHidden: string;
    keyboardHelp: string;
    dragHint: string;
}

/**
 * Defines valid pass-through options in PivotGrid.
 * @template I Type of instance.
 *
 * @see {@link PivotGridPassThrough}
 * @group Interface
 */
export interface PivotGridPassThroughOptions<I = unknown> {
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
    /** Used to pass attributes to the Select of the "Show as" option. */
    pcShowAs?: SelectPassThrough;
    /** Used to pass attributes to the element around the field panel and the grid. */
    body?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the field panel. */
    fieldPanel?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the zones of the field panel. */
    zone?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the titles of the zones. */
    zoneTitle?: PassThroughOption<HTMLElement, I>;
    /** Used to pass attributes to the fields of the field panel. */
    chip?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the buttons of the fields. */
    chipButton?: PassThroughOption<HTMLButtonElement, I>;
    /** Used to pass attributes to the Select components of the values. */
    pcValueSelect?: SelectPassThrough;
    /** Used to pass attributes to the Menu of the actions of a field. */
    pcFieldMenu?: MenuPassThrough;
    /** Used to pass attributes to the scrollable treegrid. */
    viewport?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the header of the grid. */
    head?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the top left cell. */
    corner?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the column headers. */
    columnHeader?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the rows. */
    row?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the row headers. */
    rowHeader?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the value cells. */
    cell?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the expand and collapse buttons. */
    toggler?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the status bar. */
    statusBar?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the ContextMenu of the grid. */
    pcContextMenu?: ContextMenuPassThrough;
    /** Used to pass attributes to the Popover of the field filter. */
    pcFilterPopover?: PopoverPassThrough;
    /** Used to pass attributes to the Listbox of the field filter. */
    pcFilterList?: ListBoxPassThrough;
    /** Used to pass attributes to the Button components of the field filter. */
    pcFilterButton?: ButtonPassThrough;
    /** Used to pass attributes to the Dialog of the records. */
    pcRecordsDialog?: DialogPassThrough;
    /** Used to pass attributes to the Table of the records. */
    pcRecordsTable?: TablePassThrough;
}

/**
 * Defines valid pass-through options in PivotGrid.
 * @see {@link PivotGridPassThroughOptions}
 * @template I Type of instance.
 */
export type PivotGridPassThrough<I = unknown> = PassThrough<I, PivotGridPassThroughOptions<I>>;
