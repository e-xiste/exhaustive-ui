import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterRenderEffect,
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
import { FormsModule } from '@angular/forms';
import { MenuItem, SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { Button } from '@exhaustive-ui/core/button';
import { formatMessage, injectFormatLocale, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { ContextMenu, ContextMenuModule } from '@exhaustive-ui/core/contextmenu';
import { DateAdapter, dateTimeFormat } from '@exhaustive-ui/core/date';
import { Dialog } from '@exhaustive-ui/core/dialog';
import { Listbox } from '@exhaustive-ui/core/listbox';
import { Menu } from '@exhaustive-ui/core/menu';
import { Popover } from '@exhaustive-ui/core/popover';
import { Select } from '@exhaustive-ui/core/select';
import { TableModule } from '@exhaustive-ui/core/table';
import type {
    PivotAggregate,
    PivotAxisField,
    PivotCellEvent,
    PivotCells,
    PivotCellTemplateContext,
    PivotDateGroup,
    PivotDateMember,
    PivotDrillDownEvent,
    PivotExpandedChangeEvent,
    PivotField,
    PivotFilter,
    PivotGridLabels,
    PivotGridPassThrough,
    PivotHeaderTemplateContext,
    PivotLabelCondition,
    PivotLayout,
    PivotShowAs,
    PivotValue
} from '@exhaustive-ui/core/types/pivotgrid';
import { isRtl, logicalArrowKey } from '@exhaustive-ui/core/utils';
import { columnName, downloadXlsx, type XlsxCell, type XlsxSheet } from '@exhaustive-ui/core/xlsx';
import { uuid } from '@exhaustive-ui/utils';
import { computePivot, pivotShownValue, type PivotAxis, type PivotResult } from './engine/compute';
import { createKeyReader, inferFieldType, isPivotDateGroup, PIVOT_EMPTY_KEY, pivotFilterMemberKey, type PivotLevel, resolvePivotLevel } from './engine/members';
import { compareNumbers, pivotColumnLayout, pivotLeafRange, pivotNodeOf, pivotPath, pivotPathLabels, pivotVisibleRows, sortPivotAxis, type PivotColumn, type PivotHeaderCell } from './engine/view';
import { PivotGridStyle } from './style/pivotgridstyle';

/**
 * Default texts of PivotGrid.
 * @group Constants
 */
export const PIVOTGRID_DEFAULT_LABELS: PivotGridLabels = {
    grid: 'Pivot table',
    toolbar: 'Pivot table tools',
    fields: 'Fields',
    fieldPanel: 'Field list',
    availableFields: 'Available fields',
    rows: 'Rows',
    columns: 'Columns',
    values: 'Values',
    swapAxes: 'Swap axes',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    showAs: 'Show as',
    heatmap: 'Heat map',
    export: 'Export',
    showAsOptions: {
        value: 'Value',
        percentOfGrandTotal: '% of grand total',
        percentOfColumnTotal: '% of column total',
        percentOfRowTotal: '% of row total'
    },
    aggregates: {
        sum: 'Sum',
        avg: 'Average',
        count: 'Count',
        distinctCount: 'Distinct count',
        min: 'Min',
        max: 'Max',
        custom: 'Custom'
    },
    dateGroups: {
        year: 'Year',
        quarter: 'Quarter',
        month: 'Month',
        week: 'Week',
        day: 'Day'
    },
    valueHeader: '{field} ({aggregate})',
    dateFieldHeader: '{field} ({group})',
    grandTotal: 'Grand total',
    total: '{name} total',
    empty: '(blank)',
    noValue: 'no value',
    yes: 'Yes',
    no: 'No',
    quarterLabel: 'Q{quarter}',
    quarterYearLabel: 'Q{quarter} {year}',
    weekLabel: 'W{week}',
    weekYearLabel: 'W{week} {year}',
    addToRows: 'Add {field} to rows',
    addToColumns: 'Add {field} to columns',
    addToValues: 'Add {field} to values',
    moveToRows: 'Move {field} to rows',
    moveToColumns: 'Move {field} to columns',
    moveUp: 'Move up',
    moveDown: 'Move down',
    remove: 'Remove {field}',
    fieldActions: 'Actions for {field}',
    filterField: 'Filter {field}',
    filtered: 'Filtered',
    groupBy: 'Group by',
    dropHere: 'Drag a field here',
    allFieldsUsed: 'All fields are in use',
    aggregation: 'Aggregation of {field}',
    records: '{count, plural, one {# record} other {# records}}',
    showRecords: 'Show records',
    idle: 'Select a cell to see the records behind it',
    recordsTitle: '{path}: {count, plural, one {# record} other {# records}}',
    close: 'Close',
    apply: 'Apply',
    clear: 'Clear',
    members: 'Values of {field}',
    condition: 'Label condition',
    conditionValue: 'Text of the condition',
    conditions: {
        none: 'No condition',
        contains: 'Contains',
        notContains: 'Does not contain',
        startsWith: 'Starts with',
        endsWith: 'Ends with',
        equals: 'Equals',
        notEquals: 'Does not equal'
    },
    sortAscending: 'Sort ascending',
    sortDescending: 'Sort descending',
    clearSort: 'Clear sort',
    expand: 'Expand',
    collapse: 'Collapse',
    expandLevel: 'Expand all of {field}',
    collapseLevel: 'Collapse all of {field}',
    copy: 'Copy',
    contextMenu: 'Pivot table actions',
    noData: 'No data',
    cellLabel: '{row}, {column}, {value}: {text}',
    fieldAdded: '{field} added to {zone}',
    fieldMoved: '{field} moved to {zone}',
    fieldReordered: '{field} moved to position {position} of {zone}',
    fieldRemoved: '{field} removed',
    axesSwapped: 'Rows and columns swapped',
    sortedBy: 'Sorted by {column}, {direction}',
    ascending: 'ascending',
    descending: 'descending',
    sortCleared: 'Sort cleared',
    expanded: '{name} expanded',
    collapsed: '{name} collapsed',
    allExpanded: 'All groups expanded',
    allCollapsed: 'All groups collapsed',
    filterApplied: '{field} filtered: {shown} of {count, plural, one {# value} other {# values}} shown',
    filterCleared: 'Filter of {field} cleared',
    copied: '{count, plural, one {# cell copied} other {# cells copied}}',
    exported: '{name} exported',
    showAsChanged: 'Show as: {mode}',
    heatmapShown: 'Heat map shown',
    heatmapHidden: 'Heat map hidden',
    keyboardHelp:
        'Arrow keys move between the cells. On a row header, right and left arrows expand and collapse the group. Enter shows the records of a value cell or sorts by a column header, Space selects a cell, Shift with the arrows extends the selection, Control C copies it, Shift F10 opens the actions.',
    dragHint: 'Drag the fields between the zones, or use the buttons of each field.'
};

const ICONS = {
    fields: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 4v16',
    swap: 'M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3',
    export: 'M12 3v12M7 10l5 5 5-5M5 21h14',
    rows: 'M4 6h16M4 12h16M4 18h16',
    columns: 'M6 4v16M12 4v16M18 4v16',
    values: 'M18 5H7l6 7-6 7h11',
    move: 'M7 7h11l-3-3M17 17H6l3 3',
    remove: 'M6 6l12 12M18 6L6 18',
    filter: 'M4 5h16l-6 7.5V19l-4-2v-4.5z',
    chevron: 'm6 9 6 6 6-6',
    sortDown: 'M12 5v14M6 13l6 6 6-6',
    sortUp: 'M12 19V5M6 11l6-6 6 6'
};

const DATE_GROUPS: PivotDateGroup[] = ['year', 'quarter', 'month', 'week', 'day'];
const SHOW_AS: PivotShowAs[] = ['value', 'percentOfGrandTotal', 'percentOfColumnTotal', 'percentOfRowTotal'];
const AGGREGATES = ['sum', 'avg', 'count', 'distinctCount', 'min', 'max'] as const;
const CONDITIONS: PivotLabelCondition['operator'][] = ['contains', 'notContains', 'startsWith', 'endsWith', 'equals', 'notEquals'];
const OVERSCAN_ROWS = 6;
const OVERSCAN_COLUMNS = 3;
const DRAG_THRESHOLD = 4;
const EMPTY_LAYOUT: PivotLayout = { rows: [], columns: [], values: [] };
const EMPTY_DATA: any[] = [];

type Zone = 'rows' | 'columns' | 'values';
type DropZone = Zone | 'available';

/** Position of the focus: a header cell (by header row and column), or a body row (by its node, -1 for none) and a column; column -1 is the row header. */
interface FocusPosition {
    header: boolean;
    headerRow: number;
    node: number;
    column: number;
}

interface CellView {
    column: number;
    id: string;
    text: string;
    className: string | undefined;
    background: string | null;
    label: string;
    selected: boolean;
    total: boolean;
    context: PivotCellTemplateContext | null;
}

interface RowView {
    index: number;
    node: number;
    id: string;
    headerId: string;
    top: number;
    level: number;
    posinset: number;
    setsize: number;
    expanded: boolean | null;
    group: boolean;
    grand: boolean;
    label: string;
    indent: number;
    className: string | undefined;
    headerClass: string | undefined;
    cells: CellView[];
    context: PivotHeaderTemplateContext | null;
}

interface HeaderCellView {
    key: string;
    id: string;
    cell: PivotHeaderCell;
    x: number;
    width: number;
    height: number;
    label: string;
    className: string | undefined;
    sort: 'ascending' | 'descending' | null;
    context: PivotHeaderTemplateContext | null;
}

interface PanelChip {
    key: string;
    zone: DropZone;
    index: number;
    field: string;
    label: string;
    filterKey: string;
    filtered: boolean;
    isDate: boolean;
    dateGroup: PivotDateGroup | undefined;
    aggregate?: string;
    custom?: boolean;
}

interface DragState {
    chip: PanelChip;
    pointerId: number;
    startX: number;
    startY: number;
    x: number;
    y: number;
    started: boolean;
    target: { zone: DropZone; index: number } | null;
}

/** Letters and marks of the right-to-left scripts. */
const RTL_TEXT = /[\u0590-\u08ff\u200f\ufb1d-\ufdff\ufe70-\ufeff]/;

const LATIN = /[A-Za-z]/;

const BIDI_ISOLATES = /[\u2066-\u2069]/g;

/**
 * Formats a number, and in a right-to-left format isolates a currency written in Latin letters (`US$` in Arabic), which the bidirectional
 * algorithm would otherwise split from its symbol (`$US`).
 */
function formatIsolated(formatter: Intl.NumberFormat, value: number): string {
    const text = formatter.format(value);
    if (!RTL_TEXT.test(text) || !LATIN.test(text)) return text;
    return formatter
        .formatToParts(value)
        .map((part) => (part.type === 'currency' && LATIN.test(part.value) ? `\u2066${part.value}\u2069` : part.value))
        .join('');
}

interface FilterState {
    key: string;
    field: string;
    label: string;
    /** The members: `value` is the member key, `member` the value written in the filter. */
    options: { label: string; value: string; member: unknown }[];
    selected: string[];
    /** Whether the filter lists the members to keep (`include`) or those to leave out. */
    mode: 'include' | 'exclude';
    operator: PivotLabelCondition['operator'] | 'none';
    text: string;
}

interface Selection {
    anchor: { node: number; column: number };
    focus: { node: number; column: number };
}

/** Deep equality of layout parts; functions are compared by reference. */
function sameValue(a: unknown, b: unknown): boolean {
    if (a === b) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) {
        const other = b as unknown[];
        return a.length === other.length && a.every((item, i) => sameValue(item, other[i]));
    }
    const ka = Object.keys(a as object).filter((k) => (a as any)[k] !== undefined);
    const kb = Object.keys(b as object).filter((k) => (b as any)[k] !== undefined);
    return ka.length === kb.length && ka.every((k) => sameValue((a as any)[k], (b as any)[k]));
}

function axisSpec(item: PivotAxisField | string): PivotAxisField {
    return typeof item === 'string' ? { field: item } : item;
}

/**
 * PivotGrid summarizes flat records in a cross table: fields in the rows and the columns, aggregated values in the cells, with subtotals and grand
 * totals, filters, sorting by label or by value, date grouping, drill-down to the records, a heat map, a field panel with drag and drop and keyboard
 * equivalents, virtualized rows and columns, and an Excel export. The layout is plain data, so a view can be saved and restored.
 * @group Components
 */
@Component({
    selector: 'p-pivot-grid, p-pivotgrid',
    standalone: true,
    imports: [NgTemplateOutlet, FormsModule, SharedModule, BindModule, ContextMenuModule, Select, Dialog, Listbox, Popover, Menu, Button, TableModule],
    template: `
        @if (showToolbar()) {
            <div [class]="cx('toolbar')" role="toolbar" [attr.aria-label]="texts().toolbar" [attr.aria-controls]="viewportId" [pBind]="ptm('toolbar')">
                @if (toolbarStartTemplate()) {
                    <ng-container *ngTemplateOutlet="toolbarStartTemplate()!" />
                }
                <button type="button" [class]="cx('toolbarButton')" [attr.aria-pressed]="fieldPanelOn()" [attr.aria-controls]="fieldPanelOn() ? fieldPanelId : null" [disabled]="disabled()" (click)="toggleFieldPanel()" [pBind]="ptm('toolbarButton')">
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
                        <path [attr.d]="icons.fields" />
                    </svg>
                    <span>{{ texts().fields }}</span>
                </button>
                <button type="button" [class]="cx('toolbarButton')" [disabled]="disabled() || readonly()" (click)="swapAxes()" [pBind]="ptm('toolbarButton')">
                    <svg [class]="cx('toolbarIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [pBind]="ptm('toolbarIcon')">
                        <path [attr.d]="icons.swap" />
                    </svg>
                    <span>{{ texts().swapAxes }}</span>
                </button>
                <span [class]="cx('toolbarSeparator')" aria-hidden="true" [pBind]="ptm('toolbarSeparator')"></span>
                <button type="button" [class]="cx('toolbarButton')" [disabled]="disabled()" (click)="expandAll()" [pBind]="ptm('toolbarButton')">{{ texts().expandAll }}</button>
                <button type="button" [class]="cx('toolbarButton')" [disabled]="disabled()" (click)="collapseAll()" [pBind]="ptm('toolbarButton')">{{ texts().collapseAll }}</button>
                <span [class]="cx('toolbarSeparator')" aria-hidden="true" [pBind]="ptm('toolbarSeparator')"></span>
                <span [class]="cx('toolbarLabel')" [attr.id]="showAsLabelId">{{ texts().showAs }}</span>
                <p-select
                    [class]="cx('pcShowAs')"
                    [options]="showAsOptions()"
                    optionLabel="label"
                    optionValue="value"
                    [ariaLabelledBy]="showAsLabelId"
                    [ngModel]="layoutShowAs()"
                    [ngModelOptions]="{ standalone: true }"
                    [disabled]="disabled()"
                    size="small"
                    appendTo="body"
                    [unstyled]="unstyled()"
                    [pt]="ptm('pcShowAs')"
                    (ngModelChange)="setShowAs($event)"
                />
                <button type="button" [class]="cx('toolbarButton')" [attr.aria-pressed]="heatmapOn()" [disabled]="disabled()" (click)="toggleHeatmap()" [pBind]="ptm('toolbarButton')">
                    <svg [class]="cx('toolbarIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true" focusable="false" [pBind]="ptm('toolbarIcon')">
                        <rect x="3" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="3" width="7" height="7" rx="1" fill="currentColor" fill-opacity=".35" />
                        <rect x="3" y="14" width="7" height="7" rx="1" fill="currentColor" fill-opacity=".7" />
                        <rect x="14" y="14" width="7" height="7" rx="1" />
                    </svg>
                    <span>{{ texts().heatmap }}</span>
                </button>
                <span [class]="cx('toolbarSpacer')"></span>
                @if (toolbarEndTemplate()) {
                    <ng-container *ngTemplateOutlet="toolbarEndTemplate()!" />
                }
                <button type="button" [class]="cx('toolbarButton')" [disabled]="disabled()" (click)="exportXlsx()" [pBind]="ptm('toolbarButton')">
                    <svg [class]="cx('toolbarIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [pBind]="ptm('toolbarIcon')">
                        <path [attr.d]="icons.export" />
                    </svg>
                    <span>{{ texts().export }}</span>
                </button>
            </div>
        }
        <div [class]="cx('body')" [pBind]="ptm('body')">
            @if (fieldPanelOn()) {
                <div [class]="cx('fieldPanel')" [attr.id]="fieldPanelId" role="region" [attr.aria-label]="fieldPanelLabel()" [attr.aria-describedby]="dragHintId" [pBind]="ptm('fieldPanel')">
                    <span [attr.id]="dragHintId" hidden>{{ texts().dragHint }}</span>
                    <div>
                        <p [class]="cx('zoneTitle')" [attr.id]="zoneIds.available" [pBind]="ptm('zoneTitle')">{{ texts().availableFields }}</p>
                        <div [class]="cx('zone', { list: true, over: dropZone() === 'available' })" role="list" [attr.aria-labelledby]="zoneIds.available" data-p-zone="available" [pBind]="ptm('zone')">
                            @for (chip of availableChips(); track chip.key) {
                                <div [class]="cx('chip', { dragging: dragKey() === chip.key, filtered: chip.filtered })" role="listitem" [attr.data-p-chip]="chip.key" (pointerdown)="onChipPointerDown($event, chip)" [pBind]="ptm('chip')">
                                    <svg [class]="cx('grip')" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                                        <circle cx="9" cy="6" r="1.6" />
                                        <circle cx="15" cy="6" r="1.6" />
                                        <circle cx="9" cy="12" r="1.6" />
                                        <circle cx="15" cy="12" r="1.6" />
                                        <circle cx="9" cy="18" r="1.6" />
                                        <circle cx="15" cy="18" r="1.6" />
                                    </svg>
                                    <bdi [class]="cx('chipLabel')">{{ chip.label }}</bdi>
                                    @if (chip.filtered) {
                                        <button
                                            type="button"
                                            [class]="cx('chipButton', { active: true })"
                                            [attr.aria-label]="message('filterField', { field: chip.label })"
                                            [attr.title]="message('filterField', { field: chip.label }) + ' (' + texts().filtered + ')'"
                                            aria-pressed="true"
                                            aria-haspopup="dialog"
                                            [disabled]="!editable()"
                                            (click)="openFilter($event, chip)"
                                            [pBind]="ptm('chipButton')"
                                        >
                                            <svg [class]="cx('chipIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true" focusable="false"><path [attr.d]="icons.filter" /></svg>
                                        </button>
                                    }
                                    <button
                                        type="button"
                                        [class]="cx('chipButton', { active: false })"
                                        [attr.aria-label]="message('addToRows', { field: chip.label })"
                                        [attr.title]="message('addToRows', { field: chip.label })"
                                        [disabled]="!editable()"
                                        (click)="addField(chip, 'rows')"
                                        [pBind]="ptm('chipButton')"
                                    >
                                        <svg [class]="cx('chipIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path [attr.d]="icons.rows" /></svg>
                                    </button>
                                    <button
                                        type="button"
                                        [class]="cx('chipButton', { active: false })"
                                        [attr.aria-label]="message('addToColumns', { field: chip.label })"
                                        [attr.title]="message('addToColumns', { field: chip.label })"
                                        [disabled]="!editable()"
                                        (click)="addField(chip, 'columns')"
                                        [pBind]="ptm('chipButton')"
                                    >
                                        <svg [class]="cx('chipIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path [attr.d]="icons.columns" /></svg>
                                    </button>
                                    <button
                                        type="button"
                                        [class]="cx('chipButton', { active: false })"
                                        [attr.aria-label]="message('addToValues', { field: chip.label })"
                                        [attr.title]="message('addToValues', { field: chip.label })"
                                        [disabled]="!editable()"
                                        (click)="addField(chip, 'values')"
                                        [pBind]="ptm('chipButton')"
                                    >
                                        <svg [class]="cx('chipIcon', { flip: true })" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                            <path [attr.d]="icons.values" />
                                        </svg>
                                    </button>
                                </div>
                            } @empty {
                                <div [class]="cx('zoneEmpty')" role="listitem">{{ texts().allFieldsUsed }}</div>
                            }
                        </div>
                    </div>
                    @for (zone of axisZones; track zone) {
                        <div>
                            <p [class]="cx('zoneTitle')" [attr.id]="zoneIds[zone]" [pBind]="ptm('zoneTitle')">{{ zone === 'rows' ? texts().rows : texts().columns }}</p>
                            <div [class]="cx('zone', { list: false, over: dropZone() === zone })" role="list" [attr.aria-labelledby]="zoneIds[zone]" [attr.data-p-zone]="zone" [pBind]="ptm('zone')">
                                @for (chip of zoneChips()[zone]; track chip.key; let i = $index) {
                                    @if (dropIndex(zone) === i) {
                                        <div [class]="cx('dropIndicator')" aria-hidden="true"></div>
                                    }
                                    <div [class]="cx('chip', { dragging: dragKey() === chip.key, filtered: chip.filtered })" role="listitem" [attr.data-p-chip]="chip.key" (pointerdown)="onChipPointerDown($event, chip)" [pBind]="ptm('chip')">
                                        <button
                                            type="button"
                                            [class]="cx('chipButton', { active: false })"
                                            data-p-grip="true"
                                            aria-haspopup="menu"
                                            [attr.aria-label]="message('fieldActions', { field: chip.label })"
                                            [attr.title]="message('fieldActions', { field: chip.label })"
                                            [disabled]="!editable()"
                                            (click)="openFieldMenu($event, chip)"
                                            (keydown)="onChipKeydown($event, chip)"
                                            [pBind]="ptm('chipButton')"
                                        >
                                            <svg [class]="cx('grip')" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                                                <circle cx="9" cy="6" r="1.6" />
                                                <circle cx="15" cy="6" r="1.6" />
                                                <circle cx="9" cy="12" r="1.6" />
                                                <circle cx="15" cy="12" r="1.6" />
                                                <circle cx="9" cy="18" r="1.6" />
                                                <circle cx="15" cy="18" r="1.6" />
                                            </svg>
                                        </button>
                                        <bdi [class]="cx('chipLabel')">{{ chip.label }}</bdi>
                                        <button
                                            type="button"
                                            [class]="cx('chipButton', { active: chip.filtered })"
                                            [attr.aria-label]="message('filterField', { field: chip.label })"
                                            [attr.title]="chip.filtered ? message('filterField', { field: chip.label }) + ' (' + texts().filtered + ')' : message('filterField', { field: chip.label })"
                                            [attr.aria-pressed]="chip.filtered"
                                            aria-haspopup="dialog"
                                            [disabled]="!editable()"
                                            (click)="openFilter($event, chip)"
                                            [pBind]="ptm('chipButton')"
                                        >
                                            <svg [class]="cx('chipIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true" focusable="false"><path [attr.d]="icons.filter" /></svg>
                                        </button>
                                        <button
                                            type="button"
                                            [class]="cx('chipButton', { active: false })"
                                            [attr.aria-label]="message(zone === 'rows' ? 'moveToColumns' : 'moveToRows', { field: chip.label })"
                                            [attr.title]="message(zone === 'rows' ? 'moveToColumns' : 'moveToRows', { field: chip.label })"
                                            [disabled]="!editable()"
                                            (click)="moveChip(chip, zone === 'rows' ? 'columns' : 'rows')"
                                            [pBind]="ptm('chipButton')"
                                        >
                                            <svg [class]="cx('chipIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                                <path [attr.d]="icons.move" />
                                            </svg>
                                        </button>
                                        <button
                                            type="button"
                                            [class]="cx('chipButton', { active: false })"
                                            [attr.aria-label]="message('remove', { field: chip.label })"
                                            [attr.title]="message('remove', { field: chip.label })"
                                            [disabled]="!editable()"
                                            (click)="removeChip(chip)"
                                            [pBind]="ptm('chipButton')"
                                        >
                                            <svg [class]="cx('chipIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path [attr.d]="icons.remove" /></svg>
                                        </button>
                                    </div>
                                }
                                @if (dropIndex(zone) === zoneChips()[zone].length) {
                                    <div [class]="cx('dropIndicator')" aria-hidden="true"></div>
                                }
                                @if (!zoneChips()[zone].length) {
                                    <div [class]="cx('zoneEmpty')" role="listitem">{{ texts().dropHere }}</div>
                                }
                            </div>
                        </div>
                    }
                    <div>
                        <p [class]="cx('zoneTitle')" [attr.id]="zoneIds.values" [pBind]="ptm('zoneTitle')">{{ texts().values }}</p>
                        <div [class]="cx('zone', { list: false, over: dropZone() === 'values' })" role="list" [attr.aria-labelledby]="zoneIds.values" data-p-zone="values" [pBind]="ptm('zone')">
                            @for (chip of zoneChips().values; track chip.key; let i = $index) {
                                @if (dropIndex('values') === i) {
                                    <div [class]="cx('dropIndicator')" aria-hidden="true"></div>
                                }
                                <div [class]="cx('chip', { dragging: dragKey() === chip.key, filtered: false, value: true })" role="listitem" [attr.data-p-chip]="chip.key" (pointerdown)="onChipPointerDown($event, chip)" [pBind]="ptm('chip')">
                                    <button
                                        type="button"
                                        [class]="cx('chipButton', { active: false })"
                                        data-p-grip="true"
                                        aria-haspopup="menu"
                                        [attr.aria-label]="message('fieldActions', { field: chip.label })"
                                        [attr.title]="message('fieldActions', { field: chip.label })"
                                        [disabled]="!editable()"
                                        (click)="openFieldMenu($event, chip)"
                                        (keydown)="onChipKeydown($event, chip)"
                                        [pBind]="ptm('chipButton')"
                                    >
                                        <svg [class]="cx('grip')" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                                            <circle cx="9" cy="6" r="1.6" />
                                            <circle cx="15" cy="6" r="1.6" />
                                            <circle cx="9" cy="12" r="1.6" />
                                            <circle cx="15" cy="12" r="1.6" />
                                            <circle cx="9" cy="18" r="1.6" />
                                            <circle cx="15" cy="18" r="1.6" />
                                        </svg>
                                    </button>
                                    <bdi [class]="cx('chipLabel')">{{ chip.label }}</bdi>
                                    @if (chip.custom) {
                                        <span [class]="cx('chipLabel')">{{ texts().aggregates.custom }}</span>
                                    } @else {
                                        <p-select
                                            [class]="cx('pcValueSelect')"
                                            [options]="aggregateOptions()"
                                            optionLabel="label"
                                            optionValue="value"
                                            [ariaLabel]="message('aggregation', { field: chip.label })"
                                            [ngModel]="chip.aggregate"
                                            [ngModelOptions]="{ standalone: true }"
                                            [disabled]="!editable()"
                                            size="small"
                                            appendTo="body"
                                            [unstyled]="unstyled()"
                                            [pt]="ptm('pcValueSelect')"
                                            (ngModelChange)="setAggregate(chip.index, $event)"
                                        />
                                    }
                                    <button
                                        type="button"
                                        [class]="cx('chipButton', { active: false })"
                                        [attr.aria-label]="message('remove', { field: chip.label })"
                                        [attr.title]="message('remove', { field: chip.label })"
                                        [disabled]="!editable()"
                                        (click)="removeChip(chip)"
                                        [pBind]="ptm('chipButton')"
                                    >
                                        <svg [class]="cx('chipIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path [attr.d]="icons.remove" /></svg>
                                    </button>
                                </div>
                            }
                            @if (dropIndex('values') === zoneChips().values.length) {
                                <div [class]="cx('dropIndicator')" aria-hidden="true"></div>
                            }
                            @if (!zoneChips().values.length) {
                                <div [class]="cx('zoneEmpty')" role="listitem">{{ texts().dropHere }}</div>
                            }
                        </div>
                    </div>
                </div>
            }
            <div
                #viewport
                [class]="cx('viewport')"
                [attr.id]="viewportId"
                role="treegrid"
                [style.max-height]="scrollHeight()"
                [attr.tabindex]="disabled() ? -1 : 0"
                [attr.aria-label]="ariaLabelledBy() ? null : ariaLabel() || texts().grid"
                [attr.aria-labelledby]="ariaLabelledBy()"
                [attr.aria-describedby]="helpId"
                [attr.aria-rowcount]="headerRows() + visibleRows().count"
                [attr.aria-colcount]="columnLayout().columns.length + 1"
                [attr.aria-multiselectable]="true"
                [attr.aria-readonly]="true"
                [attr.aria-disabled]="disabled() || null"
                (click)="onGridClick($event)"
                (dblclick)="onGridDoubleClick($event)"
                (contextmenu)="onContextMenu($event)"
                [pBind]="ptm('viewport')"
            >
                <div [class]="cx('content')" role="presentation" [style.width.px]="totalWidth()" [style.height.px]="headerHeight() + visibleRows().count * rowHeight()">
                    <div [class]="cx('head')" role="rowgroup" [style.height.px]="headerHeight()" [style.width.px]="totalWidth()" [pBind]="ptm('head')">
                        @for (headerRow of headerView(); track $index; let r = $index) {
                            <div [class]="cx('headerRow')" role="row" [attr.aria-rowindex]="r + 1" [style.top.px]="r * rowHeight()" [style.height.px]="rowHeight()" [style.width.px]="totalWidth()">
                                @if (r === 0) {
                                    <div
                                        [class]="cornerClass()"
                                        role="columnheader"
                                        [attr.id]="cornerId"
                                        aria-colindex="1"
                                        [attr.aria-rowspan]="headerRows() > 1 ? headerRows() : null"
                                        [style.width.px]="rowHeaderWidthPx()"
                                        [style.height.px]="headerHeight()"
                                        data-p-corner="true"
                                        [pBind]="ptm('corner')"
                                    >
                                        <bdi>{{ cornerLabel() }}</bdi>
                                    </div>
                                } @else {
                                    <div role="presentation" style="flex: none" [style.width.px]="rowHeaderWidthPx()"></div>
                                }
                                <div [class]="cx('track')" role="presentation" [style.width.px]="columnLayout().columns.length * columnWidthPx()">
                                    @for (h of headerRow; track h.key) {
                                        <div
                                            [class]="h.className"
                                            role="columnheader"
                                            [attr.id]="h.id"
                                            [attr.aria-colindex]="h.cell.column + 2"
                                            [attr.aria-colspan]="h.cell.span > 1 ? h.cell.span : null"
                                            [attr.aria-rowspan]="h.cell.rowSpan > 1 ? h.cell.rowSpan : null"
                                            [attr.aria-sort]="h.sort"
                                            [attr.aria-expanded]="h.cell.collapsible ? h.cell.expanded : null"
                                            [attr.data-p-header-row]="h.cell.row"
                                            [attr.data-p-header-col]="h.cell.column"
                                            [style.inset-inline-start.px]="h.x"
                                            [style.width.px]="h.width"
                                            [style.height.px]="h.height"
                                            [pBind]="columnHeaderPt()"
                                        >
                                            @if (h.cell.collapsible) {
                                                <span [class]="h.cell.expanded ? cls().toggler : cls().togglerCollapsed" aria-hidden="true" data-p-toggler="true" [pBind]="togglerPt()">
                                                    <svg [class]="cls().togglerIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                                                        <path [attr.d]="icons.chevron" />
                                                    </svg>
                                                </span>
                                            }
                                            @if (columnHeaderTemplate() && h.context) {
                                                <ng-container *ngTemplateOutlet="columnHeaderTemplate()!; context: h.context" />
                                            } @else {
                                                <bdi [class]="cls().headerText">{{ h.label }}</bdi>
                                            }
                                            @if (h.sort) {
                                                <svg [class]="cls().sortIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true" focusable="false">
                                                    <path [attr.d]="h.sort === 'descending' ? icons.sortDown : icons.sortUp" />
                                                </svg>
                                            }
                                        </div>
                                    }
                                </div>
                            </div>
                        }
                    </div>
                    <div [class]="cx('rows')" role="rowgroup" [style.height.px]="visibleRows().count * rowHeight()">
                        @for (row of rowsView(); track row.index) {
                            <div
                                [class]="row.className"
                                role="row"
                                [attr.id]="row.id"
                                [attr.aria-rowindex]="headerRows() + row.index + 1"
                                [attr.aria-level]="row.level"
                                [attr.aria-posinset]="row.posinset"
                                [attr.aria-setsize]="row.setsize"
                                [attr.aria-expanded]="row.expanded"
                                [attr.data-p-row]="row.index"
                                [style.top.px]="row.top"
                                [style.height.px]="rowHeight()"
                                [style.width.px]="totalWidth()"
                                [pBind]="rowPt()"
                            >
                                <div [class]="row.headerClass" role="rowheader" [attr.id]="row.headerId" aria-colindex="1" [attr.data-p-col]="-1" [style.width.px]="rowHeaderWidthPx()" [pBind]="rowHeaderPt()">
                                    <span style="flex: none" [style.width.px]="row.indent" aria-hidden="true"></span>
                                    @if (row.group) {
                                        <span [class]="row.expanded ? cls().toggler : cls().togglerCollapsed" aria-hidden="true" data-p-toggler="true" [pBind]="togglerPt()">
                                            <svg [class]="cls().togglerIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                                                <path [attr.d]="icons.chevron" />
                                            </svg>
                                        </span>
                                    }
                                    @if (rowHeaderTemplate() && row.context) {
                                        <ng-container *ngTemplateOutlet="rowHeaderTemplate()!; context: row.context" />
                                    } @else {
                                        <bdi [class]="cls().headerText">{{ row.label }}</bdi>
                                    }
                                </div>
                                <div [class]="cx('track')" role="presentation" [style.width.px]="columnLayout().columns.length * columnWidthPx()">
                                    @for (cell of row.cells; track cell.column) {
                                        <div
                                            [class]="cell.className"
                                            role="gridcell"
                                            [attr.id]="cell.id"
                                            [attr.aria-colindex]="cell.column + 2"
                                            [attr.aria-label]="cell.label"
                                            [attr.aria-selected]="cell.selected || null"
                                            [attr.data-p-selected]="cell.selected || null"
                                            [attr.data-p-col]="cell.column"
                                            [style.inset-inline-start.px]="cell.column * columnWidthPx()"
                                            [style.width.px]="columnWidthPx()"
                                            [style.background]="cell.background"
                                            [pBind]="cellPt()"
                                        >
                                            @if (cellTemplate() && cell.context) {
                                                <ng-container *ngTemplateOutlet="cellTemplate()!; context: cell.context" />
                                            } @else {
                                                <bdi>{{ cell.text }}</bdi>
                                            }
                                        </div>
                                    }
                                </div>
                            </div>
                        }
                    </div>
                </div>
                @if (!result().recordCount) {
                    <div [class]="cx('empty')" role="presentation">{{ texts().noData }}</div>
                }
            </div>
        </div>
        @if (showStatusBar()) {
            <div [class]="cx('statusBar')" role="group" [attr.aria-label]="texts().grid" [pBind]="ptm('statusBar')">
                <bdi [class]="cx('statusText')">{{ statusText() }}</bdi>
                @if (statusCell()) {
                    <button type="button" [class]="cx('statusLink')" [disabled]="disabled()" (click)="drillDownSelected()">{{ texts().showRecords }}</button>
                }
                <span [class]="cx('statusSpacer')"></span>
                @if (valueSummary()) {
                    <span>
                        {{ texts().values }} <strong [class]="cx('statusValue')">{{ valueSummary() }}</strong>
                    </span>
                }
                <span>{{ totalRecordsText() }}</span>
            </div>
        }
        @if (drag(); as d) {
            @if (d.started) {
                <div [class]="cx('dragGhost')" aria-hidden="true" style="position: fixed; z-index: 1100; pointer-events: none" [style.left.px]="d.x + 8" [style.top.px]="d.y + 8">{{ d.chip.label }}</div>
            }
        }
        <span [attr.id]="helpId" hidden>{{ texts().keyboardHelp }}</span>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
        <p-context-menu #contextMenu [model]="menuItems()" appendTo="body" [ariaLabel]="texts().contextMenu" (onHide)="onMenuHide()" [pt]="ptm('pcContextMenu')" [unstyled]="unstyled()" />
        <p-menu #fieldMenu [model]="fieldMenuItems()" [popup]="true" appendTo="body" [ariaLabel]="fieldMenuLabel()" [pt]="ptm('pcFieldMenu')" [unstyled]="unstyled()" />
        <p-popover #filterPopover [ariaLabel]="filterState()?.label" (onHide)="onFilterHide()" [pt]="ptm('pcFilterPopover')" [unstyled]="unstyled()">
            @if (filterState(); as f) {
                <div [class]="cx('filterPanel')">
                    <p [class]="cx('filterTitle')">{{ f.label }}</p>
                    <p-listbox
                        [options]="f.options"
                        optionLabel="label"
                        optionValue="value"
                        [multiple]="true"
                        [checkbox]="true"
                        [filter]="true"
                        [metaKeySelection]="false"
                        [virtualScroll]="f.options.length > 100"
                        [virtualScrollItemSize]="36"
                        scrollHeight="14rem"
                        [ariaLabel]="message('members', { field: f.field })"
                        [ngModel]="f.selected"
                        [ngModelOptions]="{ standalone: true }"
                        (ngModelChange)="patchFilter({ selected: $event })"
                        [pt]="ptm('pcFilterList')"
                        [unstyled]="unstyled()"
                    />
                    <div [class]="cx('filterCondition')">
                        <p-select
                            [options]="conditionOptions()"
                            optionLabel="label"
                            optionValue="value"
                            [ariaLabel]="texts().condition"
                            [ngModel]="f.operator"
                            [ngModelOptions]="{ standalone: true }"
                            size="small"
                            (ngModelChange)="patchFilter({ operator: $event })"
                            [unstyled]="unstyled()"
                        />
                        @if (f.operator !== 'none') {
                            <input type="text" [class]="cx('filterInput')" [attr.aria-label]="texts().conditionValue" [value]="f.text" (input)="patchFilter({ text: $any($event.target).value })" (keydown.enter)="applyFilter()" />
                        }
                    </div>
                    <div [class]="cx('filterFooter')">
                        <p-button [label]="texts().clear" severity="secondary" [text]="true" size="small" (onClick)="clearFilter()" [pt]="ptm('pcFilterButton')" [unstyled]="unstyled()" />
                        <p-button [label]="texts().apply" size="small" (onClick)="applyFilter()" [pt]="ptm('pcFilterButton')" [unstyled]="unstyled()" />
                    </div>
                </div>
            }
        </p-popover>
        <p-dialog
            [visible]="recordsDialog() !== null"
            (visibleChange)="$event || closeRecords()"
            [modal]="true"
            [draggable]="false"
            [header]="recordsDialog()?.title ?? ''"
            [style]="{ width: 'min(56rem, 92vw)' }"
            [closeAriaLabel]="texts().close"
            appendTo="body"
            [pt]="ptm('pcRecordsDialog')"
            [unstyled]="unstyled()"
        >
            @if (recordsDialog(); as dialog) {
                <div [class]="cx('recordsBody')">
                    <p-table
                        [value]="dialog.rows"
                        [columns]="recordColumns()"
                        [scrollable]="true"
                        scrollHeight="24rem"
                        [virtualScroll]="dialog.rows.length > 60"
                        [virtualScrollItemSize]="37"
                        size="small"
                        [tableStyle]="{ 'min-width': '40rem' }"
                        [pt]="ptm('pcRecordsTable')"
                        [unstyled]="unstyled()"
                    >
                        <ng-template #header let-columns>
                            <tr>
                                @for (column of columns; track column.field) {
                                    <th scope="col">{{ column.header }}</th>
                                }
                            </tr>
                        </ng-template>
                        <ng-template #body let-row let-columns="columns">
                            <tr>
                                @for (column of columns; track column.field) {
                                    <td [style.text-align]="column.numeric ? 'end' : null">{{ row[column.field] }}</td>
                                }
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            }
        </p-dialog>
    `,
    providers: [PivotGridStyle, { provide: PARENT_INSTANCE, useExisting: PivotGrid }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class PivotGrid<T = any> extends BaseComponent<PivotGridPassThrough> {
    componentName = 'PivotGrid';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(PivotGridStyle);

    private readonly dateAdapter = inject(DateAdapter);

    /******************** Inputs ********************/

    /**
     * The records to summarize: a flat list of objects.
     * @defaultValue []
     * @group Props
     */
    readonly data = input<T[] | null | undefined>(EMPTY_DATA);
    /**
     * The fields of the records that the field panel offers, with their headers, types, formats, orders and date groupings. Fields used in the
     * layout without a definition get their type from the data.
     * @group Props
     */
    readonly fields = input<PivotField[] | null | undefined>();
    /**
     * The view: the fields of the rows and the columns, the values, the filters, the sort and the collapsed groups. Two-way bindable: every change
     * made in the component emits a new layout, which an application can save and restore.
     * @group Props
     */
    readonly layout = model<PivotLayout>(EMPTY_LAYOUT);
    /**
     * Whether the field panel is shown. Two-way bindable with `[(showFieldPanel)]`: the Fields button of the toolbar toggles it.
     * @defaultValue true
     * @group Props
     */
    readonly showFieldPanel = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the toolbar is shown.
     * @defaultValue true
     * @group Props
     */
    readonly showToolbar = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the status bar is shown.
     * @defaultValue true
     * @group Props
     */
    readonly showStatusBar = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the grand total row ends the rows.
     * @defaultValue true
     * @group Props
     */
    readonly showRowTotals = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the grand total columns end the columns.
     * @defaultValue true
     * @group Props
     */
    readonly showColumnTotals = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether groups show their subtotals: the values of the group rows, and a total column after the members of each column group.
     * @defaultValue true
     * @group Props
     */
    readonly showSubtotals = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the cells of the last level are tinted by their value. Two-way bindable with `[(heatmap)]`: the toolbar toggles it.
     * @defaultValue false
     * @group Props
     */
    readonly heatmap = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Text of the cells without a value.
     * @defaultValue ''
     * @group Props
     */
    readonly emptyCellText = input<string>('');
    /**
     * Largest height of the grid, a CSS length.
     * @defaultValue '32rem'
     * @group Props
     */
    readonly scrollHeight = input<string>('32rem');
    /**
     * Width of the value columns in pixels.
     * @defaultValue 124
     * @group Props
     */
    readonly columnWidth = input<number, unknown>(124, { transform: (value: unknown) => numberAttribute(value, 124) });
    /**
     * Width of the column of the row headers in pixels.
     * @defaultValue 240
     * @group Props
     */
    readonly rowHeaderWidth = input<number, unknown>(240, { transform: (value: unknown) => numberAttribute(value, 240) });
    /**
     * Size of the component: rows of 30px when small, 36px by default, 42px when large.
     * @group Props
     */
    readonly size = input<'small' | 'large' | undefined>();
    /**
     * Locale of the numbers, the dates and the order of the texts. Defaults to the locale of the configuration, then to the browser.
     * @group Props
     */
    readonly locale = input<string | undefined>();
    /**
     * Texts of the component, merged with the `pivotGrid` section of the translation and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<PivotGridLabels> | undefined>();
    /**
     * When present, the fields, the values and the filters can not be changed; sorting, expanding, the heat map and the records still work.
     * @defaultValue false
     * @group Props
     */
    readonly readonly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * When present, the component can not be used.
     * @defaultValue false
     * @group Props
     */
    readonly disabled = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Accessible name of the grid, used instead of the Pivot table label.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the grid.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Name of the exported file, without extension.
     * @defaultValue 'pivot'
     * @group Props
     */
    readonly fileName = input<string>('pivot');

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the field panel is shown or hidden from the toolbar.
     * @param {boolean} value - Whether it is shown.
     * @group Emits
     */
    readonly showFieldPanelChange = output<boolean>();
    /**
     * Callback to invoke when the heat map is turned on or off from the toolbar.
     * @param {boolean} value - Whether it is on.
     * @group Emits
     */
    readonly heatmapChange = output<boolean>();
    /**
     * Callback to invoke when a value cell is clicked.
     * @param {PivotCellEvent} event - The cell.
     * @group Emits
     */
    readonly cellClick = output<PivotCellEvent<T>>();
    /**
     * Callback to invoke when a value cell is selected, by a click or with Space.
     * @param {PivotCellEvent} event - The cell.
     * @group Emits
     */
    readonly cellSelect = output<PivotCellEvent<T>>();
    /**
     * Callback to invoke before the records of a cell are shown (Enter, double click, "Show records"); `event.preventDefault()` keeps the dialog
     * closed so that the application shows them its own way.
     * @param {PivotDrillDownEvent} event - The cell and its records.
     * @group Emits
     */
    readonly drillDown = output<PivotDrillDownEvent<T>>();
    /**
     * Callback to invoke when a group is expanded or collapsed.
     * @param {PivotExpandedChangeEvent} event - The group.
     * @group Emits
     */
    readonly expandedChange = output<PivotExpandedChangeEvent>();

    /******************** Templates ********************/

    /**
     * Content of the value cells.
     * @param {PivotCellTemplateContext} context - cell context.
     * @group Templates
     */
    readonly cellTemplate = contentChild<TemplateRef<PivotCellTemplateContext>>('cell', { descendants: false });
    /**
     * Content of the row headers.
     * @param {PivotHeaderTemplateContext} context - header context.
     * @group Templates
     */
    readonly rowHeaderTemplate = contentChild<TemplateRef<PivotHeaderTemplateContext>>('rowHeader', { descendants: false });
    /**
     * Content of the column headers.
     * @param {PivotHeaderTemplateContext} context - header context.
     * @group Templates
     */
    readonly columnHeaderTemplate = contentChild<TemplateRef<PivotHeaderTemplateContext>>('columnHeader', { descendants: false });
    /**
     * Content at the start of the toolbar.
     * @group Templates
     */
    readonly toolbarStartTemplate = contentChild<TemplateRef<void>>('toolbarStart', { descendants: false });
    /**
     * Content at the end of the toolbar, before the export button.
     * @group Templates
     */
    readonly toolbarEndTemplate = contentChild<TemplateRef<void>>('toolbarEnd', { descendants: false });

    readonly viewportRef = viewChild<ElementRef<HTMLDivElement>>('viewport');

    readonly contextMenu = viewChild<ContextMenu>('contextMenu');

    readonly fieldMenu = viewChild<Menu>('fieldMenu');

    readonly filterPopover = viewChild<Popover>('filterPopover');

    /******************** State ********************/

    readonly icons = ICONS;

    readonly axisZones: Zone[] = ['rows', 'columns'];

    readonly uid = uuid('pn_id_');

    readonly viewportId = `${this.uid}_grid`;

    readonly helpId = `${this.uid}_help`;

    readonly dragHintId = `${this.uid}_drag`;

    readonly fieldPanelId = `${this.uid}_fields`;

    readonly showAsLabelId = `${this.uid}_showas`;

    readonly cornerId = `${this.uid}_corner`;

    readonly zoneIds = { available: `${this.uid}_za`, rows: `${this.uid}_zr`, columns: `${this.uid}_zc`, values: `${this.uid}_zv` };

    /** Texts of the component: the labels input, then the `pivotGrid` section of the translation, then English. */
    readonly texts = injectLabels<PivotGridLabels>('pivotGrid', PIVOTGRID_DEFAULT_LABELS, this.labels);

    readonly formatLocale = injectFormatLocale(() => this.locale());

    private readonly messageLocale = injectLocale(() => this.locale());

    /** Whether the field panel is shown: the input, until the toolbar toggles it. */
    readonly fieldPanelOn = linkedSignal(() => this.showFieldPanel());

    /** Whether the heat map is on: the input, until the toolbar toggles it. */
    readonly heatmapOn = linkedSignal(() => this.heatmap());

    readonly focus = signal<FocusPosition>({ header: false, headerRow: 0, node: -1, column: -1 });

    readonly selection = signal<Selection | null>(null);

    readonly scrollTop = signal(0);

    readonly scrollLeft = signal(0);

    readonly viewportHeight = signal(0);

    readonly viewportWidth = signal(0);

    readonly announcement = signal('');

    readonly menuItems = signal<MenuItem[]>([]);

    readonly fieldMenuItems = signal<MenuItem[]>([]);

    readonly fieldMenuLabel = signal('');

    readonly drag = signal<DragState | null>(null);

    readonly filterState = signal<FilterState | null>(null);

    readonly recordsDialog = signal<{ title: string; rows: Record<string, string>[] } | null>(null);

    /** Bumped by `refresh()` so that data changed in place is read again. */
    private readonly version = signal(0);

    private announceTimer: any;

    private resizeObserver: ResizeObserver | undefined;

    private removeDragListeners: (() => void) | undefined;

    private menuReturnFocus = false;

    private suppressChipClick = false;

    private destroyed = false;

    private pendingScroll = false;

    private activeElement: Element | null = null;

    /** The rows and the columns the focus was last placed in, to follow it to a new result. */
    private focusContext: { rows: PivotAxis; columnAxis: PivotAxis; columns: PivotColumn[] } | null = null;

    private viewportListeners: (() => void)[] = [];

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // a layout from outside resets a selection that may no longer exist
        effect(() => {
            this.result();
            untracked(() => this.selection.set(null));
        });

        // The focus follows its row and its column by their paths of members, not by their node numbers: a new result (a filter, new data) numbers
        // the nodes again. A row that is gone gives the focus to its closest ancestor that is left, a hidden row to its visible ancestor, and a
        // column that is gone (collapsed, filtered out) to its group, or to the last column.
        effect(() => {
            const visible = this.visibleRows();
            const rows = this.sortedRows();
            const columnAxis = this.sortedColumns();
            const columns = this.columnLayout().columns;
            untracked(() => {
                const previous = this.focusContext;
                this.focusContext = { rows, columnAxis, columns };
                const focus = this.focus();
                let column = focus.column;
                if (column >= 0 && previous && previous.columns !== columns) column = this.remapColumn(previous.columns[column], previous.columnAxis, columnAxis, columns, column);
                column = Math.min(column, columns.length - 1);
                if (focus.header || focus.node < 0) {
                    if (column !== focus.column) this.focus.set({ ...focus, column, headerRow: focus.header ? Math.min(focus.headerRow, this.columnLayout().headerRows - 1) : focus.headerRow });
                    return;
                }
                let node = focus.node;
                if (previous && previous.rows.pathKey !== rows.pathKey) node = this.remapNode(previous.rows, rows, node);
                if (node >= rows.size) node = 0;
                while (node > 0 && visible.rowOf[node] < 0) node = rows.parent[node];
                if (visible.rowOf[node] < 0) node = visible.count ? visible.rows[0] : -1;
                if (node !== focus.node || column !== focus.column) this.focus.set({ ...focus, node, column });
                this.pendingScroll = true;
            });
        });

        afterRenderEffect({
            write: () => {
                this.focus();
                this.visibleRows();
                untracked(() => {
                    if (!this.pendingScroll) return;
                    this.pendingScroll = false;
                    this.scrollFocusIntoView();
                });
            }
        });

        // The focused cell is marked on the DOM rather than in the template, so that moving the focus does not check every cell again; it runs
        // again after the rows and the columns in view change.
        afterRenderEffect({
            write: () => {
                const id = this.disabled() ? null : this.activeDescendant();
                this.rowsView();
                this.headerView();
                untracked(() => this.markActive(id));
            }
        });
    }

    onAfterViewInit() {
        if (!isPlatformBrowser(this.platformId)) return;
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        // Listened outside of the template, so that a key or a scroll only checks what its signals change, not every cell
        const listen = (type: string, listener: (event: any) => void, options?: AddEventListenerOptions) => {
            viewport.addEventListener(type, listener, options);
            this.viewportListeners.push(() => viewport.removeEventListener(type, listener, options));
        };
        listen('keydown', (event: KeyboardEvent) => this.onKeydown(event));
        listen('scroll', () => this.onScroll(), { passive: true });
        listen('focus', () => this.onViewportFocus());
        this.measure();
        if (typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(() => this.measure());
            this.resizeObserver.observe(viewport);
        }
    }

    onDestroy() {
        this.destroyed = true;
        for (const remove of this.viewportListeners) remove();
        this.resizeObserver?.disconnect();
        this.removeDragListeners?.();
        clearTimeout(this.announceTimer);
    }

    /******************** Derived state ********************/

    readonly editable = computed(() => !this.disabled() && !this.readonly());

    readonly rowHeight = computed(() => (this.size() === 'small' ? 30 : this.size() === 'large' ? 42 : 36));

    readonly columnWidthPx = computed(() => Math.max(40, this.columnWidth() || 124));

    readonly rowHeaderWidthPx = computed(() => Math.max(80, this.rowHeaderWidth() || 240));

    readonly layoutValue = computed<PivotLayout>(() => {
        const layout = this.layout() ?? EMPTY_LAYOUT;
        return { ...layout, rows: layout.rows ?? [], columns: layout.columns ?? [], values: layout.values ?? [] };
    });

    /** What the aggregation reads: it is computed again only when these change. */
    private readonly engineSpec = computed<Pick<PivotLayout, 'rows' | 'columns' | 'values' | 'filters'>>(
        () => {
            const layout = this.layoutValue();
            return { rows: layout.rows, columns: layout.columns, values: layout.values, filters: layout.filters };
        },
        { equal: sameValue }
    );

    private readonly sortSpec = computed<PivotLayout['sort']>(() => this.layoutValue().sort, { equal: sameValue });

    readonly layoutShowAs = computed<PivotShowAs>(() => this.layoutValue().showAs ?? 'value');

    readonly fieldList = computed<PivotField[]>(() => this.fields() ?? []);

    /** The label of a member, in the locale and the texts of the component. */
    private readonly labeler = computed(() => {
        const texts = this.texts();
        const locale = this.formatLocale();
        const messageLocale = this.messageLocale();
        const yearFormat = dateTimeFormat(locale, { year: 'numeric', timeZone: 'UTC', calendar: 'gregory' });
        const monthFormat = dateTimeFormat(locale, { month: 'long', timeZone: 'UTC', calendar: 'gregory' });
        const monthYearFormat = dateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC', calendar: 'gregory' });
        const dayFormat = dateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC', calendar: 'gregory' });
        const plainNumber = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 20 });
        const numberFormats = new Map<PivotField, Intl.NumberFormat>();
        const dayFormats = new Map<PivotField, Intl.DateTimeFormat>();
        return (level: PivotLevel, value: unknown, key: string, parent: PivotLevel | undefined): string => {
            if (key === PIVOT_EMPTY_KEY) return texts.empty;
            const format = level.definition?.format;
            if (typeof format === 'function') return String(format(value, locale ?? messageLocale));
            if (level.type === 'boolean') return key === 'true' ? texts.yes : texts.no;
            if (level.type === 'date' && value && typeof value === 'object') {
                const member = value as PivotDateMember;
                const nested = !!parent && parent.field === level.field && parent.type === 'date';
                const year = yearFormat.format(Date.UTC(member.year, 0, 1));
                switch (member.group) {
                    case 'year':
                        return year;
                    case 'quarter':
                        return formatMessage(nested ? texts.quarterLabel : texts.quarterYearLabel, { quarter: member.quarter ?? 1, year }, messageLocale);
                    case 'month': {
                        const time = Date.UTC(member.year, (member.month ?? 1) - 1, 1);
                        return nested ? monthFormat.format(time) : monthYearFormat.format(time);
                    }
                    case 'week':
                        return formatMessage(nested ? texts.weekLabel : texts.weekYearLabel, { week: member.week ?? 1, year }, messageLocale);
                    default: {
                        const time = Date.UTC(member.year, (member.month ?? 1) - 1, member.day ?? 1);
                        if (format && level.definition) {
                            let formatter = dayFormats.get(level.definition);
                            if (!formatter) dayFormats.set(level.definition, (formatter = dateTimeFormat(locale, { timeZone: 'UTC', calendar: 'gregory', ...(format as Intl.DateTimeFormatOptions) })));
                            return formatter.format(time);
                        }
                        return dayFormat.format(time);
                    }
                }
            }
            if (level.type === 'number' && typeof value === 'number') {
                if (format && level.definition) {
                    let formatter = numberFormats.get(level.definition);
                    if (!formatter) numberFormats.set(level.definition, (formatter = new Intl.NumberFormat(locale, format as Intl.NumberFormatOptions)));
                    return formatter.format(value);
                }
                return plainNumber.format(value);
            }
            return String(value ?? key);
        };
    });

    /** Parts of the day of a date value, in the zone of the `DateAdapter`. */
    private readonly dayParts = (value: unknown) => {
        const adapter = this.dateAdapter;
        const date = value instanceof Date || typeof value === 'number' || typeof value === 'string' || (value !== null && typeof value === 'object') ? adapter.deserialize(value) : null;
        if (date === null || !adapter.isValid(date)) return null;
        const parts = adapter.toParts(date);
        return { year: parts.year, month: parts.month, day: parts.day };
    };

    readonly firstDayOfWeek = computed(() => this.dateAdapter.firstDayOfWeek(this.formatLocale()));

    /** The aggregated pivot: computed again when the data, the fields or the rows, columns, values and filters change. */
    readonly result = computed<PivotResult<T>>(() => {
        this.version();
        return computePivot<T>(this.data() ?? EMPTY_DATA, this.fields(), this.engineSpec(), {
            locale: this.formatLocale(),
            dayParts: this.dayParts,
            firstDayOfWeek: this.firstDayOfWeek(),
            label: this.labeler()
        });
    });

    /** The column node that sorts the rows, and the value. */
    readonly sortColumn = computed(() => {
        const sort = this.sortSpec()?.column;
        if (!sort) return null;
        const node = pivotNodeOf(this.result().columns, sort.path ?? []);
        if (node < 0) return null;
        return { node, valueIndex: Math.max(0, sort.valueIndex ?? 0), direction: sort.direction === 'asc' ? ('asc' as const) : ('desc' as const) };
    });

    readonly sortedRows = computed<PivotAxis>(() => {
        const result = this.result();
        const by = this.sortColumn();
        return sortPivotAxis(result.rows, {
            locale: this.formatLocale(),
            directions: this.sortSpec()?.fields,
            // the order of the values as the cells show them
            byValue: by ? { value: (node) => pivotShownValue(result, node, by.node, by.valueIndex, this.showAsOf()[by.valueIndex]), direction: by.direction } : undefined
        });
    });

    readonly sortedColumns = computed<PivotAxis>(() => sortPivotAxis(this.result().columns, { locale: this.formatLocale(), directions: this.sortSpec()?.fields }));

    readonly collapsedRows = computed(() => this.nodesOf(this.result().rows, this.layoutValue().collapsed));

    readonly collapsedColumns = computed(() => this.nodesOf(this.result().columns, this.layoutValue().collapsedColumns));

    readonly visibleRows = computed(() => pivotVisibleRows(this.sortedRows(), this.collapsedRows(), this.showRowTotals()));

    readonly columnLayout = computed(() =>
        pivotColumnLayout(this.sortedColumns(), {
            collapsed: this.collapsedColumns(),
            valueCount: this.result().values.length,
            subtotals: this.showSubtotals(),
            grandTotal: this.showColumnTotals()
        })
    );

    readonly headerRows = computed(() => this.columnLayout().headerRows);

    readonly headerHeight = computed(() => this.headerRows() * this.rowHeight());

    readonly totalWidth = computed(() => this.rowHeaderWidthPx() + this.columnLayout().columns.length * this.columnWidthPx());

    /** How each value is shown. */
    readonly showAsOf = computed(() => {
        const layoutShowAs = this.layoutShowAs();
        return this.result().values.map((value) => value.showAs ?? layoutShowAs);
    });

    /** Header of each value. */
    readonly valueHeaders = computed(() => {
        const texts = this.texts();
        const locale = this.messageLocale();
        const fields = this.fieldList();
        return this.result().values.map((value) => {
            if (value.header) return value.header;
            const field = fields.find((f) => f.name === value.field);
            const aggregate = typeof value.aggregate === 'function' ? texts.aggregates.custom : texts.aggregates[(value.aggregate ?? 'sum') as keyof typeof texts.aggregates];
            return formatMessage(texts.valueHeader, { field: field?.header ?? value.field, aggregate }, locale);
        });
    });

    /** Writes the value shown in a cell. */
    readonly formatters = computed(() => {
        const locale = this.formatLocale();
        const showAs = this.showAsOf();
        const percent = new Intl.NumberFormat(locale, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
        return this.result().values.map((value, i) => {
            if (showAs[i] !== 'value') return (v: number) => percent.format(v);
            const format = this.valueFormat(value);
            if (typeof format === 'function') return (v: number) => String(format(v, locale ?? this.messageLocale()));
            const counting = value.aggregate === 'count' || value.aggregate === 'distinctCount';
            const formatter = new Intl.NumberFormat(locale, format ?? { maximumFractionDigits: counting ? 0 : 2 });
            return (v: number) => formatIsolated(formatter, v);
        });
    });

    /** The format of a value: its own, or the number format of its field for the sums, averages, minimums and maximums. */
    private valueFormat(value: PivotValue): PivotValue['format'] {
        if (value.format) return value.format;
        if (value.aggregate === 'count' || value.aggregate === 'distinctCount' || typeof value.aggregate === 'function') return undefined;
        const field = this.fieldList().find((f) => f.name === value.field);
        return field && (field.type ?? 'number') === 'number' && field.format && typeof field.format === 'object' ? (field.format as Intl.NumberFormatOptions) : undefined;
    }

    /** The header of the levels of a field, as the field panel and the headers show it. */
    levelHeader(level: PivotLevel): string {
        const base = level.header ?? level.definition?.header ?? level.field;
        if (level.type !== 'date' || !level.dateGroup) return base;
        return formatMessage(this.texts().dateFieldHeader, { field: base, group: this.texts().dateGroups[level.dateGroup] }, this.messageLocale());
    }

    readonly cornerLabel = computed(() => {
        const levels = this.result().rows.levels;
        return levels.length ? levels.map((level) => this.levelHeader(level)).join(' / ') : '';
    });

    readonly cornerClass = computed(() => (this.$unstyled() ? undefined : 'p-pivotgrid-corner p-pivotgrid-column-header'));

    /** Label of each column, for the accessible names of the cells and the status bar. */
    readonly columnLabels = computed(() => {
        const columns = this.sortedColumns();
        const layout = this.columnLayout();
        const texts = this.texts();
        const locale = this.messageLocale();
        const headers = this.valueHeaders();
        const several = headers.length > 1;
        return layout.columns.map((column) => {
            let label: string;
            if (column.kind === 'grand') label = texts.grandTotal;
            else {
                const path = pivotPathLabels(columns, column.node).join(', ');
                label = column.kind === 'total' ? formatMessage(texts.total, { name: path }, locale) : path;
            }
            return several ? `${label}, ${headers[column.valueIndex]}` : label;
        });
    });

    /** Label of a row node. */
    rowLabel(node: number): string {
        return node === 0 ? this.texts().grandTotal : pivotPathLabels(this.sortedRows(), node).join(', ');
    }

    /** Range of the values of the cells of the last level, by value, for the heat map. */
    readonly heatRange = computed(() => {
        if (!this.heatmapOn()) return null;
        const result = this.result();
        const showAs = this.showAsOf();
        return pivotLeafRange(result, null, this.columnLayout().columns, (r, c, v) => pivotShownValue(result, r, c, v, showAs[v]));
    });

    /** The rows and the columns in and around the viewport. */
    readonly window = computed(() => {
        const rowH = this.rowHeight();
        const colW = this.columnWidthPx();
        const count = this.visibleRows().count;
        const columns = this.columnLayout().columns.length;
        const height = this.viewportHeight() || 600;
        const width = this.viewportWidth() || 1200;
        const top = this.scrollTop();
        const left = Math.abs(this.scrollLeft());
        const firstRow = Math.max(0, Math.floor(top / rowH) - OVERSCAN_ROWS);
        const lastRow = Math.min(count - 1, Math.ceil((top + height - this.headerHeight()) / rowH) + OVERSCAN_ROWS);
        const firstColumn = Math.max(0, Math.floor(left / colW) - OVERSCAN_COLUMNS);
        const lastColumn = Math.min(columns - 1, Math.ceil((left + width - this.rowHeaderWidthPx()) / colW) + OVERSCAN_COLUMNS);
        return { firstRow, lastRow, firstColumn, lastColumn };
    });

    readonly cls = computed(() => ({
        toggler: this.cx('toggler', { collapsed: false }),
        togglerCollapsed: this.cx('toggler', { collapsed: true }),
        togglerIcon: this.cx('togglerIcon'),
        headerText: this.cx('headerText'),
        sortIcon: this.cx('sortIcon')
    }));

    readonly rowPt = computed(() => this.ptm('row'));

    readonly rowHeaderPt = computed(() => this.ptm('rowHeader'));

    readonly cellPt = computed(() => this.ptm('cell'));

    readonly columnHeaderPt = computed(() => this.ptm('columnHeader'));

    readonly togglerPt = computed(() => this.ptm('toggler'));

    /** The cells of the column header in the window. */
    readonly headerView = computed<HeaderCellView[][]>(() => {
        const layout = this.columnLayout();
        const { firstColumn, lastColumn } = this.window();
        const colW = this.columnWidthPx();
        const rowH = this.rowHeight();
        const columns = this.sortedColumns();
        const texts = this.texts();
        const locale = this.messageLocale();
        const headers = this.valueHeaders();
        const sort = this.sortColumn();
        const unstyled = this.$unstyled();
        const template = !!this.columnHeaderTemplate();
        return layout.header.map((cells) =>
            cells
                .filter((cell) => cell.column <= lastColumn && cell.column + cell.span - 1 >= firstColumn)
                .map((cell) => {
                    let label: string;
                    switch (cell.kind) {
                        case 'grand':
                            label = columns.levels.length || headers.length !== 1 ? texts.grandTotal : headers[0];
                            break;
                        case 'value':
                            label = headers[cell.valueIndex] ?? '';
                            break;
                        case 'total':
                            label = formatMessage(texts.total, { name: columns.label[cell.node] }, locale);
                            break;
                        default:
                            label = columns.label[cell.node];
                    }
                    const valueIndex = cell.valueIndex < 0 ? 0 : cell.valueIndex;
                    const sorted = cell.sortable && sort && sort.node === cell.node && sort.valueIndex === valueIndex ? (sort.direction === 'asc' ? ('ascending' as const) : ('descending' as const)) : null;
                    const className = unstyled
                        ? undefined
                        : `p-pivotgrid-column-header p-pivotgrid-column-header-${cell.kind}${cell.sortable ? ' p-pivotgrid-sortable' : ''}${cell.row + cell.rowSpan === layout.headerRows ? ' p-pivotgrid-column-header-last' : ''}`;
                    return {
                        key: `${cell.row}:${cell.column}`,
                        id: `${this.uid}_h${cell.row}_${cell.column}`,
                        cell,
                        x: cell.column * colW,
                        width: cell.span * colW,
                        height: cell.rowSpan * rowH,
                        label,
                        className,
                        sort: sorted,
                        context: template
                            ? {
                                  $implicit: label,
                                  path: cell.node > 0 ? pivotPath(columns, cell.node) : [],
                                  field: cell.kind === 'group' || cell.kind === 'member' ? columns.levels[columns.depth[cell.node] - 1]?.field : undefined,
                                  kind: cell.kind === 'grand' ? 'grandTotal' : cell.kind === 'total' ? 'total' : cell.kind === 'value' ? 'value' : 'member'
                              }
                            : null
                    };
                })
        );
    });

    /** The rows in the window, with their cells in the window. */
    readonly rowsView = computed<RowView[]>(() => {
        const visible = this.visibleRows();
        const rows = this.sortedRows();
        const columns = this.sortedColumns();
        const layout = this.columnLayout();
        const result = this.result();
        const { firstRow, lastRow, firstColumn, lastColumn } = this.window();
        const rowH = this.rowHeight();
        const texts = this.texts();
        const locale = this.messageLocale();
        const formatters = this.formatters();
        const showAs = this.showAsOf();
        const headers = this.valueHeaders();
        const columnLabels = this.columnLabels();
        const heat = this.heatRange();
        const empty = this.emptyCellText();
        const subtotals = this.showSubtotals();
        const unstyled = this.$unstyled();
        const range = this.selectionRange();
        const rowLevels = rows.levels.length;
        const columnLevels = columns.levels.length;
        const cellTemplate = !!this.cellTemplate();
        const headerTemplate = !!this.rowHeaderTemplate();
        const collapsed = this.collapsedRows();
        const topCount = rows.childStart[1] - rows.childStart[0];
        const out: RowView[] = [];
        for (let index = firstRow; index <= lastRow; index++) {
            const node = visible.rows[index];
            const grand = node === 0;
            const depth = rows.depth[node];
            const hasChildren = !grand && rows.childStart[node + 1] > rows.childStart[node];
            const isCollapsed = hasChildren && collapsed.has(node);
            const group = hasChildren;
            const leaf = !grand && depth === rowLevels;
            const label = grand ? texts.grandTotal : rows.label[node];
            const rowLabel = this.rowLabel(node);
            const blank = group && !isCollapsed && !subtotals;
            const cells: CellView[] = [];
            for (let j = firstColumn; j <= lastColumn; j++) {
                const column = layout.columns[j];
                const v = column.valueIndex;
                const value = blank ? null : pivotShownValue(result, node, column.node, v, showAs[v]);
                const text = value === null ? empty : formatters[v](value);
                const total = grand || column.kind !== 'leaf' || (group && !isCollapsed);
                let background: string | null = null;
                if (heat && value !== null && (leaf || rowLevels === 0) && (column.kind === 'leaf' ? !column.collapsed : columnLevels === 0)) {
                    const r = heat.get(v);
                    if (r) {
                        const share = r.max === r.min ? 1 : (value - r.min) / (r.max - r.min);
                        background = `color-mix(in srgb, var(--p-pivotgrid-heatmap-color, #3b82f6) ${Math.round(8 + 42 * share)}%, transparent)`;
                    }
                }
                const id = `${this.uid}_c${node}_${j}`;
                const selected = !!range && index >= range.r0 && index <= range.r1 && j >= range.c0 && j <= range.c1;
                cells.push({
                    column: j,
                    id,
                    text,
                    className: unstyled ? undefined : `p-pivotgrid-cell${total ? ' p-pivotgrid-cell-total' : ''}${column.kind !== 'leaf' ? ' p-pivotgrid-cell-total-column' : ''}${value === null ? ' p-pivotgrid-cell-empty' : ''}`,
                    background,
                    label: formatMessage(texts.cellLabel, { row: rowLabel, column: columnLabels[j], value: headers[v] ?? '', text: text || texts.noValue }, locale),
                    selected,
                    total,
                    context: cellTemplate ? { $implicit: text, value, rawValue: blank ? null : result.value(node, column.node, v), rowPath: pivotPath(rows, node), columnPath: pivotPath(columns, column.node), valueIndex: v, total } : null
                });
            }
            const level = grand ? 1 : depth;
            out.push({
                index,
                node,
                id: `${this.uid}_r${node}`,
                headerId: `${this.uid}_rh${node}`,
                top: index * rowH,
                level,
                posinset: grand ? topCount + 1 : rows.posinset[node],
                setsize: grand ? topCount + 1 : rows.setsize[node],
                expanded: group ? !isCollapsed : null,
                group,
                grand,
                label,
                indent: grand ? 0 : (depth - 1) * 20 + (group || rowLevels <= 1 ? 0 : 24),
                className: unstyled ? undefined : `p-pivotgrid-row${group ? ' p-pivotgrid-row-group' : ''}${grand ? ' p-pivotgrid-row-grand' : ''}`,
                headerClass: unstyled ? undefined : `p-pivotgrid-row-header${group ? ' p-pivotgrid-row-header-group' : ''}${grand ? ' p-pivotgrid-row-header-grand' : ''}`,
                cells,
                context: headerTemplate ? { $implicit: label, path: grand ? [] : pivotPath(rows, node), field: grand ? undefined : rows.levels[depth - 1]?.field, kind: grand ? 'grandTotal' : 'member' } : null
            });
        }
        return out;
    });

    /** The selected range, in row indexes and columns. */
    readonly selectionRange = computed(() => {
        const selection = this.selection();
        if (!selection) return null;
        const visible = this.visibleRows();
        const a = visible.rowOf[selection.anchor.node];
        const b = visible.rowOf[selection.focus.node];
        if (a === undefined || b === undefined || a < 0 || b < 0) return null;
        return { r0: Math.min(a, b), r1: Math.max(a, b), c0: Math.min(selection.anchor.column, selection.focus.column), c1: Math.max(selection.anchor.column, selection.focus.column) };
    });

    /** Id of the focused cell, for `aria-activedescendant`. */
    readonly activeDescendant = computed<string | null>(() => {
        const focus = this.focus();
        if (focus.header) {
            if (focus.column < 0) return this.cornerId;
            const cell = this.headerCellAt(focus.headerRow, focus.column);
            return cell ? `${this.uid}_h${cell.row}_${cell.column}` : this.cornerId;
        }
        if (focus.node < 0) return null;
        if (this.visibleRows().rowOf[focus.node] < 0) return null;
        return focus.column < 0 ? `${this.uid}_rh${focus.node}` : `${this.uid}_c${focus.node}_${focus.column}`;
    });

    /** The cell of the status bar: the focus of the selection. */
    readonly statusCell = computed(() => {
        const selection = this.selection();
        if (!selection) return null;
        const { node, column } = selection.focus;
        const col = this.columnLayout().columns[column];
        if (!col || node < 0 || node >= this.sortedRows().size) return null;
        return { node, column: col, index: column };
    });

    readonly statusText = computed(() => {
        const cell = this.statusCell();
        const texts = this.texts();
        if (!cell) return texts.idle;
        const locale = this.messageLocale();
        const result = this.result();
        const value = pivotShownValue(result, cell.node, cell.column.node, cell.column.valueIndex, this.showAsOf()[cell.column.valueIndex]);
        const records = formatMessage(texts.records, { count: result.count(cell.node, cell.column.node) }, locale);
        const text = value === null ? this.emptyCellText() : this.formatters()[cell.column.valueIndex](value);
        return `${this.rowLabel(cell.node)}, ${this.columnLabels()[cell.index]}: ${records}${text ? `, ${text}` : ''}`;
    });

    /** Name of the field panel, with the name of the grid so that several pivot tables of a page have distinct regions. */
    readonly fieldPanelLabel = computed(() => (this.ariaLabel() ? `${this.texts().fieldPanel}, ${this.ariaLabel()}` : this.texts().fieldPanel));

    readonly valueSummary = computed(() => this.valueHeaders().join(', '));

    readonly totalRecordsText = computed(() => formatMessage(this.texts().records, { count: this.result().recordCount }, this.messageLocale()));

    readonly showAsOptions = computed(() => {
        const texts = this.texts().showAsOptions;
        return SHOW_AS.map((value) => ({ label: texts[value], value }));
    });

    readonly aggregateOptions = computed(() => {
        const texts = this.texts().aggregates;
        return AGGREGATES.map((value) => ({ label: texts[value], value }));
    });

    readonly conditionOptions = computed(() => {
        const texts = this.texts().conditions;
        return [{ label: texts.none, value: 'none' }, ...CONDITIONS.map((value) => ({ label: texts[value], value }))];
    });

    readonly recordColumns = computed(() =>
        this.recordFields().map((field) => ({
            field: field.name,
            header: field.header ?? field.name,
            numeric: field.type === 'number'
        }))
    );

    /** The fields shown in the dialog of the records: the fields, or the keys of the first record. */
    readonly recordFields = computed<PivotField[]>(() => {
        const fields = this.fieldList();
        if (fields.length) return fields;
        const first = (this.data() ?? EMPTY_DATA).find((record) => record && typeof record === 'object');
        return first ? Object.keys(first).map((name) => ({ name, type: inferFieldType(this.data() ?? EMPTY_DATA, name) })) : [];
    });

    readonly dataP = computed(() =>
        this.cn({
            disabled: this.disabled(),
            readonly: this.readonly(),
            [this.size() as string]: !!this.size(),
            heatmap: this.heatmapOn()
        })
    );

    /******************** Field panel state ********************/

    /** The fields placed in the zones. */
    readonly zoneChips = computed<Record<Zone, PanelChip[]>>(() => {
        const layout = this.layoutValue();
        const fields = this.fieldList();
        const data = this.data() ?? EMPTY_DATA;
        const filters = layout.filters ?? {};
        const axis = (zone: 'rows' | 'columns') =>
            layout[zone].map((item, index) => {
                const level = resolvePivotLevel(item, fields, data);
                return {
                    key: `${zone}:${index}:${level.key}`,
                    zone,
                    index,
                    field: level.field,
                    label: this.levelHeader(level),
                    filterKey: level.key,
                    filtered: !!filters[level.key] && this.isActiveFilter(filters[level.key]),
                    isDate: level.type === 'date',
                    dateGroup: level.dateGroup
                } as PanelChip;
            });
        const values = layout.values.map((value, index) => {
            const field = fields.find((f) => f.name === value.field);
            const custom = typeof value.aggregate === 'function';
            return {
                key: `values:${index}:${value.field}`,
                zone: 'values' as const,
                index,
                field: value.field,
                label: value.header ?? field?.header ?? value.field,
                filterKey: value.field,
                filtered: false,
                isDate: false,
                dateGroup: undefined,
                aggregate: custom ? undefined : ((value.aggregate as string) ?? 'sum'),
                custom
            } as PanelChip;
        });
        return { rows: axis('rows'), columns: axis('columns'), values };
    });

    /** The fields that can still be placed in the rows or the columns. */
    readonly availableChips = computed<PanelChip[]>(() => {
        const layout = this.layoutValue();
        const data = this.data() ?? EMPTY_DATA;
        const fields = this.fieldList();
        const used = new Set([...layout.rows, ...layout.columns].map((item) => resolvePivotLevel(item, fields, data).key));
        // filters of fields that are not in the rows or columns, by field
        const offAxis = new Map<string, string>();
        for (const [key, filter] of Object.entries(layout.filters ?? {})) {
            if (used.has(key) || !filter || !this.isActiveFilter(filter)) continue;
            const colon = key.lastIndexOf(':');
            const field = colon > 0 && isPivotDateGroup(key.slice(colon + 1)) ? key.slice(0, colon) : key;
            if (!offAxis.has(field)) offAxis.set(field, key);
        }
        return fields
            .filter((field) => !field.hidden)
            .filter((field) => {
                const type = field.type ?? inferFieldType(data, field.name);
                if (type === 'date') return DATE_GROUPS.some((group) => !used.has(`${field.name}:${group}`));
                return !used.has(field.name);
            })
            .map((field, index) => ({
                key: `available:${field.name}`,
                zone: 'available' as const,
                index,
                field: field.name,
                label: field.header ?? field.name,
                filterKey: offAxis.get(field.name) ?? field.name,
                filtered: offAxis.has(field.name),
                isDate: false,
                dateGroup: undefined
            }));
    });

    readonly dragKey = computed(() => {
        const drag = this.drag();
        return drag?.started ? drag.chip.key : null;
    });

    readonly dropZone = computed(() => {
        const drag = this.drag();
        return drag?.started ? (drag.target?.zone ?? null) : null;
    });

    dropIndex(zone: DropZone): number {
        const drag = this.drag();
        return drag?.started && drag.target?.zone === zone ? drag.target.index : -1;
    }

    message(key: keyof PivotGridLabels, params: Record<string, string | number>): string {
        return formatMessage(this.texts()[key] as string, params, this.messageLocale());
    }

    /******************** Public methods ********************/

    /**
     * Expands every group of the rows and the columns.
     * @group Method
     */
    expandAll(): void {
        if (this.disabled()) return;
        this.updateLayout({ collapsed: [], collapsedColumns: [] });
        this.announce(this.texts().allExpanded);
    }

    /**
     * Collapses every group of the rows (and of the columns when `columns` is true) to its first level.
     * @param columns - Whether the column groups are collapsed too.
     * @group Method
     */
    collapseAll(columns = false): void {
        if (this.disabled()) return;
        const groupsOf = (axis: PivotAxis) => {
            const keys: string[] = [];
            for (let n = 1; n < axis.size; n++) if (axis.childStart[n + 1] > axis.childStart[n]) keys.push(axis.pathKey[n]);
            return keys;
        };
        const result = this.result();
        this.updateLayout(columns ? { collapsed: groupsOf(result.rows), collapsedColumns: groupsOf(result.columns) } : { collapsed: groupsOf(result.rows) });
        this.announce(this.texts().allCollapsed);
    }

    /**
     * Swaps the fields of the rows and of the columns, with their collapsed groups.
     * @group Method
     */
    swapAxes(): void {
        if (!this.editable()) return;
        const layout = this.layoutValue();
        const sort = layout.sort ? { ...layout.sort, column: undefined } : undefined;
        this.updateLayout({ rows: layout.columns, columns: layout.rows, collapsed: layout.collapsedColumns ?? [], collapsedColumns: layout.collapsed ?? [], sort });
        this.announce(this.texts().axesSwapped);
    }

    /**
     * Writes the pivot as shown in an Excel file: the header with its merged cells, the row headers indented, totals in bold and the number formats
     * of the values. Collapsed groups are written collapsed, or expanded with `expandAll`.
     * @param fileName - Name of the file, without extension; the `fileName` input by default.
     * @param options - `expandAll` writes every row and column group expanded.
     * @group Method
     */
    async exportXlsx(fileName?: string, options: { expandAll?: boolean } = {}): Promise<void> {
        const name = fileName ?? this.fileName() ?? 'pivot';
        await downloadXlsx({ sheets: [this.toXlsxSheet(options)] }, name, { dateAdapter: this.dateAdapter });
        if (!this.destroyed) this.announce(formatMessage(this.texts().exported, { name: `${name}.xlsx` }, this.messageLocale()));
    }

    /**
     * The records of a cell.
     * @param rowPath - Member keys of the row, `[]` for the grand total row.
     * @param columnPath - Member keys of the column, `[]` for the grand total column.
     * @group Method
     */
    getRecords(rowPath: string[] = [], columnPath: string[] = []): T[] {
        const result = this.result();
        const row = pivotNodeOf(result.rows, rowPath);
        const column = pivotNodeOf(result.columns, columnPath);
        return row < 0 || column < 0 ? [] : result.records(row, column);
    }

    /**
     * Computes the pivot again, after the records were changed in place.
     * @group Method
     */
    refresh(): void {
        this.version.update((v) => v + 1);
    }

    /******************** Toolbar ********************/

    toggleFieldPanel(): void {
        const next = !this.fieldPanelOn();
        this.fieldPanelOn.set(next);
        this.showFieldPanelChange.emit(next);
    }

    toggleHeatmap(): void {
        const next = !this.heatmapOn();
        this.heatmapOn.set(next);
        this.heatmapChange.emit(next);
        this.announce(next ? this.texts().heatmapShown : this.texts().heatmapHidden);
    }

    setShowAs(mode: PivotShowAs): void {
        if (this.disabled() || !SHOW_AS.includes(mode) || mode === this.layoutShowAs()) return;
        this.updateLayout({ showAs: mode });
        this.announce(formatMessage(this.texts().showAsChanged, { mode: this.texts().showAsOptions[mode] }, this.messageLocale()));
    }

    /******************** Layout changes ********************/

    private updateLayout(patch: Partial<PivotLayout>): void {
        const previous = this.layoutValue();
        const next = { ...previous, ...patch };
        if ((patch.rows || patch.columns) && next.filters && !patch.filters) next.filters = this.keptFilters(previous, next);
        this.layout.set(next);
    }

    /**
     * The filters of a layout after a change of its rows or columns: a level that leaves them (a field removed or moved to the values, a date field
     * grouped another way) drops its filter, which nothing would show any more. Filters an application gave for fields that were not in the rows
     * or columns stay: the panel shows them on the field in the list of fields, where they can be changed or cleared.
     */
    private keptFilters(previous: PivotLayout, next: PivotLayout): Record<string, PivotFilter> | undefined {
        const filters = next.filters;
        if (!filters) return filters;
        const before = new Set(this.levelKeys(previous));
        const after = new Set(this.levelKeys(next));
        const kept = Object.fromEntries(Object.entries(filters).filter(([key]) => !before.has(key) || after.has(key)));
        return Object.keys(kept).length === Object.keys(filters).length ? filters : kept;
    }

    /** Keys of the levels of the rows and of the columns of a layout. */
    private levelKeys(layout: Pick<PivotLayout, 'rows' | 'columns'>): string[] {
        const fields = this.fieldList();
        const data = this.data() ?? EMPTY_DATA;
        return [...(layout.rows ?? []), ...(layout.columns ?? [])].filter((item) => !!item && (typeof item === 'string' || !!item.field)).map((item) => resolvePivotLevel(item, fields, data).key);
    }

    /** Whether a field can go to the rows or the columns without being there twice. */
    canPlace(chip: PanelChip, zone: Zone): boolean {
        if (zone === 'values') return true;
        const item = this.axisItemFor(chip.field);
        const key = resolvePivotLevel(item, this.fieldList(), this.data() ?? EMPTY_DATA).key;
        return !this.levelKeys(this.layoutValue()).includes(key);
    }

    private nodesOf(axis: PivotAxis, keys: string[] | undefined): Set<number> {
        const out = new Set<number>();
        for (const key of keys ?? []) {
            const node = axis.nodeOf.get(key);
            if (node !== undefined && node > 0) out.add(node);
        }
        return out;
    }

    private isActiveFilter(filter: PivotFilter): boolean {
        return !!(filter.include || filter.exclude?.length || filter.label || filter.value || filter.top);
    }

    zoneName(zone: DropZone): string {
        const texts = this.texts();
        return zone === 'rows' ? texts.rows : zone === 'columns' ? texts.columns : zone === 'values' ? texts.values : texts.availableFields;
    }

    /** The axis field to add for a field: a date field gets the next grouping that is not used yet. */
    private axisItemFor(field: string): PivotAxisField | string {
        const layout = this.layoutValue();
        const fields = this.fieldList();
        const data = this.data() ?? EMPTY_DATA;
        const definition = fields.find((f) => f.name === field);
        const type = definition?.type ?? inferFieldType(data, field);
        if (type !== 'date') return field;
        const used = new Set([...layout.rows, ...layout.columns].map((item) => resolvePivotLevel(item, fields, data).key));
        const first = isPivotDateGroup(definition?.dateGroup) ? definition!.dateGroup! : 'year';
        const group = [first, ...DATE_GROUPS].find((g) => !used.has(`${field}:${g}`)) ?? first;
        return { field, dateGroup: group };
    }

    private valueFor(field: string): PivotValue {
        const definition = this.fieldList().find((f) => f.name === field);
        const type = definition?.type ?? inferFieldType(this.data() ?? EMPTY_DATA, field);
        return { field, aggregate: type === 'number' ? 'sum' : 'count' };
    }

    /** Adds a field of the list to a zone. */
    addField(chip: PanelChip, zone: Zone, index?: number): void {
        if (!this.editable() || !this.canPlace(chip, zone)) return;
        const layout = this.layoutValue();
        if (zone === 'values') {
            const values = [...layout.values];
            values.splice(index ?? values.length, 0, this.valueFor(chip.field));
            this.updateLayout({ values });
        } else {
            const list = [...layout[zone]];
            list.splice(index ?? list.length, 0, this.axisItemFor(chip.field));
            this.updateLayout({ [zone]: list, ...this.clearColumnSort() });
        }
        this.announce(formatMessage(this.texts().fieldAdded, { field: chip.label, zone: this.zoneName(zone) }, this.messageLocale()));
    }

    private clearColumnSort(): Partial<PivotLayout> {
        const sort = this.layoutValue().sort;
        return sort?.column ? { sort: { ...sort, column: undefined } } : {};
    }

    /** Moves a field of a zone to another zone, or to another place in its zone. */
    moveChip(chip: PanelChip, zone: DropZone, index?: number): void {
        if (!this.editable()) return;
        if (chip.zone === 'available') {
            if (zone !== 'available') this.addField(chip, zone, index);
            return;
        }
        if (zone === 'available') {
            this.removeChip(chip);
            return;
        }
        const layout = this.layoutValue();
        const texts = this.texts();
        const locale = this.messageLocale();
        if (chip.zone === zone) {
            const list = [...(layout[zone] as unknown[])];
            const target = Math.max(0, Math.min(list.length - 1, index ?? list.length - 1));
            if (target === chip.index) return;
            const [item] = list.splice(chip.index, 1);
            list.splice(target, 0, item);
            this.updateLayout({ [zone]: list, ...(zone === 'values' ? this.clearColumnSort() : {}) });
            this.announce(formatMessage(texts.fieldReordered, { field: chip.label, position: target + 1, zone: this.zoneName(zone) }, locale));
            return;
        }
        // a value whose field is already a level of the rows or columns does not add it twice
        if (chip.zone === 'values' && !this.canPlace(chip, zone)) return;
        const patch: Partial<PivotLayout> = { ...this.clearColumnSort() };
        const source = [...(layout[chip.zone] as unknown[])];
        const [item] = source.splice(chip.index, 1);
        (patch as any)[chip.zone] = source;
        const target = [...(layout[zone] as unknown[])];
        let moved: unknown;
        if (zone === 'values') moved = this.valueFor(chip.field);
        else if (chip.zone === 'values') moved = this.axisItemFor(chip.field);
        else moved = item;
        target.splice(index ?? target.length, 0, moved);
        (patch as any)[zone] = target;
        this.updateLayout(patch);
        this.announce(formatMessage(texts.fieldMoved, { field: chip.label, zone: this.zoneName(zone) }, locale));
    }

    removeChip(chip: PanelChip): void {
        if (!this.editable() || chip.zone === 'available') return;
        const layout = this.layoutValue();
        const list = [...(layout[chip.zone] as unknown[])];
        list.splice(chip.index, 1);
        this.updateLayout({ [chip.zone]: list, ...this.clearColumnSort() });
        this.announce(formatMessage(this.texts().fieldRemoved, { field: chip.label }, this.messageLocale()));
    }

    setAggregate(index: number, aggregate: PivotAggregate): void {
        if (!this.editable()) return;
        const values = [...this.layoutValue().values];
        if (!values[index] || values[index].aggregate === aggregate) return;
        values[index] = { ...values[index], aggregate };
        this.updateLayout({ values });
    }

    setDateGroup(chip: PanelChip, group: PivotDateGroup): void {
        if (!this.editable() || (chip.zone !== 'rows' && chip.zone !== 'columns')) return;
        const list = [...this.layoutValue()[chip.zone]];
        list[chip.index] = { ...axisSpec(list[chip.index]), dateGroup: group };
        this.updateLayout({ [chip.zone]: list });
    }

    onChipKeydown(event: KeyboardEvent, chip: PanelChip): void {
        if (!this.editable() || !event.altKey) return;
        const list = chip.zone === 'available' ? [] : this.zoneChips()[chip.zone];
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault();
            const target = chip.index + (event.key === 'ArrowUp' ? -1 : 1);
            if (target < 0 || target >= list.length) return;
            this.moveChip(chip, chip.zone, target);
            this.refocusChip(chip.zone, target);
        }
    }

    /** Gives the focus back to the grip of a field after it moved. */
    private refocusChip(zone: DropZone, index: number): void {
        if (!isPlatformBrowser(this.platformId)) return;
        setTimeout(() => {
            const zoneEl = this.el.nativeElement.querySelector(`[data-p-zone="${zone}"]`);
            const grips = zoneEl?.querySelectorAll('[data-p-grip]');
            (grips?.[index] as HTMLElement | undefined)?.focus();
        });
    }

    openFieldMenu(event: MouseEvent, chip: PanelChip): void {
        if (this.suppressChipClick) {
            this.suppressChipClick = false;
            return;
        }
        if (!this.editable() || chip.zone === 'available') return;
        const texts = this.texts();
        const locale = this.messageLocale();
        const count = this.zoneChips()[chip.zone].length;
        const items: MenuItem[] = [
            {
                label: texts.moveUp,
                disabled: chip.index === 0,
                command: () => {
                    this.moveChip(chip, chip.zone, chip.index - 1);
                    this.refocusChip(chip.zone, chip.index - 1);
                }
            },
            {
                label: texts.moveDown,
                disabled: chip.index >= count - 1,
                command: () => {
                    this.moveChip(chip, chip.zone, chip.index + 1);
                    this.refocusChip(chip.zone, chip.index + 1);
                }
            }
        ];
        const toAxis = (zone: Zone) => chip.zone !== zone && (chip.zone !== 'values' || this.canPlace(chip, zone));
        if (toAxis('rows')) items.push({ label: formatMessage(texts.moveToRows, { field: chip.label }, locale), command: () => this.moveChip(chip, 'rows') });
        if (toAxis('columns')) items.push({ label: formatMessage(texts.moveToColumns, { field: chip.label }, locale), command: () => this.moveChip(chip, 'columns') });
        if (chip.zone !== 'values') items.push({ label: formatMessage(texts.addToValues, { field: chip.label }, locale), command: () => this.moveChip(chip, 'values') });
        if (chip.isDate) {
            items.push({
                label: texts.groupBy,
                items: DATE_GROUPS.map((group) => ({ label: texts.dateGroups[group], disabled: chip.dateGroup === group, command: () => this.setDateGroup(chip, group) }))
            });
        }
        items.push({ separator: true }, { label: formatMessage(texts.remove, { field: chip.label }, locale), command: () => this.removeChip(chip) });
        this.fieldMenuItems.set(items);
        this.fieldMenuLabel.set(formatMessage(texts.fieldActions, { field: chip.label }, locale));
        this.fieldMenu()?.toggle(event);
    }

    /******************** Drag and drop of the fields ********************/

    onChipPointerDown(event: PointerEvent, chip: PanelChip): void {
        if (!this.editable() || event.button !== 0 || !isPlatformBrowser(this.platformId)) return;
        const target = event.target as Element;
        if (target.closest('button:not([data-p-grip])') || target.closest('.p-select') || target.closest('p-select')) return;
        this.removeDragListeners?.();
        this.drag.set({ chip, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, started: false, target: null });
        const view = this.document.defaultView!;
        const move = (e: PointerEvent) => this.onDragMove(e);
        const up = (e: PointerEvent) => this.onDragEnd(e, false);
        const cancel = (e: PointerEvent) => this.onDragEnd(e, true);
        const key = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                this.endDrag();
            }
        };
        view.addEventListener('pointermove', move);
        view.addEventListener('pointerup', up);
        view.addEventListener('pointercancel', cancel);
        view.addEventListener('keydown', key, true);
        this.removeDragListeners = () => {
            view.removeEventListener('pointermove', move);
            view.removeEventListener('pointerup', up);
            view.removeEventListener('pointercancel', cancel);
            view.removeEventListener('keydown', key, true);
            this.removeDragListeners = undefined;
        };
    }

    private onDragMove(event: PointerEvent): void {
        const drag = this.drag();
        if (!drag || event.pointerId !== drag.pointerId) return;
        const started = drag.started || Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > DRAG_THRESHOLD;
        if (!started) return;
        event.preventDefault();
        this.drag.set({ ...drag, started, x: event.clientX, y: event.clientY, target: this.dropTargetAt(event.clientX, event.clientY, drag.chip) });
    }

    private onDragEnd(event: PointerEvent, cancelled: boolean): void {
        const drag = this.drag();
        if (!drag || event.pointerId !== drag.pointerId) return;
        // the place shown while dragging, where the pointer was last seen moving
        const target = drag.started && !cancelled ? (drag.target ?? this.dropTargetAt(event.clientX, event.clientY, drag.chip)) : null;
        if (drag.started) this.suppressChipClick = true;
        this.endDrag();
        if (drag.started) setTimeout(() => (this.suppressChipClick = false));
        if (!target) return;
        const chip = drag.chip;
        if (chip.zone === target.zone) {
            // the index counts the chip itself: moving down past it lands one place before
            const index = target.index > chip.index ? target.index - 1 : target.index;
            this.moveChip(chip, chip.zone, index);
        } else this.moveChip(chip, target.zone, target.zone === 'available' ? undefined : target.index);
    }

    private endDrag(): void {
        this.removeDragListeners?.();
        this.drag.set(null);
    }

    /** The zone under a point and the place among its fields. */
    private dropTargetAt(x: number, y: number, chip: PanelChip): { zone: DropZone; index: number } | null {
        const element = this.document.elementFromPoint?.(x, y);
        const zoneEl = element?.closest?.('[data-p-zone]');
        if (!zoneEl || !this.el.nativeElement.contains(zoneEl)) return null;
        const zone = zoneEl.getAttribute('data-p-zone') as DropZone;
        if (zone === 'available') return chip.zone === 'available' ? null : { zone, index: 0 };
        const chips = Array.from(zoneEl.querySelectorAll('[data-p-chip]')) as HTMLElement[];
        let index = chips.length;
        for (let i = 0; i < chips.length; i++) {
            const rect = chips[i].getBoundingClientRect();
            if (y < rect.top + rect.height / 2) {
                index = i;
                break;
            }
        }
        return { zone, index };
    }

    /******************** Filters ********************/

    openFilter(event: MouseEvent, chip: PanelChip): void {
        if (!this.editable() || (chip.zone === 'available' && !chip.filtered)) return;
        const fields = this.fieldList();
        const data = (this.data() ?? EMPTY_DATA) as any[];
        let item: PivotAxisField | string;
        if (chip.zone === 'available') {
            // a filter of a field outside the rows and columns, by its key
            const colon = chip.filterKey.lastIndexOf(':');
            const group = colon > 0 ? chip.filterKey.slice(colon + 1) : undefined;
            item = isPivotDateGroup(group) ? { field: chip.field, dateGroup: group } : chip.field;
        } else item = chip.zone === 'values' ? chip.field : this.layoutValue()[chip.zone][chip.index];
        const resolved = resolvePivotLevel(item, fields, data);
        const level = chip.zone === 'available' ? { ...resolved, key: chip.filterKey } : resolved;
        const reader = createKeyReader(level, this.dayParts, this.firstDayOfWeek());
        const keys = new Set<string>();
        for (const record of data) keys.add(reader.read(record));
        const label = this.labeler();
        const ranked = [...keys].map((key) => ({ key, label: label(level, reader.value(key), key, undefined), value: reader.value(key), rank: reader.rank(key) }));
        const collator = new Intl.Collator(this.formatLocale(), { numeric: true, sensitivity: 'base' });
        const custom = level.definition?.sort;
        ranked.sort((a, b) => {
            if (a.key === PIVOT_EMPTY_KEY || b.key === PIVOT_EMPTY_KEY) return a.key === b.key ? 0 : a.key === PIVOT_EMPTY_KEY ? 1 : -1;
            if (custom) return custom(a.value, b.value);
            if (level.type === 'date') return a.rank - b.rank;
            if (level.type === 'number') return compareNumbers(a.value, b.value) || collator.compare(a.label, b.label);
            return collator.compare(a.label, b.label);
        });
        const filter = this.layoutValue().filters?.[level.key];
        // the same member keys as the engine
        const include = filter?.include ? new Set(filter.include.map(pivotFilterMemberKey)) : null;
        const exclude = new Set((filter?.exclude ?? []).map(pivotFilterMemberKey));
        this.filterState.set({
            key: level.key,
            field: chip.label,
            label: formatMessage(this.texts().filterField, { field: chip.label }, this.messageLocale()),
            options: ranked.map((m) => ({ label: m.label, value: m.key, member: m.key === PIVOT_EMPTY_KEY ? null : level.type === 'date' ? m.key : (m.value ?? m.key) })),
            selected: ranked.filter((m) => (!include || include.has(m.key)) && !exclude.has(m.key)).map((m) => m.key),
            mode: include ? 'include' : 'exclude',
            operator: filter?.label?.operator ?? 'none',
            text: filter?.label?.value ?? ''
        });
        this.filterPopover()?.show(event, event.currentTarget);
    }

    patchFilter(patch: Partial<FilterState>): void {
        const state = this.filterState();
        if (state) this.filterState.set({ ...state, ...patch });
    }

    applyFilter(): void {
        const state = this.filterState();
        if (!state) return;
        const selected = new Set(state.selected);
        const excluded = state.options.filter((option) => !selected.has(option.value)).map((option) => option.member);
        const filter: PivotFilter = { ...(this.layoutValue().filters?.[state.key] ?? {}) };
        // a filter keeps its mode: a list of members to keep stays one, so that members added to the data later stay out
        delete filter.include;
        delete filter.exclude;
        if (excluded.length && state.mode === 'include') filter.include = state.options.filter((option) => selected.has(option.value)).map((option) => option.member);
        else if (excluded.length) filter.exclude = excluded;
        if (state.operator !== 'none' && state.text) filter.label = { operator: state.operator, value: state.text };
        else delete filter.label;
        const filters = { ...(this.layoutValue().filters ?? {}) };
        if (this.isActiveFilter(filter)) filters[state.key] = filter;
        else delete filters[state.key];
        this.updateLayout({ filters });
        this.filterPopover()?.hide();
        const locale = this.messageLocale();
        if (filters[state.key]) this.announce(formatMessage(this.texts().filterApplied, { field: state.field, shown: state.options.length - excluded.length, count: state.options.length }, locale));
        else this.announce(formatMessage(this.texts().filterCleared, { field: state.field }, locale));
    }

    clearFilter(): void {
        const state = this.filterState();
        if (!state) return;
        this.filterState.set({ ...state, selected: state.options.map((option) => option.value), operator: 'none', text: '' });
        this.applyFilter();
    }

    onFilterHide(): void {
        this.filterState.set(null);
    }

    /******************** Grid interactions ********************/

    /** The header cell that covers a header row and a column. */
    private headerCellAt(row: number, column: number): PivotHeaderCell | null {
        const header = this.columnLayout().header;
        for (let r = Math.min(row, header.length - 1); r >= 0; r--) {
            for (const cell of header[r]) if (column >= cell.column && column < cell.column + cell.span && row >= cell.row && row < cell.row + cell.rowSpan) return cell;
        }
        return null;
    }

    private cellEvent(node: number, column: PivotColumn): PivotCellEvent<T> {
        const result = this.result();
        const rows = this.sortedRows();
        const columns = this.sortedColumns();
        return {
            rowPath: pivotPath(rows, node),
            columnPath: pivotPath(columns, column.node),
            rowLabels: pivotPathLabels(rows, node),
            columnLabels: pivotPathLabels(columns, column.node),
            valueIndex: column.valueIndex,
            value: pivotShownValue(result, node, column.node, column.valueIndex, this.showAsOf()[column.valueIndex]),
            rawValue: result.value(node, column.node, column.valueIndex),
            records: result.records(node, column.node)
        };
    }

    /** Toggles a row group. */
    toggleRow(node: number): void {
        if (this.disabled() || node <= 0) return;
        const rows = this.sortedRows();
        if (rows.childStart[node + 1] === rows.childStart[node]) return;
        const key = rows.pathKey[node];
        const collapsed = new Set(this.layoutValue().collapsed ?? []);
        const expanded = collapsed.has(key);
        if (expanded) collapsed.delete(key);
        else collapsed.add(key);
        this.updateLayout({ collapsed: [...collapsed] });
        this.expandedChange.emit({ axis: 'rows', path: pivotPath(rows, node), expanded });
        this.announce(formatMessage(expanded ? this.texts().expanded : this.texts().collapsed, { name: rows.label[node] }, this.messageLocale()));
        this.pendingScroll = true;
    }

    /** Toggles a column group. */
    toggleColumn(node: number): void {
        if (this.disabled() || node <= 0) return;
        const columns = this.sortedColumns();
        if (columns.childStart[node + 1] === columns.childStart[node]) return;
        const key = columns.pathKey[node];
        const collapsed = new Set(this.layoutValue().collapsedColumns ?? []);
        const expanded = collapsed.has(key);
        if (expanded) collapsed.delete(key);
        else collapsed.add(key);
        this.updateLayout({ collapsedColumns: [...collapsed] });
        this.expandedChange.emit({ axis: 'columns', path: pivotPath(columns, node), expanded });
        this.announce(formatMessage(expanded ? this.texts().expanded : this.texts().collapsed, { name: columns.label[node] }, this.messageLocale()));
        const first = this.columnLayout().columns.findIndex((column) => column.node === node || this.isDescendant(columns, column.node, node));
        if (first >= 0 && this.focus().header) this.focus.set({ ...this.focus(), column: first });
        this.pendingScroll = true;
    }

    private isDescendant(axis: PivotAxis, node: number, ancestor: number): boolean {
        for (let n = node; n > 0; n = axis.parent[n]) if (n === ancestor) return true;
        return false;
    }

    /** Expands or collapses every group of a level of the rows. */
    setLevelExpanded(depth: number, expanded: boolean): void {
        const rows = this.sortedRows();
        const collapsed = new Set(this.layoutValue().collapsed ?? []);
        for (let n = 1; n < rows.size; n++) {
            if (rows.depth[n] !== depth || rows.childStart[n + 1] === rows.childStart[n]) continue;
            if (expanded) collapsed.delete(rows.pathKey[n]);
            else collapsed.add(rows.pathKey[n]);
        }
        this.updateLayout({ collapsed: [...collapsed] });
        this.announce(expanded ? this.texts().allExpanded : this.texts().allCollapsed);
    }

    /** Sorts the rows by a column: descending, then ascending, then not at all. */
    sortByColumn(node: number, valueIndex: number, direction?: 'asc' | 'desc' | null): void {
        if (this.disabled()) return;
        const current = this.sortColumn();
        const same = current && current.node === node && current.valueIndex === valueIndex;
        const next = direction !== undefined ? direction : !same ? 'desc' : current!.direction === 'desc' ? 'asc' : null;
        const sort = { ...(this.layoutValue().sort ?? {}) };
        if (next) sort.column = { path: pivotPath(this.result().columns, node), valueIndex, direction: next };
        else delete sort.column;
        this.updateLayout({ sort });
        const texts = this.texts();
        if (!next) this.announce(texts.sortCleared);
        else {
            const index = this.columnLayout().columns.findIndex((column) => column.node === node && column.valueIndex === valueIndex);
            this.announce(formatMessage(texts.sortedBy, { column: this.columnLabels()[index] ?? '', direction: next === 'asc' ? texts.ascending : texts.descending }, this.messageLocale()));
        }
    }

    /** Sorts the members of a level by their labels. */
    sortLevel(levelKey: string, direction: 'asc' | 'desc'): void {
        const sort = { ...(this.layoutValue().sort ?? {}) };
        sort.fields = { ...(sort.fields ?? {}), [levelKey]: direction };
        delete sort.column;
        this.updateLayout({ sort });
        this.announce(this.texts()[direction === 'asc' ? 'sortAscending' : 'sortDescending']);
    }

    /** Selects a cell and tells the application. */
    selectCell(node: number, column: number, extend = false, from?: { node: number; column: number }): void {
        const col = this.columnLayout().columns[column];
        if (!col) return;
        const current = this.selection();
        const anchor = extend && current ? current.anchor : extend && from && from.column >= 0 ? from : { node, column };
        this.selection.set({ anchor, focus: { node, column } });
        if (!extend) this.cellSelect.emit(this.cellEvent(node, col));
    }

    /** Shows the records of a cell, unless the application prevents it. */
    drillDownCell(node: number, column: number): void {
        const col = this.columnLayout().columns[column];
        if (!col || this.disabled()) return;
        let prevented = false;
        const event: PivotDrillDownEvent<T> = {
            ...this.cellEvent(node, col),
            preventDefault: () => {
                prevented = true;
                event.defaultPrevented = true;
            },
            defaultPrevented: false
        };
        this.drillDown.emit(event);
        if (prevented) return;
        const fields = this.recordFields();
        const rows = event.records.map((record: any) => {
            const row: Record<string, string> = {};
            for (const field of fields) row[field.name] = this.recordText(field, record?.[field.name]);
            return row;
        });
        const path = `${this.rowLabel(node)}, ${this.columnLabels()[column]}`;
        this.recordsDialog.set({ title: formatMessage(this.texts().recordsTitle, { path, count: rows.length }, this.messageLocale()), rows });
    }

    drillDownSelected(): void {
        const cell = this.statusCell();
        if (cell) this.drillDownCell(cell.node, cell.index);
    }

    closeRecords(): void {
        this.recordsDialog.set(null);
    }

    /** Text of a value of a record in the dialog. */
    private recordText(field: PivotField, value: unknown): string {
        if (value === null || value === undefined) return '';
        const locale = this.formatLocale();
        if (typeof field.format === 'function') return String(field.format(value, locale ?? this.messageLocale()));
        if (field.type === 'date' || value instanceof Date) {
            const date = this.dateAdapter.deserialize(value);
            if (date !== null && this.dateAdapter.isValid(date)) return this.dateAdapter.format(date, (field.format as Intl.DateTimeFormatOptions) ?? { dateStyle: 'medium' }, locale);
        }
        if (typeof value === 'number') return new Intl.NumberFormat(locale, (field.format as Intl.NumberFormatOptions) ?? { maximumFractionDigits: 20 }).format(value);
        if (typeof value === 'boolean') return value ? this.texts().yes : this.texts().no;
        return String(value);
    }

    /** The cell or header under a pointer event. */
    private hit(event: Event): { kind: 'cell'; node: number; column: number } | { kind: 'rowheader'; node: number } | { kind: 'header'; cell: PivotHeaderCell } | { kind: 'corner' } | null {
        const target = event.target as Element;
        if (target.closest?.('[data-p-corner]')) return { kind: 'corner' };
        const header = target.closest?.('[data-p-header-row]');
        if (header) {
            const cell = this.headerCellAt(Number(header.getAttribute('data-p-header-row')), Number(header.getAttribute('data-p-header-col')));
            return cell ? { kind: 'header', cell } : null;
        }
        const rowEl = target.closest?.('[data-p-row]');
        const colEl = target.closest?.('[data-p-col]');
        if (!rowEl || !colEl) return null;
        const index = Number(rowEl.getAttribute('data-p-row'));
        const node = this.visibleRows().rows[index];
        if (node === undefined || index >= this.visibleRows().count) return null;
        const column = Number(colEl.getAttribute('data-p-col'));
        return column < 0 ? { kind: 'rowheader', node } : { kind: 'cell', node, column };
    }

    onGridClick(event: MouseEvent): void {
        if (this.disabled()) return;
        const hit = this.hit(event);
        if (!hit) return;
        const toggler = !!(event.target as Element).closest?.('[data-p-toggler]');
        this.focusViewport();
        if (hit.kind === 'corner') {
            this.focus.set({ header: true, headerRow: 0, node: -1, column: -1 });
            return;
        }
        if (hit.kind === 'header') {
            this.focus.set({ header: true, headerRow: hit.cell.row, node: -1, column: hit.cell.column });
            if (hit.cell.collapsible && (toggler || !hit.cell.sortable)) this.toggleColumn(hit.cell.node);
            else if (hit.cell.sortable) this.sortByColumn(hit.cell.node, Math.max(0, hit.cell.valueIndex));
            return;
        }
        if (hit.kind === 'rowheader') {
            this.focus.set({ header: false, headerRow: 0, node: hit.node, column: -1 });
            if (toggler) this.toggleRow(hit.node);
            return;
        }
        this.focus.set({ header: false, headerRow: 0, node: hit.node, column: hit.column });
        const col = this.columnLayout().columns[hit.column];
        if (col) this.cellClick.emit(this.cellEvent(hit.node, col));
        this.selectCell(hit.node, hit.column, event.shiftKey);
    }

    onGridDoubleClick(event: MouseEvent): void {
        if (this.disabled()) return;
        const hit = this.hit(event);
        if (hit?.kind === 'cell') this.drillDownCell(hit.node, hit.column);
        else if (hit?.kind === 'rowheader' && !(event.target as Element).closest?.('[data-p-toggler]')) this.toggleRow(hit.node);
    }

    onContextMenu(event: MouseEvent): void {
        if (this.disabled()) return;
        const hit = this.hit(event);
        if (!hit) return;
        event.preventDefault();
        if (hit.kind === 'corner') this.focus.set({ header: true, headerRow: 0, node: -1, column: -1 });
        else if (hit.kind === 'header') this.focus.set({ header: true, headerRow: hit.cell.row, node: -1, column: hit.cell.column });
        else if (hit.kind === 'rowheader') this.focus.set({ header: false, headerRow: 0, node: hit.node, column: -1 });
        else {
            this.focus.set({ header: false, headerRow: 0, node: hit.node, column: hit.column });
            const range = this.selectionRange();
            const index = this.visibleRows().rowOf[hit.node];
            if (!range || index < range.r0 || index > range.r1 || hit.column < range.c0 || hit.column > range.c1) this.selectCell(hit.node, hit.column);
        }
        this.focusViewport();
        this.showMenu(event);
    }

    onMenuHide(): void {
        if (!this.menuReturnFocus || !isPlatformBrowser(this.platformId)) return;
        this.menuReturnFocus = false;
        setTimeout(() => {
            const active = this.document.activeElement;
            const lost = !active || active === this.document.body || !active.isConnected || !!active.closest('.p-contextmenu');
            if (!this.destroyed && lost && this.recordsDialog() === null) this.focusViewport();
        });
    }

    private showMenu(event: any): void {
        this.menuItems.set(this.buildMenu());
        this.menuReturnFocus = true;
        this.contextMenu()?.show(event);
    }

    private openMenuFromKeyboard(): void {
        const id = this.activeDescendant();
        const element = id ? this.document.getElementById(id) : null;
        const rect = (element ?? this.viewportRef()?.nativeElement)?.getBoundingClientRect();
        const view = this.document.defaultView;
        this.showMenu({ pageX: (rect?.left ?? 0) + 16 + (view?.scrollX ?? 0), pageY: (rect?.bottom ?? 0) + (view?.scrollY ?? 0), preventDefault() {}, stopPropagation() {} });
    }

    /** Items of the context menu of the focused cell. */
    buildMenu(): MenuItem[] {
        const focus = this.focus();
        const texts = this.texts();
        const locale = this.messageLocale();
        const items: MenuItem[] = [];
        const showAs: MenuItem = {
            label: texts.showAs,
            items: SHOW_AS.map((mode) => ({ label: texts.showAsOptions[mode], disabled: this.layoutShowAs() === mode, command: () => this.setShowAs(mode) }))
        };
        if (focus.header) {
            const cell = focus.column >= 0 ? this.headerCellAt(focus.headerRow, focus.column) : null;
            if (cell?.sortable) {
                const valueIndex = Math.max(0, cell.valueIndex);
                items.push(
                    { label: texts.sortDescending, command: () => this.sortByColumn(cell.node, valueIndex, 'desc') },
                    { label: texts.sortAscending, command: () => this.sortByColumn(cell.node, valueIndex, 'asc') },
                    { label: texts.clearSort, disabled: !this.sortColumn(), command: () => this.sortByColumn(cell.node, valueIndex, null) }
                );
            }
            if (cell?.collapsible) items.push({ label: cell.expanded ? texts.collapse : texts.expand, command: () => this.toggleColumn(cell.node) });
            const columns = this.sortedColumns();
            const level = cell && cell.node > 0 && (cell.kind === 'group' || cell.kind === 'member') ? columns.levels[columns.depth[cell.node] - 1] : undefined;
            if (level) {
                items.push(
                    { separator: true },
                    { label: texts.sortAscending + ': ' + this.levelHeader(level), command: () => this.sortLevel(level.key, 'asc') },
                    { label: texts.sortDescending + ': ' + this.levelHeader(level), command: () => this.sortLevel(level.key, 'desc') }
                );
                const index = this.layoutValue().columns.findIndex((item) => resolvePivotLevel(item, this.fieldList(), this.data() ?? EMPTY_DATA).key === level.key);
                const chip = this.zoneChips().columns[index];
                if (chip && this.editable()) items.push({ label: formatMessage(texts.moveToRows, { field: chip.label }, locale), command: () => this.moveChip(chip, 'rows') });
            }
            items.push({ separator: true }, showAs);
            return items;
        }
        const rows = this.sortedRows();
        const node = focus.node;
        if (node < 0) return [showAs];
        if (focus.column < 0) {
            const depth = rows.depth[node];
            const level = node > 0 ? rows.levels[depth - 1] : undefined;
            const group = node > 0 && rows.childStart[node + 1] > rows.childStart[node];
            if (group) {
                const expanded = !this.collapsedRows().has(node);
                items.push({ label: expanded ? texts.collapse : texts.expand, command: () => this.toggleRow(node) });
            }
            if (level) {
                if (depth < rows.levels.length) {
                    items.push(
                        { label: formatMessage(texts.expandLevel, { field: this.levelHeader(level) }, locale), command: () => this.setLevelExpanded(depth, true) },
                        { label: formatMessage(texts.collapseLevel, { field: this.levelHeader(level) }, locale), command: () => this.setLevelExpanded(depth, false) }
                    );
                }
                items.push(
                    { separator: true },
                    { label: texts.sortAscending + ': ' + this.levelHeader(level), command: () => this.sortLevel(level.key, 'asc') },
                    { label: texts.sortDescending + ': ' + this.levelHeader(level), command: () => this.sortLevel(level.key, 'desc') }
                );
                const chip = this.zoneChips().rows[depth - 1];
                if (chip && this.editable()) items.push({ label: formatMessage(texts.moveToColumns, { field: chip.label }, locale), command: () => this.moveChip(chip, 'columns') });
            }
            items.push({ separator: true }, { label: texts.copy, command: () => this.copySelection() }, showAs);
            return items;
        }
        const column = this.columnLayout().columns[focus.column];
        if (column) {
            items.push(
                { label: texts.showRecords, command: () => this.drillDownCell(node, focus.column) },
                { label: texts.copy, command: () => this.copySelection() },
                { separator: true },
                { label: texts.sortDescending, command: () => this.sortByColumn(column.node, column.valueIndex, 'desc') },
                { label: texts.sortAscending, command: () => this.sortByColumn(column.node, column.valueIndex, 'asc') },
                { label: texts.clearSort, disabled: !this.sortColumn(), command: () => this.sortByColumn(column.node, column.valueIndex, null) },
                { separator: true },
                showAs
            );
        }
        return items;
    }

    /** Copies the selection, or the focused cell, as tab separated values. */
    copySelection(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        const visible = this.visibleRows();
        const layout = this.columnLayout();
        const result = this.result();
        const showAs = this.showAsOf();
        const formatters = this.formatters();
        const focus = this.focus();
        let range = this.selectionRange();
        if (!range && !focus.header && focus.node >= 0) {
            const row = visible.rowOf[focus.node];
            range = { r0: row, r1: row, c0: focus.column, c1: focus.column };
        }
        if (!range) return;
        const lines: string[] = [];
        let count = 0;
        for (let r = range.r0; r <= range.r1; r++) {
            const node = visible.rows[r];
            const cells: string[] = [];
            for (let c = range.c0; c <= range.c1; c++) {
                count++;
                if (c < 0) {
                    cells.push(this.rowLabel(node));
                    continue;
                }
                const column = layout.columns[c];
                const value = pivotShownValue(result, node, column.node, column.valueIndex, showAs[column.valueIndex]);
                cells.push(value === null ? '' : formatters[column.valueIndex](value).replace(BIDI_ISOLATES, ''));
            }
            lines.push(cells.join('\t'));
        }
        const text = lines.join('\n');
        const clipboard = this.document.defaultView?.navigator?.clipboard;
        clipboard?.writeText?.(text)?.catch?.(() => {});
        this.announce(formatMessage(this.texts().copied, { count }, this.messageLocale()));
    }

    /******************** Keyboard ********************/

    onKeydown(event: KeyboardEvent): void {
        if (this.disabled() || event.target !== this.viewportRef()?.nativeElement) return;
        const key = logicalArrowKey(event.key, this.el.nativeElement);
        const mod = event.ctrlKey || event.metaKey;
        const visible = this.visibleRows();
        const layout = this.columnLayout();
        const rows = this.sortedRows();
        const count = visible.count;
        const columns = layout.columns.length;
        const H = layout.headerRows;
        const focus = this.ensureFocus();
        const handled = () => {
            event.preventDefault();
            event.stopPropagation();
        };
        if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
            handled();
            this.openMenuFromKeyboard();
            return;
        }
        if (mod && (event.key === 'c' || event.key === 'C')) {
            handled();
            this.copySelection();
            return;
        }
        if (event.key === 'Escape' && this.selection()) {
            handled();
            this.selection.set(null);
            return;
        }
        // grid coordinates: rows 0..H-1 are the header, then the body rows; column 0 is the row header
        const gridRow = focus.header ? focus.headerRow : H + visible.rowOf[focus.node];
        const gridColumn = focus.column + 1;
        const totalRows = H + count;
        const page = Math.max(1, Math.floor(((this.viewportHeight() || 400) - this.headerHeight()) / this.rowHeight()) - 1);
        const goTo = (row: number, column: number, extend = false) => {
            handled();
            row = Math.max(0, Math.min(totalRows - 1, row));
            column = Math.max(0, Math.min(columns, column));
            if (row < H) {
                // in the header, a cell spans columns and rows: land on its first column
                const cell = column > 0 ? this.headerCellAt(row, column - 1) : null;
                this.focus.set({ header: true, headerRow: cell ? cell.row : 0, node: -1, column: cell ? cell.column : -1 });
            } else {
                const node = visible.rows[row - H];
                this.focus.set({ header: false, headerRow: 0, node, column: column - 1 });
                if (extend && column > 0) this.selectCell(node, column - 1, true, focus.header ? undefined : { node: focus.node, column: focus.column });
            }
            this.pendingScroll = true;
        };
        const headerCell = focus.header && focus.column >= 0 ? this.headerCellAt(focus.headerRow, focus.column) : null;
        switch (key) {
            case 'ArrowDown': {
                const next = headerCell ? headerCell.row + headerCell.rowSpan : focus.header && focus.column < 0 ? H : gridRow + 1;
                goTo(next, gridColumn, event.shiftKey);
                return;
            }
            case 'ArrowUp':
                goTo(gridRow - 1, gridColumn, event.shiftKey && gridRow - 1 >= H);
                return;
            case 'ArrowRight': {
                if (!focus.header && focus.column < 0 && focus.node > 0) {
                    const hasChildren = rows.childStart[focus.node + 1] > rows.childStart[focus.node];
                    if (hasChildren && this.collapsedRows().has(focus.node)) {
                        handled();
                        this.toggleRow(focus.node);
                        return;
                    }
                    if (hasChildren) {
                        goTo(gridRow + 1, 0);
                        return;
                    }
                }
                if (headerCell?.collapsible && !headerCell.expanded && !event.shiftKey) {
                    handled();
                    this.toggleColumn(headerCell.node);
                    return;
                }
                const next = headerCell ? headerCell.column + headerCell.span + 1 : gridColumn + 1;
                goTo(gridRow, next, event.shiftKey && gridColumn >= 1);
                return;
            }
            case 'ArrowLeft': {
                if (!focus.header && focus.column < 0 && focus.node > 0) {
                    const hasChildren = rows.childStart[focus.node + 1] > rows.childStart[focus.node];
                    if (hasChildren && !this.collapsedRows().has(focus.node)) {
                        handled();
                        this.toggleRow(focus.node);
                        return;
                    }
                    const parent = rows.parent[focus.node];
                    handled();
                    if (parent > 0) goTo(H + visible.rowOf[parent], 0);
                    return;
                }
                if (headerCell?.collapsible && headerCell.expanded && !event.shiftKey && headerCell.kind === 'group') {
                    handled();
                    this.toggleColumn(headerCell.node);
                    return;
                }
                const next = headerCell ? headerCell.column : gridColumn - 1;
                goTo(gridRow, next, event.shiftKey && next >= 1);
                return;
            }
            case 'Home':
                goTo(mod ? 0 : gridRow, 0);
                return;
            case 'End':
                goTo(mod ? totalRows - 1 : gridRow, columns);
                return;
            case 'PageDown':
                goTo(Math.max(gridRow, H - 1) + page, gridColumn, event.shiftKey);
                return;
            case 'PageUp':
                // in the header it goes to its first row; in the body it stops at the first row
                goTo(focus.header ? 0 : Math.max(H, gridRow - page), gridColumn, event.shiftKey && !focus.header);
                return;
            case 'Enter':
                handled();
                if (headerCell) {
                    if (headerCell.sortable) this.sortByColumn(headerCell.node, Math.max(0, headerCell.valueIndex));
                    else if (headerCell.collapsible) this.toggleColumn(headerCell.node);
                } else if (!focus.header && focus.node >= 0) {
                    if (focus.column < 0) this.toggleRow(focus.node);
                    else this.drillDownCell(focus.node, focus.column);
                }
                return;
            case ' ':
            case 'Spacebar':
                handled();
                if (!focus.header && focus.node >= 0 && focus.column >= 0) this.selectCell(focus.node, focus.column, event.shiftKey);
                else if (headerCell?.collapsible) this.toggleColumn(headerCell.node);
                else if (!focus.header && focus.column < 0) this.toggleRow(focus.node);
                return;
        }
    }

    /** The node of a new axis with the path of a node of the previous one, or of its closest ancestor that is left. */
    private remapNode(previous: PivotAxis, next: PivotAxis, node: number): number {
        for (let n = node; n > 0 && n < previous.size; n = previous.parent[n]) {
            const found = next.nodeOf.get(previous.pathKey[n]);
            if (found !== undefined) return found;
        }
        return 0;
    }

    /** The index of a column in a new column layout: the same path and value, or the column of its closest ancestor. */
    private remapColumn(column: PivotColumn | undefined, previous: PivotAxis, next: PivotAxis, columns: PivotColumn[], fallback: number): number {
        if (!column) return fallback;
        for (let n = column.node; n >= 0 && n < previous.size; n = previous.parent[n]) {
            const node = next.nodeOf.get(previous.pathKey[n]);
            if (node === undefined) continue;
            const same = columns.findIndex((c) => c.node === node && c.valueIndex === column.valueIndex && (n !== column.node || c.kind === column.kind));
            if (same >= 0) return same;
            const any = columns.findIndex((c) => c.node === node && c.valueIndex === column.valueIndex);
            if (any >= 0) return any;
            if (n === 0) break;
        }
        return fallback;
    }

    /** Points `aria-activedescendant` to the focused cell and marks it with `data-p-active`. */
    private markActive(id: string | null): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        const element = id ? this.document.getElementById(id) : null;
        if (this.activeElement && this.activeElement !== element) this.activeElement.removeAttribute('data-p-active');
        if (element) element.setAttribute('data-p-active', 'true');
        this.activeElement = element;
        if (element) viewport.setAttribute('aria-activedescendant', element.id);
        else viewport.removeAttribute('aria-activedescendant');
    }

    onViewportFocus(): void {
        if (this.disabled()) return;
        this.ensureFocus();
    }

    /** The focus, placed on the first cell when it is nowhere yet. */
    private ensureFocus(): FocusPosition {
        const focus = this.focus();
        const visible = this.visibleRows();
        if (focus.header || (focus.node >= 0 && visible.rowOf[focus.node] >= 0)) return focus;
        // the first row in view, so that focusing the grid never scrolls it
        const first = Math.min(visible.count - 1, Math.ceil(this.scrollTop() / this.rowHeight()));
        const next: FocusPosition = visible.count ? { header: false, headerRow: 0, node: visible.rows[first], column: -1 } : { header: true, headerRow: 0, node: -1, column: -1 };
        this.focus.set(next);
        return next;
    }

    /******************** Scrolling ********************/

    onScroll(): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        this.scrollTop.set(viewport.scrollTop);
        this.scrollLeft.set(viewport.scrollLeft);
    }

    private measure(): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        this.viewportHeight.set(viewport.clientHeight);
        this.viewportWidth.set(viewport.clientWidth);
    }

    private focusViewport(): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (viewport && this.document.activeElement !== viewport) viewport.focus({ preventScroll: true });
    }

    /** Scrolls so that the focused cell is visible below the header and beside the row headers. */
    private scrollFocusIntoView(): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        const focus = this.focus();
        const rowH = this.rowHeight();
        const colW = this.columnWidthPx();
        if (!focus.header && focus.node >= 0) {
            const row = this.visibleRows().rowOf[focus.node];
            if (row >= 0) {
                const top = row * rowH;
                const height = viewport.clientHeight - this.headerHeight();
                if (top < viewport.scrollTop) viewport.scrollTop = top;
                else if (top + rowH > viewport.scrollTop + height) viewport.scrollTop = top + rowH - height;
            }
        }
        if (focus.column >= 0) {
            const start = focus.column * colW;
            const width = viewport.clientWidth - this.rowHeaderWidthPx();
            const rtl = isRtl(this.el.nativeElement);
            const left = Math.abs(viewport.scrollLeft);
            let next = left;
            if (start < left) next = start;
            else if (start + colW > left + width) next = start + colW - width;
            if (next !== left) viewport.scrollLeft = rtl ? -next : next;
        } else if (Math.abs(viewport.scrollLeft) > 0 && focus.header) {
            // the corner and the row headers are sticky: nothing to scroll
        }
        this.onScroll();
    }

    /******************** Export ********************/

    /**
     * The pivot as a sheet of the xlsx writer, to add to a workbook of your own: the merged header, the indented row headers, the totals in bold
     * and the number formats of the values.
     * @param options - `expandAll` writes every row and column group expanded.
     * @group Method
     */
    toXlsxSheet(options: { expandAll?: boolean } = {}): XlsxSheet {
        const layout = this.exportColumnLayout(options);
        const rowsAxis = this.sortedRows();
        const visible = options.expandAll ? pivotVisibleRows(rowsAxis, new Set(), this.showRowTotals()) : this.visibleRows();
        const columns = this.sortedColumns();
        const result = this.result();
        const showAs = this.showAsOf();
        const headers = this.valueHeaders();
        const texts = this.texts();
        const locale = this.messageLocale();
        const H = layout.headerRows;
        const numFmts = this.result().values.map((value, i) => this.excelFormat(value, showAs[i]));
        const sheetRows: (XlsxCell | string | number | null)[][] = [];
        const merges: string[] = [];
        const ref = (row: number, column: number) => `${columnName(column)}${row + 1}`;
        for (let r = 0; r < H; r++) sheetRows.push(new Array(layout.columns.length + 1).fill(null));
        sheetRows[0][0] = { value: this.cornerLabel(), bold: true };
        if (H > 1) merges.push(`${ref(0, 0)}:${ref(H - 1, 0)}`);
        for (const cells of layout.header) {
            for (const cell of cells) {
                let label: string;
                if (cell.kind === 'grand') label = columns.levels.length || headers.length !== 1 ? texts.grandTotal : headers[0];
                else if (cell.kind === 'value') label = headers[cell.valueIndex] ?? '';
                else if (cell.kind === 'total') label = formatMessage(texts.total, { name: columns.label[cell.node] }, locale);
                else label = columns.label[cell.node];
                sheetRows[cell.row][cell.column + 1] = { value: label, bold: true };
                if (cell.span > 1 || cell.rowSpan > 1) merges.push(`${ref(cell.row, cell.column + 1)}:${ref(cell.row + cell.rowSpan - 1, cell.column + cell.span)}`);
            }
        }
        const subtotals = this.showSubtotals();
        const collapsed = options.expandAll ? new Set<number>() : this.collapsedRows();
        for (let i = 0; i < visible.count; i++) {
            const node = visible.rows[i];
            const grand = node === 0;
            const group = !grand && rowsAxis.childStart[node + 1] > rowsAxis.childStart[node];
            const blank = group && !collapsed.has(node) && !subtotals;
            const indent = grand ? '' : '    '.repeat(Math.max(0, rowsAxis.depth[node] - 1));
            const line: (XlsxCell | string | number | null)[] = [{ value: indent + (grand ? texts.grandTotal : rowsAxis.label[node]), bold: grand || group }];
            for (const column of layout.columns) {
                const value = blank ? null : pivotShownValue(result, node, column.node, column.valueIndex, showAs[column.valueIndex]);
                line.push(value === null ? null : { value, type: 'number', numFmt: numFmts[column.valueIndex], bold: grand || group || column.kind !== 'leaf' });
            }
            sheetRows.push(line);
        }
        const rtl = isPlatformBrowser(this.platformId) && isRtl(this.el.nativeElement);
        return {
            name: this.ariaLabel() || texts.grid,
            rows: sheetRows as any,
            merges,
            frozenRows: H,
            frozenColumns: 1,
            rightToLeft: rtl,
            columns: [{ width: 36 }, ...layout.columns.map(() => ({ width: 16 }))]
        };
    }

    /** The columns of an export: as shown, or every group expanded. */
    private exportColumnLayout(options: { expandAll?: boolean }) {
        return options.expandAll ? pivotColumnLayout(this.sortedColumns(), { collapsed: new Set(), valueCount: this.result().values.length, subtotals: this.showSubtotals(), grandTotal: this.showColumnTotals() }) : this.columnLayout();
    }

    /**
     * The pivot as shown, as rows of cells: the header rows (a merged header cell gives its text to its first cell, the others are `null`), then a row
     * per visible row with its label (indented by four spaces a level) and its values, totals included. It is the matrix that {@link exportXlsx}
     * writes, without the styles, to paste in a Spreadsheet or to copy elsewhere. Values are raw numbers: a value shown as a percentage is a fraction
     * (`0.25` for 25%) and a currency a plain number. With `withFormats`, the result also holds `formats`, a matrix of the same size with the `Intl`
     * number options each value is shown with (`null` for texts, empty cells and values written by a format function).
     * @param options - `expandAll` gives every row and column group expanded; `withFormats` adds the number formats.
     * @group Method
     */
    toCells(options?: { expandAll?: boolean; withFormats?: false }): (string | number | null)[][];
    toCells(options: { expandAll?: boolean; withFormats: true }): PivotCells;
    toCells(options: { expandAll?: boolean; withFormats?: boolean } = {}): (string | number | null)[][] | PivotCells {
        const cells = (this.toXlsxSheet(options).rows as (XlsxCell | string | number | null)[][]).map((row) =>
            row.map((cell) => {
                const value = cell !== null && typeof cell === 'object' ? cell.value : cell;
                return value === null || value === undefined ? null : typeof value === 'number' || typeof value === 'string' ? value : String(value);
            })
        );
        if (!options.withFormats) return cells;
        const columns = this.exportColumnLayout(options).columns;
        const showAs = this.showAsOf();
        const byValue = this.result().values.map((value, i) => this.cellFormat(value, showAs[i]));
        const formats = cells.map((row) => row.map((cell, c) => (c > 0 && typeof cell === 'number' ? (byValue[columns[c - 1]?.valueIndex] ?? null) : null)));
        return { cells, formats };
    }

    /** `Intl` number options a value is shown with, `null` when a function writes it. */
    private cellFormat(value: PivotValue, showAs: PivotShowAs): Intl.NumberFormatOptions | null {
        if (showAs !== 'value') return { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 };
        const format = this.valueFormat(value);
        if (typeof format === 'function') return null;
        const counting = value.aggregate === 'count' || value.aggregate === 'distinctCount';
        return { ...(format ?? { maximumFractionDigits: counting ? 0 : 2 }) };
    }

    /** Excel number format of a value, from its `Intl` options. */
    private excelFormat(value: PivotValue, showAs: PivotShowAs): string | undefined {
        if (showAs !== 'value') return '0.0%';
        const format = this.valueFormat(value);
        if (typeof format === 'function') return undefined;
        const counting = value.aggregate === 'count' || value.aggregate === 'distinctCount';
        try {
            const formatter = new Intl.NumberFormat(this.formatLocale(), format ?? { maximumFractionDigits: counting ? 0 : 2 });
            const options = formatter.resolvedOptions();
            const max = options.maximumFractionDigits ?? 0;
            const digits = ((options.useGrouping as unknown) === false ? '0' : '#,##0') + (max > 0 ? '.' + '0'.repeat(max) : '');
            if (options.style === 'percent') return `0${max > 0 ? '.' + '0'.repeat(max) : ''}%`;
            if (options.style === 'currency') {
                const parts = formatter.formatToParts(1);
                const symbol = (parts.find((part) => part.type === 'currency')?.value ?? '').replace(/"/g, '');
                const before = parts.findIndex((part) => part.type === 'currency') < parts.findIndex((part) => part.type === 'integer');
                return before ? `"${symbol}"${digits}` : `${digits} "${symbol}"`;
            }
            return digits;
        } catch {
            return undefined;
        }
    }

    /******************** Announcements ********************/

    /** Announces a message in the live region; `throttled` messages wait for the keyboard to settle. */
    private announce(message: string, throttled = false): void {
        clearTimeout(this.announceTimer);
        const set = () => this.announcement.set(this.announcement() === message ? `${message} ` : message);
        if (throttled && isPlatformBrowser(this.platformId)) this.announceTimer = setTimeout(set, 250);
        else set();
    }
}

@NgModule({
    imports: [PivotGrid, SharedModule],
    exports: [PivotGrid, SharedModule]
})
export class PivotGridModule {}
