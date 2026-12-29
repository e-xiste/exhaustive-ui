import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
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
import { InputNumber } from '@exhaustive-ui/core/inputnumber';
import { Listbox } from '@exhaustive-ui/core/listbox';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import type {
    GanttCalendar,
    GanttCellTemplateContext,
    GanttColumn,
    GanttDependency,
    GanttDependencyCreateEvent,
    GanttDependencyDeleteEvent,
    GanttDependencyType,
    GanttExpandedChangeEvent,
    GanttId,
    GanttLabels,
    GanttPassThrough,
    GanttSelectionChangeEvent,
    GanttTask,
    GanttTaskBarTemplateContext,
    GanttTaskChangeCause,
    GanttTaskChangeEvent,
    GanttTaskClickEvent,
    GanttTooltipTemplateContext,
    GanttViewMode
} from '@exhaustive-ui/core/types/gantt';
import { isRtl, logicalArrowKey } from '@exhaustive-ui/core/utils';
import { downloadXlsx, type XlsxCell } from '@exhaustive-ui/core/xlsx';
import { uuid } from '@exhaustive-ui/utils';
import { ganttLocaleWorkingDays, GanttWorkCalendar } from './scheduler/calendar';
import { ganttDayNumber, ganttDayParts, ganttWeekday, mod } from './scheduler/days';
import { findGanttCycle, GanttScheduledTask, GanttScheduleResult, GanttScheduleTask, scheduleGantt } from './scheduler/scheduler';
import { GanttStyle } from './style/ganttstyle';

/**
 * Default texts of Gantt.
 * @group Constants
 */
export const GANTT_DEFAULT_LABELS: GanttLabels = {
    gantt: 'Gantt chart',
    toolbar: 'Gantt toolbar',
    today: 'Today',
    scale: 'Time scale',
    day: 'Day',
    week: 'Week',
    month: 'Month',
    quarter: 'Quarter',
    criticalPath: 'Critical path',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    exportPng: 'Export as PNG',
    exportXlsx: 'Export to Excel',
    task: 'Task',
    start: 'Start',
    end: 'End',
    duration: 'Duration',
    progress: 'Progress',
    predecessors: 'Predecessors',
    expand: 'Expand',
    collapse: 'Collapse',
    splitter: 'Resize the task list',
    durationShort: '{count, plural, one {#d} other {#d}}',
    workingDays: '{count, plural, one {# working day} other {# working days}}',
    calendarDays: '{count, plural, one {# day} other {# days}}',
    percentDone: '{percent} done',
    slack: '{count, plural, one {Slack # day} other {Slack # days}}',
    onCriticalPath: 'On the critical path',
    milestone: 'Milestone',
    summary: 'Summary',
    dateRange: '{start} – {end}',
    predecessorList: 'Predecessors: {list}',
    successorList: 'Successors: {list}',
    weekNumber: 'W{week}',
    quarterLabel: 'Q{quarter}',
    hint: 'Drag a bar to move it, its end to change its length. Keyboard: Alt with the arrows.',
    keyboardHelp:
        'Up and down arrows move between tasks, left and right collapse and expand. Alt with the arrows moves the task, Alt and Shift with the arrows change its length, Alt with Page Up or Page Down changes its progress. Enter renames, Shift F10 opens the actions.',
    nameEditor: 'Task name',
    dependencyTypes: {
        FS: 'Finish to start',
        SS: 'Start to start',
        FF: 'Finish to finish',
        SF: 'Start to finish'
    },
    contextMenu: 'Task actions',
    linkTo: 'Link to…',
    removeDependency: 'Remove dependency',
    dependencyItem: '{from} → {to}, {type}',
    rename: 'Rename',
    showInTimeline: 'Show in the timeline',
    linkDialogTitle: 'Link {name} to…',
    successor: 'Successor',
    dependencyType: 'Type',
    lag: 'Lag in working days',
    cancel: 'Cancel',
    link: 'Link',
    taskMoved: '{name} moved to {dates}',
    taskResized: '{name}: {duration}, ends {end}',
    progressChanged: '{name}: {percent} done',
    taskRenamed: 'Renamed to {name}',
    rescheduled: '{count, plural, one {# successor rescheduled} other {# successors rescheduled}}',
    moveLimited: '{name} can not start before {date}, because of its predecessors',
    dependencyCreated: 'Dependency added from {from} to {to}, {type}',
    dependencyDeleted: 'Dependency removed from {from} to {to}',
    dependencyCycle: 'Dependency refused: it would make a cycle through {tasks}',
    dependencyExists: 'This dependency already exists',
    dependencyCancelled: 'Dependency cancelled',
    dependencyBroken: '{name} is read-only and keeps its dates: a dependency is not met',
    dependencyNotMet: 'A dependency is not met',
    expanded: '{name} expanded',
    collapsed: '{name} collapsed',
    allExpanded: 'All tasks expanded',
    allCollapsed: 'All tasks collapsed',
    viewChanged: 'Time scale: {scale}',
    criticalPathShown: 'Critical path shown',
    criticalPathHidden: 'Critical path hidden',
    undone: 'Undone',
    redone: 'Redone',
    taskReadonly: 'This task is read-only',
    exported: '{name} exported'
};

const ICONS = {
    critical: 'M3 17h5l3-10h4l2 5h4',
    png: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 8.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3M21 16l-5-5-9 9',
    xlsx: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 12l5 5m0-5-5 5',
    chevron: 'm6 9 6 6 6-6'
};

const PIXELS_PER_DAY: Record<GanttViewMode, number> = { day: 32, week: 16, month: 6, quarter: 2 };
const VIEW_MODES: GanttViewMode[] = ['day', 'week', 'month', 'quarter'];
const HEADER_ROW_HEIGHT = 26;
const HEADER_HEIGHT = HEADER_ROW_HEIGHT * 2;
const OVERSCAN_ROWS = 8;
const OVERSCAN_PIXELS = 320;
const HISTORY_LIMIT = 200;
const MIN_LIST_WIDTH = 120;
/** Average width of a character of a bar label, in pixels, to tell whether it fits. */
const LABEL_CHAR_WIDTH = 6.5;

/** The same schedule, with tasks that now start at their scheduled dates no longer marked as moved. */
function notMoved(result: GanttScheduleResult, indexes: number[]): GanttScheduleResult {
    const written = new Set(indexes);
    const cache = new Map<number, GanttScheduledTask>();
    const at = (i: number): GanttScheduledTask => {
        if (!written.has(i)) return result.at(i);
        let task = cache.get(i);
        if (!task) {
            task = { ...result.at(i), moved: false };
            cache.set(i, task);
        }
        return task;
    };
    return {
        ...result,
        at,
        get: (id: GanttId) => {
            const i = result.indexOf(id);
            return i < 0 ? undefined : at(i);
        }
    };
}

/** A day as an ISO date, `YYYY-MM-DD`: the xlsx writer reads it as that calendar day, whatever the time zone. */
function isoDay(day: number): string {
    const { year, month, day: d } = ganttDayParts(day);
    return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
const DEFAULT_LIST_WIDTH = 420;
const MIN_TIMELINE_WIDTH = 120;
const DRAG_THRESHOLD = 3;
/** Half the diagonal of a milestone: where the arrows start and end. */
const MILESTONE_REACH = 8;
const LINK_TYPES: GanttDependencyType[] = ['FS', 'SS', 'FF', 'SF'];
const DEFAULT_COLUMNS: GanttColumn[] = [{ field: 'name' }, { field: 'start', width: 84 }, { field: 'duration', width: 64 }];
const EMPTY_TASKS: GanttTask[] = [];
const EMPTY_DEPENDENCIES: GanttDependency[] = [];

type BarKind = 'bar' | 'summary' | 'milestone';

interface BarView {
    kind: BarKind;
    x: number;
    width: number;
    progress: number;
    critical: boolean;
    labelX: number;
    /** Distance of the label from the inline end of the timeline when it does not fit after the bar and goes before it; null otherwise. */
    labelEnd: number | null;
    readonly: boolean;
    className: string;
    color: string | null;
    context: GanttTaskBarTemplateContext;
}

interface CellView {
    field: string;
    text: string;
    width: number | null;
    end: boolean;
    muted: boolean;
    className: string | undefined;
    template: TemplateRef<GanttCellTemplateContext> | null;
    context: GanttCellTemplateContext;
}

interface RowView {
    /** Key of the DOM row: rows that scroll out are reused for the rows that scroll in. */
    slot: number;
    index: number;
    row: number;
    id: string;
    task: GanttTask;
    top: number;
    level: number;
    posinset: number;
    setsize: number;
    summary: boolean;
    milestone: boolean;
    expanded: boolean | null;
    selected: boolean;
    active: boolean;
    editing: boolean;
    indent: number;
    className: string | undefined;
    timelineClass: string | undefined;
    cells: CellView[];
    bar: BarView | null;
    label: string;
    dragging: boolean;
}

interface LinkView {
    id: GanttId;
    key: string;
    d: string;
    head: string;
    broken: boolean;
    className: string | undefined;
}

interface ScaleCell {
    key: number;
    x: number;
    width: number;
    label: string;
    secondary: string;
    center: boolean;
    today: boolean;
}

interface DragState {
    kind: 'move' | 'resize' | 'progress';
    index: number;
    pointerId: number;
    startX: number;
    started: boolean;
    origStart: number;
    origEnd: number;
    duration: number;
    milestone: boolean;
    /** Earliest first day allowed by the predecessors, or -Infinity. */
    bound: number;
    /** Inline start of the bar on the screen, and its width, for the progress. */
    barStart: number;
    barWidth: number;
}

interface DragPreview {
    index: number;
    kind: 'move' | 'resize' | 'progress';
    start: number;
    end: number;
    duration: number;
    progress: number;
}

interface LinkDragState {
    from: number;
    side: 'start' | 'end';
    pointerId: number;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    target: number;
    targetSide: 'start' | 'end' | null;
}

interface HistoryEntry {
    before: { tasks: GanttTask[]; dependencies: GanttDependency[] };
    after: { tasks: GanttTask[]; dependencies: GanttDependency[] };
}

interface TreeInfo {
    childStart: Int32Array;
    childList: Int32Array;
    roots: number[];
    level: Int32Array;
    posinset: Int32Array;
    setsize: Int32Array;
}

/**
 * Gantt is an accessible, keyboard-first project planning chart: a task tree beside a timeline, with summary tasks and milestones, the four types
 * of dependencies with lags, automatic scheduling on a working calendar, the critical path, drag and resize snapped to working days, undo and redo,
 * virtualized rows and timeline for large projects, and PNG and Excel exports.
 * @group Components
 */
@Component({
    selector: 'p-gantt',
    standalone: true,
    imports: [NgTemplateOutlet, FormsModule, SharedModule, BindModule, ContextMenuModule, SelectButton, Dialog, Listbox, InputNumber, Button],
    template: `
        @if (showToolbar()) {
            <div [class]="cx('toolbar')" role="toolbar" [attr.aria-label]="texts().toolbar" [attr.aria-controls]="viewportId" [pBind]="ptm('toolbar')">
                @if (toolbarStartTemplate()) {
                    <ng-container *ngTemplateOutlet="toolbarStartTemplate()!" />
                }
                <button type="button" [class]="cx('toolbarButton')" [disabled]="disabled()" (click)="goToToday()" [pBind]="ptm('toolbarButton')">{{ texts().today }}</button>
                <p-select-button
                    [class]="cx('pcViewMode')"
                    [options]="viewModeOptions()"
                    optionLabel="label"
                    optionValue="value"
                    [allowEmpty]="false"
                    [ariaLabel]="texts().scale"
                    [ngModel]="viewMode()"
                    [ngModelOptions]="{ standalone: true }"
                    [disabled]="disabled()"
                    size="small"
                    [unstyled]="unstyled()"
                    [pt]="ptm('pcViewMode')"
                    (ngModelChange)="setViewMode($event)"
                />
                <span [class]="cx('toolbarSeparator')" aria-hidden="true" [pBind]="ptm('toolbarSeparator')"></span>
                <button type="button" [class]="cx('toolbarButton')" [attr.aria-pressed]="showCriticalPath()" [disabled]="disabled()" (click)="toggleCriticalPath()" [pBind]="ptm('toolbarButton')">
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
                        <path [attr.d]="icons.critical" />
                        <circle cx="3" cy="17" r="1" />
                        <circle cx="21" cy="12" r="1" />
                    </svg>
                    <span>{{ texts().criticalPath }}</span>
                </button>
                <button type="button" [class]="cx('toolbarButton')" [disabled]="disabled()" (click)="expandAll()" [pBind]="ptm('toolbarButton')">{{ texts().expandAll }}</button>
                <button type="button" [class]="cx('toolbarButton')" [disabled]="disabled()" (click)="collapseAll()" [pBind]="ptm('toolbarButton')">{{ texts().collapseAll }}</button>
                <span [class]="cx('toolbarSpacer')"></span>
                @if (toolbarEndTemplate()) {
                    <ng-container *ngTemplateOutlet="toolbarEndTemplate()!" />
                }
                <button type="button" [class]="cx('toolbarButton', { iconOnly: true })" [attr.aria-label]="texts().exportPng" [attr.title]="texts().exportPng" [disabled]="disabled()" (click)="exportPng()" [pBind]="ptm('toolbarButton')">
                    <svg [class]="cx('toolbarIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [pBind]="ptm('toolbarIcon')">
                        <path [attr.d]="icons.png" />
                    </svg>
                </button>
                <button type="button" [class]="cx('toolbarButton', { iconOnly: true })" [attr.aria-label]="texts().exportXlsx" [attr.title]="texts().exportXlsx" [disabled]="disabled()" (click)="exportXlsx()" [pBind]="ptm('toolbarButton')">
                    <svg [class]="cx('toolbarIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [pBind]="ptm('toolbarIcon')">
                        <path [attr.d]="icons.xlsx" />
                    </svg>
                </button>
            </div>
        }
        <div [class]="cx('body')" style="position: relative; display: flex; min-height: 0" [pBind]="ptm('body')">
            <div
                #viewport
                [class]="cx('viewport')"
                [attr.id]="viewportId"
                role="treegrid"
                style="position: relative; flex: 1 1 auto; min-width: 0"
                [style.overflow]="disabled() ? 'hidden' : 'auto'"
                [style.max-height]="scrollHeight()"
                [attr.tabindex]="disabled() ? -1 : 0"
                [attr.aria-label]="ariaLabelledBy() ? null : ariaLabel() || texts().gantt"
                [attr.aria-labelledby]="ariaLabelledBy()"
                [attr.aria-describedby]="helpId"
                [attr.aria-rowcount]="visible().count + 1"
                [attr.aria-colcount]="columnsView().length"
                [attr.aria-readonly]="readonly() || null"
                [attr.aria-disabled]="disabled() || null"
                [attr.aria-activedescendant]="editingIndex() !== null || disabled() ? null : activeDescendant()"
                (scroll)="onScroll()"
                (keydown)="onKeydown($event)"
                (contextmenu)="onContextMenu($event)"
                [pBind]="ptm('viewport')"
            >
                <div [class]="cx('content')" role="presentation" style="position: relative" [style.width.px]="listWidth() + timelineWidth()" [style.height.px]="headerHeight + rowsHeight()">
                    <div [class]="cx('head')" role="presentation" style="position: sticky; top: 0; z-index: 3; display: flex; box-sizing: border-box" [style.height.px]="headerHeight" [style.width.px]="listWidth() + timelineWidth()">
                        <div [class]="cx('listHeader')" role="rowgroup" style="position: sticky; inset-inline-start: 0; z-index: 1; display: flex; flex: none; box-sizing: border-box" [style.width.px]="listWidth()" [pBind]="ptm('listHeader')">
                            <div role="row" aria-rowindex="1" style="display: flex; flex: 1 1 auto; min-width: 0">
                                @for (column of columnsView(); track column.key; let i = $index) {
                                    <div
                                        [class]="cx('columnHeader', { end: column.end })"
                                        role="columnheader"
                                        [attr.aria-colindex]="i + 1"
                                        [style.flex]="column.width === null ? '1 1 0' : 'none'"
                                        [style.width.px]="column.width"
                                        style="min-width: 0"
                                        [pBind]="ptm('columnHeader')"
                                    >
                                        {{ column.header }}
                                    </div>
                                }
                            </div>
                        </div>
                        <div [class]="cx('header')" aria-hidden="true" style="position: relative; flex: none" [style.width.px]="timelineWidth()" [pBind]="ptm('header')">
                            <div [class]="cx('scaleRow', { bottom: false })" style="position: relative" [style.height.px]="headerRowHeight">
                                @for (cell of scale().top; track cell.key) {
                                    <div [class]="topScaleClass()" style="position: absolute; top: 0; height: 100%" [style.inset-inline-start.px]="cell.x" [style.width.px]="cell.width" [pBind]="pts().headerCell">
                                        <bdi>{{ cell.label }}</bdi>
                                    </div>
                                }
                            </div>
                            <div [class]="cx('scaleRow', { bottom: true })" style="position: relative" [style.height.px]="headerRowHeight">
                                @for (cell of scale().bottom; track cell.key) {
                                    <div [class]="scaleCellClass(cell)" style="position: absolute; top: 0; height: 100%" [style.inset-inline-start.px]="cell.x" [style.width.px]="cell.width" [pBind]="pts().headerCell">
                                        <bdi>{{ cell.label }}</bdi>
                                        @if (cell.secondary) {
                                            <bdi [class]="cls().weekNumber">{{ cell.secondary }}</bdi>
                                        }
                                    </div>
                                }
                            </div>
                        </div>
                    </div>
                    <div role="presentation" style="display: flex" [style.height.px]="rowsHeight()">
                        <div [class]="cx('list')" role="rowgroup" style="position: sticky; inset-inline-start: 0; z-index: 2; flex: none; box-sizing: border-box" [style.width.px]="listWidth()" [style.height.px]="rowsHeight()" [pBind]="ptm('list')">
                            @for (row of rows(); track row.slot) {
                                <div
                                    [class]="row.className"
                                    role="row"
                                    [attr.id]="row.id"
                                    [attr.aria-rowindex]="row.row + 2"
                                    [attr.aria-level]="row.level"
                                    [attr.aria-posinset]="row.posinset"
                                    [attr.aria-setsize]="row.setsize"
                                    [attr.aria-expanded]="row.expanded"
                                    [attr.aria-selected]="row.selected"
                                    [attr.aria-describedby]="row.active ? descriptionId : null"
                                    [attr.data-p-index]="row.index"
                                    [attr.data-p-selected]="row.selected || null"
                                    style="position: absolute; inset-inline: 0; display: flex"
                                    [style.top.px]="row.top"
                                    [style.height.px]="rowHeightPx()"
                                    (pointerdown)="onRowPointerDown($event, row)"
                                    (click)="onRowClick($event, row)"
                                    (dblclick)="onRowDoubleClick($event, row)"
                                    [pBind]="rowPt()"
                                >
                                    @for (cell of row.cells; track cell.field; let first = $first) {
                                        <div [class]="cell.className" role="gridcell" [style.flex]="cell.width === null ? '1 1 0' : 'none'" [style.width.px]="cell.width" style="min-width: 0" [pBind]="cellPt()">
                                            @if (first) {
                                                <span style="flex: none" [style.width.px]="row.indent" aria-hidden="true"></span>
                                                @if (row.summary) {
                                                    <span
                                                        [class]="row.expanded ? cls().toggler : cls().togglerCollapsed"
                                                        aria-hidden="true"
                                                        data-p-toggler="true"
                                                        (click)="onTogglerClick($event, row)"
                                                        (pointerdown)="$event.stopPropagation()"
                                                        [pBind]="pts().toggler"
                                                    >
                                                        <svg [class]="cls().togglerIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                                                            <path [attr.d]="icons.chevron" />
                                                        </svg>
                                                    </span>
                                                } @else if (row.milestone) {
                                                    <svg [class]="cls().milestoneIcon" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                                                        <rect x="2" y="2" width="8" height="8" rx="1" transform="rotate(45 6 6)" fill="currentColor" />
                                                    </svg>
                                                } @else {
                                                    <span [class]="cls().togglerSpacer" aria-hidden="true"></span>
                                                }
                                            }
                                            @if (first && row.editing) {
                                                <input
                                                    #nameEditor
                                                    type="text"
                                                    [class]="cls().nameEditor"
                                                    [attr.aria-label]="texts().nameEditor"
                                                    [value]="row.task.name"
                                                    (keydown)="onEditorKeydown($event)"
                                                    (blur)="commitEdit()"
                                                    (pointerdown)="$event.stopPropagation()"
                                                    [pBind]="pts().nameEditor"
                                                />
                                            } @else if (cell.template) {
                                                <ng-container *ngTemplateOutlet="cell.template; context: cell.context" />
                                            } @else {
                                                <bdi [class]="cls().cellText" [attr.title]="cell.muted ? null : cell.text">{{ cell.text }}</bdi>
                                            }
                                        </div>
                                    }
                                </div>
                            }
                        </div>
                        <div
                            #timeline
                            [class]="cx('timeline')"
                            aria-hidden="true"
                            style="position: relative; flex: none; overflow: clip; user-select: none"
                            [style.width.px]="timelineWidth()"
                            [style.height.px]="rowsHeight()"
                            (pointerdown)="onTimelinePointerDown($event)"
                            (click)="onTimelineClick($event)"
                            (dblclick)="onTimelineDoubleClick($event)"
                            [pBind]="ptm('timeline')"
                        >
                            @for (shade of nonWorking(); track shade.key) {
                                <div [class]="cls().nonWorking" style="position: absolute; top: 0; height: 100%" [style.inset-inline-start.px]="shade.x" [style.width.px]="shade.width" [pBind]="pts().nonWorking"></div>
                            }
                            @for (row of rows(); track row.slot) {
                                <div [class]="row.timelineClass" style="position: absolute; inset-inline: 0" [style.top.px]="row.top" [style.height.px]="rowHeightPx()" [attr.data-p-row]="row.index" [pBind]="timelineRowPt()">
                                    @if (row.bar; as bar) {
                                        @switch (bar.kind) {
                                            @case ('bar') {
                                                <div
                                                    [class]="bar.className"
                                                    [attr.data-p-task]="row.index"
                                                    style="position: absolute; top: 50%"
                                                    [style.inset-inline-start.px]="bar.x"
                                                    [style.width.px]="bar.width"
                                                    [style.--p-gantt-task-color]="bar.color"
                                                    [pBind]="barPt()"
                                                >
                                                    @if (taskBarTemplate()) {
                                                        <ng-container *ngTemplateOutlet="taskBarTemplate()!; context: bar.context" />
                                                    } @else {
                                                        <div [class]="cls().progress" style="position: absolute; inset-block: 0; inset-inline-start: 0" [style.width.%]="bar.progress" [pBind]="progressPt()"></div>
                                                    }
                                                    @if (!bar.readonly) {
                                                        <span [class]="cls().linkHandle" data-p-handle="link-start" style="position: absolute; top: 50%; inset-inline-start: -12px" [pBind]="linkHandlePt()"></span>
                                                        <span [class]="cls().linkHandle" data-p-handle="link-end" style="position: absolute; top: 50%; inset-inline-end: -12px" [pBind]="linkHandlePt()"></span>
                                                        <span [class]="cls().resizeHandle" data-p-handle="resize" style="position: absolute; inset-block: -3px; inset-inline-end: -5px; width: 10px" [pBind]="resizeHandlePt()"></span>
                                                        <span [class]="cls().progressHandle" data-p-handle="progress" style="position: absolute; top: 100%" [style.inset-inline-start.%]="bar.progress" [pBind]="progressHandlePt()"></span>
                                                    }
                                                </div>
                                            }
                                            @case ('summary') {
                                                <div [class]="bar.className" [attr.data-p-task]="row.index" style="position: absolute; top: 50%" [style.inset-inline-start.px]="bar.x" [style.width.px]="bar.width" [pBind]="summaryPt()"></div>
                                            }
                                            @case ('milestone') {
                                                <div [class]="bar.className" [attr.data-p-task]="row.index" style="position: absolute; top: 50%" [style.inset-inline-start.px]="bar.x" [pBind]="milestonePt()">
                                                    <span [class]="cls().milestoneShape"></span>
                                                    @if (!bar.readonly) {
                                                        <span [class]="cls().linkHandle" data-p-handle="link-start" style="position: absolute; top: 50%; inset-inline-start: -14px" [pBind]="linkHandlePt()"></span>
                                                        <span [class]="cls().linkHandle" data-p-handle="link-end" style="position: absolute; top: 50%; inset-inline-end: -14px" [pBind]="linkHandlePt()"></span>
                                                    }
                                                </div>
                                            }
                                        }
                                        @if (row.label) {
                                            <bdi
                                                [class]="cls().label"
                                                style="position: absolute; top: 50%"
                                                [style.inset-inline-start.px]="bar.labelEnd === null ? bar.labelX : null"
                                                [style.inset-inline-end.px]="bar.labelEnd"
                                                [attr.data-p-label-before]="bar.labelEnd !== null || null"
                                                [pBind]="labelPt()"
                                                >{{ row.label }}</bdi
                                            >
                                        }
                                        @if (row.dragging && tooltipContext(); as tip) {
                                            <div
                                                [class]="cls().tooltip"
                                                style="position: absolute; z-index: 4"
                                                [style.top]="row.row === 0 ? '100%' : null"
                                                [style.bottom]="row.row === 0 ? null : 'calc(100% - 4px)'"
                                                [style.inset-inline-start.px]="bar.x"
                                                [pBind]="pts().tooltip"
                                            >
                                                @if (tooltipTemplate()) {
                                                    <ng-container *ngTemplateOutlet="tooltipTemplate()!; context: tip" />
                                                } @else {
                                                    {{ tip.text }}
                                                }
                                            </div>
                                        }
                                    }
                                </div>
                            }
                            @if (links().length || linkDrag()) {
                                <svg
                                    [class]="cx('links')"
                                    style="position: absolute; overflow: visible; pointer-events: none"
                                    [style.top.px]="linkBox().y"
                                    [style.inset-inline-start.px]="linkBox().x"
                                    [style.transform]="rtl() ? 'scaleX(-1)' : null"
                                    [attr.width]="linkBox().width"
                                    [attr.height]="linkBox().height"
                                    [attr.viewBox]="linkBox().x + ' ' + linkBox().y + ' ' + linkBox().width + ' ' + linkBox().height"
                                    focusable="false"
                                    [pBind]="ptm('links')"
                                >
                                    @for (link of links(); track link.key) {
                                        <g [class]="link.className" [attr.data-p-link]="link.key" [attr.data-p-broken]="link.broken || null">
                                            <path [class]="cls().linkHit" [attr.d]="link.d" fill="none" stroke="transparent" stroke-width="10" pointer-events="stroke" />
                                            <path [class]="cls().linkPath" [attr.d]="link.d" [pBind]="linkPt()" />
                                            <path [class]="cls().linkHead" [attr.d]="link.head" />
                                        </g>
                                    }
                                    @if (linkDrag(); as drag) {
                                        <path [class]="cx('linkPreview')" [attr.d]="'M' + drag.x1 + ' ' + drag.y1 + 'L' + drag.x2 + ' ' + drag.y2" />
                                    }
                                </svg>
                            }
                            @if (todayX() !== null) {
                                <div [class]="cx('today')" style="position: absolute; top: 0; height: 100%; z-index: 1" [style.inset-inline-start.px]="todayX()" [attr.title]="texts().today" [pBind]="ptm('today')"></div>
                            }
                        </div>
                    </div>
                </div>
            </div>
            <div
                [class]="cx('splitter')"
                role="separator"
                aria-orientation="vertical"
                [attr.aria-label]="texts().splitter"
                [attr.aria-controls]="viewportId"
                [attr.aria-valuenow]="listWidth()"
                [attr.aria-valuemin]="minListWidth"
                [attr.aria-valuemax]="maxListWidth()"
                [attr.tabindex]="disabled() ? -1 : 0"
                style="position: absolute; top: 0; bottom: 0; z-index: 4"
                [style.inset-inline-start.px]="listWidth()"
                (pointerdown)="onSplitterPointerDown($event)"
                (keydown)="onSplitterKeydown($event)"
                [pBind]="ptm('splitter')"
            ></div>
        </div>
        @if (showStatusBar()) {
            <div [class]="cx('statusBar')" role="group" [attr.aria-label]="texts().gantt" [pBind]="ptm('statusBar')">
                @if (status(); as s) {
                    <bdi [class]="cx('statusName')">{{ s.name }}</bdi>
                    <bdi>{{ s.dates }}</bdi>
                    @if (s.duration) {
                        <bdi>{{ s.duration }}</bdi>
                    }
                    <bdi>{{ s.progress }}</bdi>
                    @if (s.slack) {
                        <bdi [class]="s.critical ? cx('statusCritical') : undefined">{{ s.slack }}</bdi>
                    }
                }
                <span [class]="cx('statusSpacer')"></span>
                <span [class]="cx('statusHint')">{{ texts().hint }}</span>
            </div>
        }

        <span [attr.id]="helpId" hidden>{{ texts().keyboardHelp }}</span>
        <span [attr.id]="descriptionId" hidden>{{ activeDescription() }}</span>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
        <p-context-menu #contextMenu [model]="menuItems()" appendTo="body" [ariaLabel]="texts().contextMenu" (onHide)="onContextMenuHide()" [pt]="ptm('pcContextMenu')" [unstyled]="unstyled()" />
        <p-dialog [visible]="linkDialog() !== null" (visibleChange)="$event || closeLinkDialog()" [modal]="true" [draggable]="false" [resizable]="false" [header]="linkDialogTitle()" appendTo="body" [pt]="ptm('pcLinkDialog')" [unstyled]="unstyled()">
            @if (linkDialog(); as dialog) {
                <div [class]="cx('linkDialogBody')">
                    <div [class]="cx('linkDialogField')">
                        <span [class]="cx('linkDialogLabel')" [attr.id]="linkIds.successor">{{ texts().successor }}</span>
                        <p-listbox
                            [options]="linkCandidates()"
                            optionLabel="name"
                            optionValue="id"
                            [filter]="true"
                            [virtualScroll]="linkCandidates().length > 100"
                            [virtualScrollItemSize]="38"
                            scrollHeight="14rem"
                            [ariaLabelledBy]="linkIds.successor"
                            [ngModel]="dialog.to"
                            [ngModelOptions]="{ standalone: true }"
                            (ngModelChange)="patchLinkDialog({ to: $event })"
                            [pt]="ptm('pcLinkList')"
                            [unstyled]="unstyled()"
                        />
                    </div>
                    <div [class]="cx('linkDialogField')">
                        <span [class]="cx('linkDialogLabel')" [attr.id]="linkIds.type">{{ texts().dependencyType }}</span>
                        <p-select-button
                            [options]="linkTypeOptions()"
                            optionLabel="label"
                            optionValue="value"
                            [allowEmpty]="false"
                            [ariaLabelledBy]="linkIds.type"
                            [ngModel]="dialog.type"
                            [ngModelOptions]="{ standalone: true }"
                            (ngModelChange)="patchLinkDialog({ type: $event })"
                            [pt]="ptm('pcLinkType')"
                            [unstyled]="unstyled()"
                        />
                    </div>
                    <div [class]="cx('linkDialogField')">
                        <label [class]="cx('linkDialogLabel')" [attr.for]="linkIds.lag">{{ texts().lag }}</label>
                        <p-input-number
                            [inputId]="linkIds.lag"
                            [showButtons]="true"
                            [min]="-999"
                            [max]="999"
                            [locale]="formatLocale()"
                            [ngModel]="dialog.lag"
                            [ngModelOptions]="{ standalone: true }"
                            (ngModelChange)="patchLinkDialog({ lag: $event ?? 0 })"
                            [pt]="ptm('pcLinkLag')"
                            [unstyled]="unstyled()"
                        />
                    </div>
                    @if (dialog.error) {
                        <div role="alert" [class]="cx('statusCritical')">{{ dialog.error }}</div>
                    }
                    <div [class]="cx('linkDialogFooter')">
                        <p-button [label]="texts().cancel" severity="secondary" [text]="true" (onClick)="closeLinkDialog()" [pt]="ptm('pcLinkButton')" [unstyled]="unstyled()" />
                        <p-button [label]="texts().link" [disabled]="dialog.to === null" (onClick)="confirmLinkDialog()" [pt]="ptm('pcLinkButton')" [unstyled]="unstyled()" />
                    </div>
                </div>
            }
        </p-dialog>
    `,
    providers: [GanttStyle, { provide: PARENT_INSTANCE, useExisting: Gantt }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class Gantt<T = any> extends BaseComponent<GanttPassThrough> {
    componentName = 'Gantt';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(GanttStyle);

    private readonly dateAdapter = inject(DateAdapter);

    /******************** Inputs ********************/

    /**
     * Tasks of the chart: a flat list, the hierarchy given by `parent`. The chart emits a new array at each change, the unchanged tasks shared, so it
     * can be bound two-way with `[(tasks)]`.
     * @defaultValue []
     * @group Props
     */
    readonly tasks = model<GanttTask<T>[]>(EMPTY_TASKS);
    /**
     * Dependencies between the tasks, two-way bindable: dependencies created or removed in the chart emit a new array.
     * @defaultValue []
     * @group Props
     */
    readonly dependencies = model<GanttDependency[]>(EMPTY_DEPENDENCIES);
    /**
     * Whether moving or resizing a task pushes its successors so that every dependency holds, and keeps a task from starting before its
     * predecessors allow. Tasks are never pulled earlier.
     * @defaultValue true
     * @group Props
     */
    readonly autoSchedule = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Working calendar: working days of the week, holidays, or calendar days. The working days default to the days outside the weekend of the locale.
     * @group Props
     */
    readonly calendar = input<GanttCalendar | undefined>();
    /**
     * Whether the tasks without slack and their dependencies are highlighted. Two-way bindable: the toolbar toggles it.
     * @defaultValue false
     * @group Props
     */
    readonly showCriticalPath = model<boolean>(false);
    /**
     * Time scale of the timeline. Two-way bindable: the toolbar changes it.
     * @defaultValue 'week'
     * @group Props
     */
    readonly viewMode = model<GanttViewMode>('week');
    /**
     * Time scales offered by the toolbar.
     * @defaultValue ['day', 'week', 'month', 'quarter']
     * @group Props
     */
    readonly viewModes = input<GanttViewMode[]>(VIEW_MODES);
    /**
     * Columns of the task list.
     * @defaultValue [{ field: 'name' }, { field: 'start', width: 84 }, { field: 'duration', width: 64 }]
     * @group Props
     */
    readonly columns = input<GanttColumn[]>(DEFAULT_COLUMNS);
    /**
     * Height of the rows in pixels; 36 by default, 30 when small, 42 when large.
     * @group Props
     */
    readonly rowHeight = input<number | undefined, unknown>(undefined, { transform: (value: unknown) => (value === undefined || value === null || value === '' ? undefined : numberAttribute(value)) });
    /**
     * Width of the task list in pixels. Two-way bindable: the splitter changes it. Left at its default, it is fitted once to 36% of a chart
     * narrower than 1170 pixels, with 340 pixels at least.
     * @defaultValue 420
     * @group Props
     */
    readonly listWidth = model<number>(DEFAULT_LIST_WIDTH);
    /**
     * Largest height of the scrollable area, a CSS length.
     * @defaultValue '32rem'
     * @group Props
     */
    readonly scrollHeight = input<string>('32rem');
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
     * Whether the line of today is drawn.
     * @defaultValue true
     * @group Props
     */
    readonly showToday = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Date of today, for the today line and the Today button; the current date of the `DateAdapter` by default.
     * @group Props
     */
    readonly todayDate = input<Date | string | number | object | undefined>();
    /**
     * When present, tasks and dependencies can be selected and read but not changed.
     * @defaultValue false
     * @group Props
     */
    readonly readonly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * When present, the chart can not be used.
     * @defaultValue false
     * @group Props
     */
    readonly disabled = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Size of the component: rows of 30px when small, 36px by default, 42px when large.
     * @group Props
     */
    readonly size = input<'small' | 'large' | undefined>();
    /**
     * Locale of the dates, the numbers and the weekend. Defaults to the locale of the configuration, then to the browser.
     * @group Props
     */
    readonly locale = input<string | undefined>();
    /**
     * Texts of the component, merged with the `gantt` section of the translation and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<GanttLabels> | undefined>();
    /**
     * Accessible name of the task list, used instead of the Gantt chart label.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the task list.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Name of the exported files, without extension.
     * @defaultValue 'gantt'
     * @group Props
     */
    readonly fileName = input<string>('gantt');

    /******************** Outputs ********************/

    /**
     * Callback to invoke for each task the chart changes, after the new array of tasks is emitted.
     * @param {GanttTaskChangeEvent} event - Custom change event.
     * @group Emits
     */
    readonly taskChange = output<GanttTaskChangeEvent<T>>();
    /**
     * Callback to invoke when a task is clicked, in the list or in the timeline.
     * @param {GanttTaskClickEvent} event - Custom click event.
     * @group Emits
     */
    readonly taskClick = output<GanttTaskClickEvent<T>>();
    /**
     * Callback to invoke when a task is double clicked.
     * @param {GanttTaskClickEvent} event - Custom click event.
     * @group Emits
     */
    readonly taskDblClick = output<GanttTaskClickEvent<T>>();
    /**
     * Callback to invoke when the selected task changes.
     * @param {GanttSelectionChangeEvent} event - Custom selection event.
     * @group Emits
     */
    readonly selectionChange = output<GanttSelectionChangeEvent<T>>();
    /**
     * Callback to invoke before a dependency is added; `event.preventDefault()` refuses it.
     * @param {GanttDependencyCreateEvent} event - Custom event.
     * @group Emits
     */
    readonly dependencyCreate = output<GanttDependencyCreateEvent>();
    /**
     * Callback to invoke before a dependency is removed; `event.preventDefault()` keeps it.
     * @param {GanttDependencyDeleteEvent} event - Custom event.
     * @group Emits
     */
    readonly dependencyDelete = output<GanttDependencyDeleteEvent>();
    /**
     * Callback to invoke when a summary task is expanded or collapsed.
     * @param {GanttExpandedChangeEvent} event - Custom event.
     * @group Emits
     */
    readonly expandedChange = output<GanttExpandedChangeEvent<T>>();

    /******************** Templates ********************/

    /**
     * Content of the task bars, instead of the progress fill.
     * @param {GanttTaskBarTemplateContext} context - bar context.
     * @group Templates
     */
    readonly taskBarTemplate = contentChild<TemplateRef<GanttTaskBarTemplateContext<T>>>('taskBar', { descendants: false });
    /**
     * Content of the tooltip shown while a bar is dragged.
     * @param {GanttTooltipTemplateContext} context - tooltip context.
     * @group Templates
     */
    readonly tooltipTemplate = contentChild<TemplateRef<GanttTooltipTemplateContext<T>>>('tooltip', { descendants: false });
    /**
     * Cells of the task list, for the columns without their own template.
     * @param {GanttCellTemplateContext} context - cell context.
     * @group Templates
     */
    readonly cellTemplate = contentChild<TemplateRef<GanttCellTemplateContext<T>>>('cell', { descendants: false });
    /**
     * Content at the start of the toolbar.
     * @group Templates
     */
    readonly toolbarStartTemplate = contentChild<TemplateRef<void>>('toolbarStart', { descendants: false });
    /**
     * Content at the end of the toolbar, before the export buttons.
     * @group Templates
     */
    readonly toolbarEndTemplate = contentChild<TemplateRef<void>>('toolbarEnd', { descendants: false });

    readonly viewportRef = viewChild<ElementRef<HTMLDivElement>>('viewport');

    readonly timelineRef = viewChild<ElementRef<HTMLDivElement>>('timeline');

    readonly nameEditorRef = viewChild<ElementRef<HTMLInputElement>>('nameEditor');

    readonly contextMenu = viewChild<ContextMenu>('contextMenu');

    /******************** State ********************/

    readonly icons = ICONS;

    readonly headerHeight = HEADER_HEIGHT;

    readonly headerRowHeight = HEADER_ROW_HEIGHT;

    readonly minListWidth = MIN_LIST_WIDTH;

    readonly uid = uuid('pn_id_');

    readonly viewportId = `${this.uid}_grid`;

    readonly helpId = `${this.uid}_help`;

    readonly descriptionId = `${this.uid}_desc`;

    readonly linkIds = { successor: `${this.uid}_lsucc`, type: `${this.uid}_ltype`, lag: `${this.uid}_llag` };

    /** Texts of the component: the labels input, then the `gantt` section of the translation, then English. */
    readonly texts = injectLabels<GanttLabels>('gantt', GANTT_DEFAULT_LABELS, this.labels);

    readonly formatLocale = injectFormatLocale(() => this.locale());

    private readonly messageLocale = injectLocale(() => this.locale());

    readonly selectedId = signal<GanttId | null>(null);

    readonly selectedLinkId = signal<GanttId | null>(null);

    readonly editingIndex = signal<number | null>(null);

    readonly expandedState = signal<ReadonlyMap<GanttId, boolean>>(new Map());

    readonly scrollTop = signal(0);

    readonly scrollLeft = signal(0);

    readonly viewportHeight = signal(0);

    readonly viewportWidth = signal(0);

    readonly bodyWidth = signal(0);

    readonly dragPreview = signal<DragPreview | null>(null);

    readonly linkDrag = signal<LinkDragState | null>(null);

    readonly splitterActive = signal(false);

    readonly announcement = signal('');

    readonly menuItems = signal<MenuItem[]>([]);

    readonly linkDialog = signal<{ from: number; to: GanttId | null; type: GanttDependencyType; lag: number; error: string } | null>(null);

    readonly historyVersion = signal(0);

    private past: HistoryEntry[] = [];

    private future: HistoryEntry[] = [];

    private drag: DragState | null = null;

    private suppressClick = false;

    private lastLinkError = '';

    /** Name of the read-only task that the last change left with a broken dependency, for the announcement. */
    private brokenAfterEdit = '';

    private removeDragListeners: (() => void) | undefined;

    private announceTimer: any;

    private resizeObserver: ResizeObserver | undefined;

    private directionObserver: MutationObserver | undefined;

    private removeSplitterListeners: (() => void) | undefined;

    /** The arrays this chart wrote last: any other value comes from outside and clears the history. */
    private ownTasks: readonly GanttTask[] | null = null;

    private ownDependencies: readonly GanttDependency[] | null = null;

    /** Whether the first scroll to the project or to today is done. */
    private initialScrollDone = false;

    /** Whether the default width of the list was fitted to the chart. */
    private listWidthFitted = false;

    private menuReturnFocus = false;

    private destroyed = false;

    /** Day to keep at the centre of the timeline after the scale changes. */
    private pendingCenterDay: number | null = null;

    private lastViewMode: GanttViewMode | null = null;

    /** The scale on the screen: the pixels per day and the first day, until the next render applies a new scale. */
    private renderedScale: { ppd: number; start: number } | null = null;

    /** Normalized tasks, cached by task object: unchanged tasks are not read again. */
    private readonly normalizedCache = new WeakMap<object, GanttScheduleTask>();

    /** The schedule computed by the last change, reused when the tasks it produced come back through the model. */
    private pendingSchedule: { tasks: GanttTask[]; dependencies: GanttDependency[]; calendar: GanttWorkCalendar; auto: boolean; result: GanttScheduleResult } | null = null;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // keeps the date at the centre of the timeline when the scale changes, whoever changes it
        effect(() => {
            const mode = this.viewMode();
            untracked(() => {
                const previous = this.lastViewMode;
                this.lastViewMode = mode;
                if (previous && previous !== mode && this.pendingCenterDay === null) this.pendingCenterDay = this.centerDay();
            });
        });

        // only the changes made in the chart can be undone: new arrays from outside clear the history
        effect(() => {
            const tasks = this.tasks();
            const dependencies = this.dependencies();
            untracked(() => {
                const outside = (this.ownTasks !== null && tasks !== this.ownTasks) || (this.ownDependencies !== null && dependencies !== this.ownDependencies);
                this.ownTasks = tasks;
                this.ownDependencies = dependencies;
                if (outside && (this.past.length || this.future.length)) {
                    this.past = [];
                    this.future = [];
                    this.historyVersion.update((v) => v + 1);
                }
            });
        });

        afterRenderEffect({
            write: () => {
                const ppd = this.ppd();
                const start = this.timeRange().start;
                const width = this.viewportWidth();
                untracked(() => {
                    const rendered = this.renderedScale;
                    this.renderedScale = { ppd, start };
                    if (!this.initialScrollDone && width > 0) {
                        this.initialScrollDone = true;
                        if (this.pendingCenterDay === null) this.scrollToStart();
                    } else if (rendered && rendered.ppd === ppd && rendered.start !== start && this.pendingCenterDay === null) {
                        // the timeline grew or shrank at its start: the same days stay on the screen
                        this.shiftScrollLeft((rendered.start - start) * ppd);
                    }
                    if (this.pendingCenterDay === null) return;
                    const day = this.pendingCenterDay;
                    this.pendingCenterDay = null;
                    this.scrollToDay(day, 'center');
                });
            }
        });

        afterRenderEffect({
            write: () => {
                const index = this.editingIndex();
                if (index === null) return;
                untracked(() => {
                    const input = this.nameEditorRef()?.nativeElement;
                    if (input && this.document.activeElement !== input) {
                        input.focus();
                        input.select();
                    }
                });
            }
        });
    }

    onAfterViewInit() {
        if (!isPlatformBrowser(this.platformId)) return;
        this.updateDirection();
        if (typeof MutationObserver !== 'undefined') {
            this.directionObserver = new MutationObserver(() => this.updateDirection());
            this.directionObserver.observe(this.document.documentElement, { attributes: true, attributeFilter: ['dir'], subtree: true });
        }
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        this.measure();
        if (typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(() => this.measure());
            this.resizeObserver.observe(viewport);
        }
    }

    onDestroy() {
        this.destroyed = true;
        this.resizeObserver?.disconnect();
        this.directionObserver?.disconnect();
        this.removeDragListeners?.();
        this.removeSplitterListeners?.();
        clearTimeout(this.announceTimer);
    }

    /******************** Derived state ********************/

    readonly editable = computed(() => !this.disabled() && !this.readonly());

    readonly rowHeightPx = computed(() => this.rowHeight() ?? (this.size() === 'small' ? 30 : this.size() === 'large' ? 42 : 36));

    readonly ppd = computed(() => PIXELS_PER_DAY[this.viewMode()] ?? PIXELS_PER_DAY.week);

    readonly viewModeOptions = computed(() => {
        const texts = this.texts();
        return this.viewModes().map((mode) => ({ label: texts[mode], value: mode }));
    });

    readonly linkTypeOptions = computed(() => {
        const names = this.texts().dependencyTypes;
        return LINK_TYPES.map((type) => ({ label: names[type], value: type }));
    });

    /** The working calendar, from the `calendar` input and the weekend of the locale. */
    readonly workCalendar = computed(() => {
        const calendar = this.calendar();
        const locale = this.formatLocale();
        const workingDays = calendar?.workingDays ?? ganttLocaleWorkingDays(locale);
        const holidays = (calendar?.holidays ?? []).map((value) => this.dayOf(value)).filter((day) => Number.isFinite(day));
        return new GanttWorkCalendar({ workingDays, holidays, calendarDays: calendar?.calendarDays });
    });

    readonly scheduleTasks = computed(() => this.toScheduleTasks(this.tasks() ?? EMPTY_TASKS));

    /** The scheduled tasks: dates after the dependencies, summaries rolled up, slack and critical path. */
    readonly schedule = computed<GanttScheduleResult>(() => {
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const dependencies = this.dependencies() ?? EMPTY_DEPENDENCIES;
        const calendar = this.workCalendar();
        const auto = this.autoSchedule();
        const pending = this.pendingSchedule;
        if (pending && pending.tasks === tasks && pending.dependencies === dependencies && pending.calendar === calendar && pending.auto === auto) return pending.result;
        return scheduleGantt(this.scheduleTasks(), dependencies, { calendar, autoSchedule: auto });
    });

    readonly tree = computed<TreeInfo>(() => {
        const schedule = this.schedule();
        const n = schedule.size;
        const parents = schedule.parents;
        const childStart = new Int32Array(n + 1);
        for (let i = 0; i < n; i++) if (parents[i] >= 0) childStart[parents[i] + 1]++;
        for (let i = 0; i < n; i++) childStart[i + 1] += childStart[i];
        const fill = childStart.slice(0, n);
        const childList = new Int32Array(childStart[n]);
        const roots: number[] = [];
        for (let i = 0; i < n; i++) {
            if (parents[i] >= 0) childList[fill[parents[i]]++] = i;
            else roots.push(i);
        }
        const level = new Int32Array(n);
        const posinset = new Int32Array(n);
        const setsize = new Int32Array(n);
        roots.forEach((root, k) => {
            posinset[root] = k + 1;
            setsize[root] = roots.length;
        });
        // levels in a breadth-first order, no recursion
        const queue = [...roots];
        for (const root of roots) level[root] = 1;
        for (let head = 0; head < queue.length; head++) {
            const i = queue[head];
            const size = childStart[i + 1] - childStart[i];
            for (let k = childStart[i]; k < childStart[i + 1]; k++) {
                const child = childList[k];
                level[child] = level[i] + 1;
                posinset[child] = k - childStart[i] + 1;
                setsize[child] = size;
                queue.push(child);
            }
        }
        return { childStart, childList, roots, level, posinset, setsize };
    });

    /** The rows: the tasks in tree order, without the children of collapsed summaries. */
    readonly visible = computed(() => {
        const tree = this.tree();
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const state = this.expandedState();
        const n = tasks.length;
        const rows = new Int32Array(n);
        const rowOf = new Int32Array(n).fill(-1);
        let count = 0;
        const stack: number[] = [];
        for (let k = tree.roots.length - 1; k >= 0; k--) stack.push(tree.roots[k]);
        while (stack.length) {
            const i = stack.pop()!;
            rowOf[i] = count;
            rows[count++] = i;
            if (tree.childStart[i + 1] > tree.childStart[i] && this.isExpandedAt(i, tasks, state)) {
                for (let k = tree.childStart[i + 1] - 1; k >= tree.childStart[i]; k--) stack.push(tree.childList[k]);
            }
        }
        return { rows, rowOf, count };
    });

    readonly rowsHeight = computed(() => this.visible().count * this.rowHeightPx());

    readonly selectedIndex = computed(() => {
        const id = this.selectedId();
        return id === null ? -1 : this.schedule().indexOf(id);
    });

    readonly activeRow = computed(() => {
        const index = this.selectedIndex();
        return index < 0 ? -1 : this.visible().rowOf[index];
    });

    readonly today = computed(() => {
        const value = this.todayDate();
        const day = value === undefined || value === null ? NaN : this.dayOf(value);
        if (Number.isFinite(day)) return day;
        const { year, month, day: d } = this.dateAdapter.toParts(this.dateAdapter.now());
        return ganttDayNumber(year, month, d);
    });

    readonly firstDayOfWeek = computed(() => this.dateAdapter.firstDayOfWeek(this.formatLocale()));

    /** Days of the timeline: the project with some margin, today when it is near, and at least the width of the viewport. */
    readonly timeRange = computed(() => {
        const schedule = this.schedule();
        const mode = this.viewMode();
        const ppd = this.ppd();
        const today = this.today();
        let start = schedule.projectStart;
        let end = schedule.projectEnd;
        if (!Number.isFinite(start) || !Number.isFinite(end)) {
            start = today;
            end = today + 30;
        }
        if (this.showToday() && today >= start - 180 && today <= end + 180) {
            start = Math.min(start, today);
            end = Math.max(end, today);
        }
        const unit = mode === 'day' ? 'week' : mode === 'week' ? 'week' : mode === 'month' ? 'month' : 'quarter';
        const margin = mode === 'day' ? 0 : mode === 'week' ? 7 : mode === 'month' ? 0 : 0;
        start = this.unitStart(start - margin, unit);
        end = this.unitStart(end, unit === 'week' ? 'week' : unit);
        end = this.nextUnit(this.nextUnit(end, unit), unit) - 1;
        const minDays = Math.ceil(Math.max(0, this.viewportWidth() - this.listWidth()) / ppd) + 1;
        if (end - start + 1 < minDays) end = start + minDays - 1;
        return { start, end };
    });

    readonly timelineWidth = computed(() => {
        const range = this.timeRange();
        return (range.end - range.start + 1) * this.ppd();
    });

    readonly maxListWidth = computed(() => Math.max(MIN_LIST_WIDTH, (this.bodyWidth() || 1200) - MIN_TIMELINE_WIDTH));

    /** The rows and the part of the timeline to render. */
    readonly window = computed(() => {
        const rowH = this.rowHeightPx();
        const count = this.visible().count;
        const height = this.viewportHeight() || 600;
        const width = this.viewportWidth() || 1200;
        const top = this.scrollTop();
        const left = this.scrollLeft();
        const firstRow = Math.max(0, Math.floor(top / rowH) - OVERSCAN_ROWS);
        const lastRow = Math.min(count - 1, Math.ceil((top + height - HEADER_HEIGHT) / rowH) + OVERSCAN_ROWS);
        const visibleWidth = Math.max(0, width - this.listWidth());
        return { firstRow, lastRow, x0: left - OVERSCAN_PIXELS, x1: left + visibleWidth + OVERSCAN_PIXELS, left, visibleWidth };
    });

    readonly columnsView = computed(() => {
        const texts = this.texts();
        const headers: Record<string, string> = { name: texts.task, start: texts.start, end: texts.end, duration: texts.duration, progress: texts.progress, predecessors: texts.predecessors };
        return (this.columns()?.length ? this.columns() : DEFAULT_COLUMNS).map((column, i) => ({
            key: `${column.field}_${i}`,
            column,
            field: column.field,
            header: column.header ?? headers[column.field] ?? column.field,
            width: column.width ?? (column.field === 'name' ? null : 96),
            end: column.field === 'duration' || column.field === 'progress',
            muted: column.field !== 'name'
        }));
    });

    /** Names of the predecessors and successors of every task, by position. */
    readonly neighbours = computed(() => {
        const schedule = this.schedule();
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const predecessors: GanttDependency[][] = [];
        const successors: GanttDependency[][] = [];
        for (const dependency of this.dependencies() ?? EMPTY_DEPENDENCIES) {
            const from = schedule.indexOf(dependency.from);
            const to = schedule.indexOf(dependency.to);
            if (from < 0 || to < 0 || !tasks[from] || !tasks[to]) continue;
            (predecessors[to] ??= []).push(dependency);
            (successors[from] ??= []).push(dependency);
        }
        return { predecessors, successors };
    });

    readonly rows = computed<RowView[]>(() => {
        const { firstRow, lastRow, x0, x1 } = this.window();
        const visible = this.visible();
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const schedule = this.schedule();
        const tree = this.tree();
        const state = this.expandedState();
        const rowH = this.rowHeightPx();
        const selected = this.selectedIndex();
        const editing = this.editingIndex();
        const preview = this.dragPreview();
        const critical = this.showCriticalPath();
        const unstyled = this.$unstyled();
        const columns = this.columnsView();
        const cellTemplate = this.cellTemplate() ?? null;
        const editable = this.editable();
        const rows: RowView[] = [];
        const slots = Math.max(lastRow - firstRow + 1, Math.ceil((this.viewportHeight() || 600) / rowH) + 2 * OVERSCAN_ROWS + 4);
        for (let r = firstRow; r <= lastRow; r++) {
            const index = visible.rows[r];
            const task = tasks[index];
            if (!task) continue;
            const scheduled = schedule.at(index);
            const summary = scheduled.summary;
            const milestone = scheduled.milestone;
            const level = tree.level[index] || 1;
            const isSelected = index === selected;
            const dragging = preview?.index === index;
            const start = dragging ? preview!.start : scheduled.start;
            const end = dragging ? preview!.end : scheduled.end;
            const progress = dragging ? preview!.progress : scheduled.progress;
            const isCritical = critical && scheduled.critical;
            const readonly = !editable || !!task.readonly || summary;
            const expanded = summary ? this.isExpandedAt(index, tasks, state) : null;
            const cells: CellView[] = columns.map((column) => {
                const { text, value } = this.cellValue(task, column.field, scheduled, index);
                return {
                    field: column.key,
                    text,
                    width: column.width,
                    end: column.end,
                    muted: column.muted,
                    className: unstyled ? undefined : `p-gantt-cell${column.muted ? ' p-gantt-cell-muted' : ''}${column.end ? ' p-gantt-cell-end' : ''}`,
                    template: column.column.template ?? cellTemplate,
                    context: { $implicit: task, column: column.column, value, text, level }
                };
            });
            const bar = this.barView(index, task, scheduled.summary, milestone, start, end, progress, isCritical, readonly, isSelected, dragging, x0, x1, unstyled);
            const custom = task.cssClass ? ` ${task.cssClass}` : '';
            rows.push({
                slot: r % slots,
                index,
                row: r,
                id: this.rowDomId(index),
                task,
                top: r * rowH,
                level,
                posinset: tree.posinset[index] || 1,
                setsize: tree.setsize[index] || 1,
                summary,
                milestone,
                expanded,
                selected: isSelected,
                active: isSelected,
                editing: editing === index,
                indent: (level - 1) * 20,
                className: unstyled ? task.cssClass : `p-gantt-row${summary ? ' p-gantt-row-summary' : ''}${isSelected ? ' p-gantt-row-selected p-gantt-row-active' : ''}${custom}`,
                timelineClass: unstyled ? task.cssClass : `p-gantt-timeline-row${isSelected ? ' p-gantt-timeline-row-selected' : ''}${custom}`,
                cells,
                bar,
                label: summary ? '' : task.name,
                dragging
            });
        }
        return rows;
    });

    /** Classes of the parts repeated in every row, resolved once per change rather than once per row. */
    readonly cls = computed(() => ({
        toggler: this.cx('toggler', { collapsed: false }),
        togglerCollapsed: this.cx('toggler', { collapsed: true }),
        togglerIcon: this.cx('togglerIcon'),
        milestoneIcon: this.cx('milestoneIcon'),
        togglerSpacer: this.cx('togglerSpacer'),
        cellText: this.cx('cellText'),
        nameEditor: this.cx('nameEditor'),
        nonWorking: this.cx('nonWorking'),
        progress: this.cx('progress'),
        linkHandle: this.cx('linkHandle'),
        resizeHandle: this.cx('resizeHandle'),
        progressHandle: this.cx('progressHandle'),
        label: this.cx('label'),
        milestoneShape: this.cx('milestoneShape'),
        tooltip: this.cx('tooltip'),
        weekNumber: this.cx('weekNumber'),
        linkHit: this.cx('linkHit'),
        linkPath: this.cx('linkPath'),
        linkHead: this.cx('linkHead')
    }));

    readonly pts = computed(() => ({
        toggler: this.ptm('toggler'),
        nameEditor: this.ptm('nameEditor'),
        nonWorking: this.ptm('nonWorking'),
        tooltip: this.ptm('tooltip'),
        headerCell: this.ptm('headerCell')
    }));

    readonly rowPt = computed(() => this.ptm('row'));

    readonly cellPt = computed(() => this.ptm('cell'));

    readonly timelineRowPt = computed(() => this.ptm('timelineRow'));

    readonly barPt = computed(() => this.ptm('bar'));

    readonly progressPt = computed(() => this.ptm('progress'));

    readonly progressHandlePt = computed(() => this.ptm('progressHandle'));

    readonly resizeHandlePt = computed(() => this.ptm('resizeHandle'));

    readonly linkHandlePt = computed(() => this.ptm('linkHandle'));

    readonly labelPt = computed(() => this.ptm('label'));

    readonly summaryPt = computed(() => this.ptm('summary'));

    readonly milestonePt = computed(() => this.ptm('milestone'));

    readonly linkPt = computed(() => this.ptm('link'));

    /** The box of the arrows: the rendered rows and the rendered part of the timeline. */
    readonly linkBox = computed(() => {
        const { firstRow, lastRow, x0, x1 } = this.window();
        const rowH = this.rowHeightPx();
        const x = Math.max(0, x0);
        return { x, y: firstRow * rowH, width: Math.max(1, Math.min(this.timelineWidth(), x1) - x), height: Math.max(1, (lastRow - firstRow + 1) * rowH) };
    });

    /** The dependency arrows that touch or cross the rendered rows, as elbow paths. */
    readonly links = computed<LinkView[]>(() => {
        const { firstRow, lastRow } = this.window();
        const visible = this.visible();
        const schedule = this.schedule();
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const rowH = this.rowHeightPx();
        const critical = this.showCriticalPath();
        const selectedLink = this.selectedLinkId();
        const preview = this.dragPreview();
        const unstyled = this.$unstyled();
        const result: LinkView[] = [];
        const seen = new Set<string>();
        for (const dependency of this.dependencies() ?? EMPTY_DEPENDENCIES) {
            const from = schedule.indexOf(dependency.from);
            const to = schedule.indexOf(dependency.to);
            if (from < 0 || to < 0 || from === to || !tasks[from] || !tasks[to]) continue;
            const rf = visible.rowOf[from];
            const rt = visible.rowOf[to];
            if (rf < 0 || rt < 0) continue;
            const inside = (rf >= firstRow && rf <= lastRow) || (rt >= firstRow && rt <= lastRow) || (Math.min(rf, rt) < firstRow && Math.max(rf, rt) > lastRow);
            if (!inside) continue;
            const type = dependency.type ?? 'FS';
            const a = this.endpoints(from, schedule, preview);
            const b = this.endpoints(to, schedule, preview);
            const fromEnd = type === 'FS' || type === 'FF';
            const toStart = type === 'FS' || type === 'SS';
            const x1 = fromEnd ? a.end : a.start;
            const x2 = toStart ? b.start : b.end;
            const y1 = rf * rowH + rowH / 2;
            const y2 = rt * rowH + rowH / 2;
            const turn = y2 >= y1 ? -rowH / 2 : rowH / 2;
            let d: string;
            if (toStart) {
                if (fromEnd) d = x2 - x1 >= 14 ? `M${x1} ${y1}H${x1 + 6}V${y2}H${x2 - 1}` : `M${x1} ${y1}H${x1 + 6}V${y2 + turn}H${x2 - 10}V${y2}H${x2 - 1}`;
                else d = `M${x1} ${y1}H${Math.min(x1, x2) - 8}V${y2}H${x2 - 1}`;
            } else if (fromEnd) {
                d = `M${x1} ${y1}H${Math.max(x1, x2) + 8}V${y2}H${x2 + 1}`;
            } else {
                d = x1 - x2 >= 14 ? `M${x1} ${y1}H${x1 - 6}V${y2}H${x2 + 1}` : `M${x1} ${y1}H${x1 - 6}V${y2 + turn}H${x2 + 10}V${y2}H${x2 + 1}`;
            }
            const head = toStart ? `M${x2} ${y2}l-6 -4v8z` : `M${x2} ${y2}l6 -4v8z`;
            const isCritical = critical && schedule.at(from).critical && schedule.at(to).critical;
            const selected = selectedLink !== null && dependency.id === selectedLink;
            const broken = this.isBroken(dependency, schedule);
            let key = String(dependency.id);
            if (seen.has(key)) key = `${key}_${result.length}`;
            seen.add(key);
            result.push({
                id: dependency.id,
                key,
                d,
                head,
                broken,
                className: unstyled ? undefined : `p-gantt-link-group${isCritical ? ' p-gantt-link-critical' : ''}${broken ? ' p-gantt-link-broken' : ''}${selected ? ' p-gantt-link-selected' : ''}`
            });
        }
        return result;
    });

    /** Cells of the two rows of the timeline header, for the visible part only. */
    readonly scale = computed(() => {
        const { left, visibleWidth } = this.window();
        const range = this.timeRange();
        const ppd = this.ppd();
        const mode = this.viewMode();
        const locale = this.formatLocale();
        const texts = this.texts();
        const today = this.today();
        const firstVisible = range.start + Math.floor(Math.max(0, left - OVERSCAN_PIXELS) / ppd);
        const lastVisible = Math.min(range.end, range.start + Math.ceil((left + visibleWidth + OVERSCAN_PIXELS) / ppd));
        const xOf = (day: number) => (day - range.start) * ppd;
        const topUnit = mode === 'day' || mode === 'week' ? 'month' : 'year';
        const bottomUnit = mode;
        const topFormat = topUnit === 'month' ? dateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC', calendar: 'gregory' }) : dateTimeFormat(locale, { year: 'numeric', timeZone: 'UTC', calendar: 'gregory' });
        const top: ScaleCell[] = [];
        for (let day = this.unitStart(firstVisible, topUnit); day <= lastVisible; day = this.nextUnit(day, topUnit)) {
            const next = this.nextUnit(day, topUnit);
            // the label sticks to the start of the visible part
            const startX = Math.max(0, xOf(day), Math.min(left, xOf(next) - 120));
            const width = Math.max(0, xOf(next) - startX);
            // a sliver of a month or a year at the edge gets no label rather than a clipped one
            top.push({ key: day, x: startX, width, label: width >= 72 ? topFormat.format(day * 86_400_000) : '', secondary: '', center: false, today: false });
        }
        const bottom: ScaleCell[] = [];
        const dayFormat = dateTimeFormat(locale, { day: 'numeric', timeZone: 'UTC', calendar: 'gregory' });
        const weekFormat = dateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC', calendar: 'gregory' });
        const monthFormat = dateTimeFormat(locale, { month: ppd >= 6 ? 'short' : 'narrow', timeZone: 'UTC', calendar: 'gregory' });
        for (let day = this.unitStart(firstVisible, bottomUnit); day <= lastVisible; day = this.nextUnit(day, bottomUnit)) {
            const next = this.nextUnit(day, bottomUnit);
            let label: string;
            let secondary = '';
            if (bottomUnit === 'day') label = dayFormat.format(day * 86_400_000);
            else if (bottomUnit === 'week') {
                label = weekFormat.format(day * 86_400_000);
                secondary = formatMessage(texts.weekNumber, { week: this.weekNumber(day) }, this.messageLocale());
            } else if (bottomUnit === 'month') label = monthFormat.format(day * 86_400_000);
            else label = formatMessage(texts.quarterLabel, { quarter: Math.floor((ganttDayParts(day).month - 1) / 3) + 1 }, this.messageLocale());
            bottom.push({ key: day, x: xOf(day), width: xOf(next) - xOf(day), label, secondary, center: bottomUnit === 'day', today: today >= day && today < next && bottomUnit === 'day' });
        }
        return { top, bottom };
    });

    /** Shading of the days that are not worked, in the visible part, at the day and week scales. */
    readonly nonWorking = computed(() => {
        const calendar = this.workCalendar();
        const ppd = this.ppd();
        if (calendar.calendarDays || ppd < 12) return [];
        const { x0, x1 } = this.window();
        const range = this.timeRange();
        const first = range.start + Math.max(0, Math.floor(x0 / ppd));
        const last = Math.min(range.end, range.start + Math.ceil(x1 / ppd));
        const result: { key: number; x: number; width: number }[] = [];
        let runStart = -1;
        for (let day = first; day <= last + 1; day++) {
            const off = day <= last && !calendar.isWorkingDay(day);
            if (off && runStart < 0) runStart = day;
            else if (!off && runStart >= 0) {
                result.push({ key: runStart, x: (runStart - range.start) * ppd, width: (day - runStart) * ppd });
                runStart = -1;
            }
        }
        return result;
    });

    readonly todayX = computed(() => {
        if (!this.showToday()) return null;
        const range = this.timeRange();
        const today = this.today();
        if (today < range.start || today > range.end) return null;
        return (today - range.start) * this.ppd() + this.ppd() / 2;
    });

    /** The active row for `aria-activedescendant`, only while it is rendered. */
    readonly activeDescendant = computed(() => {
        const index = this.selectedIndex();
        if (index < 0) return null;
        return this.rows().some((row) => row.index === index) ? this.rowDomId(index) : null;
    });

    /** What screen readers hear after the cells of the active row: dates, duration, progress, links and slack. */
    readonly activeDescription = computed(() => {
        const index = this.selectedIndex();
        const task = (this.tasks() ?? EMPTY_TASKS)[index];
        if (index < 0 || !task) return '';
        const scheduled = this.schedule().at(index);
        const texts = this.texts();
        const locale = this.messageLocale();
        const parts: string[] = [];
        if (scheduled.milestone) parts.push(texts.milestone);
        else if (scheduled.summary) parts.push(texts.summary);
        parts.push(this.datesText(scheduled.start, scheduled.end, scheduled.milestone));
        if (!scheduled.milestone) parts.push(this.durationText(scheduled.duration));
        parts.push(formatMessage(texts.percentDone, { percent: this.percentText(scheduled.progress) }, locale));
        const { predecessors, successors } = this.neighbours();
        const names = (list: GanttDependency[] | undefined, side: 'from' | 'to') => (list ?? []).map((dependency) => this.taskName(dependency[side]));
        const before = names(predecessors[index], 'from');
        const after = names(successors[index], 'to');
        if (before.length) parts.push(formatMessage(texts.predecessorList, { list: this.listText(before) }, locale));
        if (after.length) parts.push(formatMessage(texts.successorList, { list: this.listText(after) }, locale));
        if ((predecessors[index] ?? []).some((dependency) => this.isBroken(dependency, this.schedule()))) parts.push(texts.dependencyNotMet);
        if (!scheduled.summary && this.showCriticalPath()) parts.push(scheduled.critical ? texts.onCriticalPath : formatMessage(texts.slack, { count: Math.max(0, scheduled.slack) }, locale));
        return parts.join(', ');
    });

    /** Content of the status bar: the selected task. */
    readonly status = computed(() => {
        const index = this.selectedIndex();
        const task = (this.tasks() ?? EMPTY_TASKS)[index];
        if (index < 0 || !task) return null;
        const scheduled = this.schedule().at(index);
        const texts = this.texts();
        const locale = this.messageLocale();
        return {
            name: task.name,
            dates: this.datesText(scheduled.start, scheduled.end, scheduled.milestone),
            duration: scheduled.milestone ? '' : this.durationText(scheduled.duration, true),
            progress: formatMessage(texts.percentDone, { percent: this.percentText(scheduled.progress) }, locale),
            slack: scheduled.summary ? '' : scheduled.critical ? texts.onCriticalPath : formatMessage(texts.slack, { count: Math.max(0, scheduled.slack) }, locale),
            critical: !scheduled.summary && scheduled.critical
        };
    });

    readonly tooltipContext = computed<GanttTooltipTemplateContext | null>(() => {
        const preview = this.dragPreview();
        if (!preview) return null;
        const task = (this.tasks() ?? EMPTY_TASKS)[preview.index];
        if (!task) return null;
        const milestone = this.schedule().at(preview.index).milestone;
        const text =
            preview.kind === 'progress'
                ? formatMessage(this.texts().percentDone, { percent: this.percentText(preview.progress) }, this.messageLocale())
                : preview.kind === 'resize'
                  ? `${this.datesText(preview.start, preview.end, false)} · ${this.durationText(preview.duration)}`
                  : this.datesText(preview.start, preview.end, milestone);
        return { $implicit: task, mode: preview.kind, start: this.dateFromDay(preview.start), end: this.dateFromDay(preview.end), duration: preview.duration, progress: preview.progress, text };
    });

    readonly linkCandidates = computed(() => {
        const dialog = this.linkDialog();
        if (!dialog) return [];
        const tasks = this.tasks() ?? EMPTY_TASKS;
        return tasks.filter((_, i) => i !== dialog.from).map((task) => ({ id: task.id, name: task.name }));
    });

    readonly linkDialogTitle = computed(() => {
        const dialog = this.linkDialog();
        const task = dialog ? (this.tasks() ?? EMPTY_TASKS)[dialog.from] : undefined;
        return task ? formatMessage(this.texts().linkDialogTitle, { name: task.name }, this.messageLocale()) : '';
    });

    readonly canUndo = computed(() => (this.historyVersion(), this.editable() && this.past.length > 0));

    readonly canRedo = computed(() => (this.historyVersion(), this.editable() && this.future.length > 0));

    readonly dataP = computed(() =>
        this.cn({
            disabled: this.disabled(),
            readonly: this.readonly(),
            [this.size() as string]: !!this.size(),
            [this.viewMode()]: true
        })
    );

    /******************** Public methods ********************/

    /**
     * Scrolls the timeline so that a date is in the middle.
     * @param date - A date the `DateAdapter` reads.
     * @group Method
     */
    scrollToDate(date: Date | string | number | object): void {
        const day = this.dayOf(date);
        if (Number.isFinite(day)) this.scrollToDay(day, 'center');
    }

    /**
     * Expands the ancestors of a task, then scrolls its row and its bar into view.
     * @param id - Identifier of the task.
     * @group Method
     */
    scrollToTask(id: GanttId): void {
        const index = this.schedule().indexOf(id);
        if (index < 0) return;
        this.revealTask(index);
        const row = this.visible().rowOf[index];
        this.scrollRowIntoView(row);
        const scheduled = this.schedule().at(index);
        this.scrollToDay(scheduled.start, 'start');
    }

    /**
     * Expands every summary task.
     * @group Method
     */
    expandAll(): void {
        const next = new Map<GanttId, boolean>();
        const schedule = this.schedule();
        const tasks = this.tasks() ?? EMPTY_TASKS;
        for (let i = 0; i < schedule.size; i++) if (schedule.summaries[i]) next.set(tasks[i].id, true);
        this.setExpandedState(next);
        this.announce(this.texts().allExpanded);
    }

    /**
     * Collapses every summary task.
     * @group Method
     */
    collapseAll(): void {
        const next = new Map<GanttId, boolean>();
        const schedule = this.schedule();
        const tasks = this.tasks() ?? EMPTY_TASKS;
        for (let i = 0; i < schedule.size; i++) if (schedule.summaries[i]) next.set(tasks[i].id, false);
        this.setExpandedState(next);
        // the selection moves to its visible ancestor
        const index = this.selectedIndex();
        if (index >= 0 && this.visible().rowOf[index] < 0) {
            let root = index;
            while (schedule.parents[root] >= 0) root = schedule.parents[root];
            this.setSelected(root);
        }
        this.announce(this.texts().allCollapsed);
    }

    /**
     * Selects a task, expanding its ancestors and scrolling it into view.
     * @param id - Identifier of the task, or null to clear the selection.
     * @group Method
     */
    select(id: GanttId | null): void {
        if (id === null) {
            this.setSelected(-1);
            return;
        }
        const index = this.schedule().indexOf(id);
        if (index < 0) return;
        this.revealTask(index);
        this.setSelected(index);
        this.scrollRowIntoView(this.visible().rowOf[index]);
    }

    /**
     * Undoes the last change of the tasks or the dependencies made in the chart.
     * @group Method
     */
    undo(): void {
        if (!this.editable()) return;
        const entry = this.past.pop();
        if (!entry) return;
        this.future.push(entry);
        this.restore(entry.before, 'undo');
        this.historyVersion.update((v) => v + 1);
        this.announce(this.texts().undone);
    }

    /**
     * Redoes the last undone change.
     * @group Method
     */
    redo(): void {
        if (!this.editable()) return;
        const entry = this.future.pop();
        if (!entry) return;
        this.past.push(entry);
        this.restore(entry.after, 'redo');
        this.historyVersion.update((v) => v + 1);
        this.announce(this.texts().redone);
    }

    /**
     * Draws the whole chart, task list and timeline, in a PNG image and downloads it.
     * @param fileName - Name of the file, without extension; the `fileName` input by default.
     * @group Method
     */
    async exportPng(fileName?: string): Promise<void> {
        if (!isPlatformBrowser(this.platformId)) return;
        const canvas = this.drawCanvas();
        if (!canvas) return;
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (!blob) return;
        const name = `${fileName ?? this.fileName()}.png`;
        this.download(blob, name);
        this.announce(formatMessage(this.texts().exported, { name }, this.messageLocale()));
    }

    /**
     * Downloads the tasks as an Excel workbook: names indented by level, dates, durations, progress and predecessors.
     * @param fileName - Name of the file, without extension; the `fileName` input by default.
     * @group Method
     */
    async exportXlsx(fileName?: string): Promise<void> {
        const name = fileName ?? this.fileName();
        await downloadXlsx({ sheets: [this.toXlsxSheet()] }, name);
        this.announce(formatMessage(this.texts().exported, { name: `${name}.xlsx` }, this.messageLocale()));
    }

    /**
     * Draws the chart in a canvas, as `exportPng` does.
     * @returns The canvas, or null outside the browser.
     * @group Method
     */
    drawCanvas(): HTMLCanvasElement | null {
        if (!isPlatformBrowser(this.platformId)) return null;
        return this.paint();
    }

    /**
     * The sheet of `exportXlsx`, for a workbook of your own with `createXlsx` from `@exhaustive-ui/core/xlsx`.
     * @group Method
     */
    toXlsxSheet() {
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const schedule = this.schedule();
        const tree = this.tree();
        const texts = this.texts();
        const { predecessors } = this.neighbours();
        const order: number[] = [];
        const stack: number[] = [];
        for (let k = tree.roots.length - 1; k >= 0; k--) stack.push(tree.roots[k]);
        while (stack.length) {
            const i = stack.pop()!;
            order.push(i);
            for (let k = tree.childStart[i + 1] - 1; k >= tree.childStart[i]; k--) stack.push(tree.childList[k]);
        }
        const rows = order.map((i) => {
            const task = tasks[i];
            const scheduled = schedule.at(i);
            const bold = scheduled.summary;
            const cell = (value: XlsxCell['value'], extra: Partial<XlsxCell> = {}): XlsxCell => ({ value, bold, ...extra });
            const links = (predecessors[i] ?? []).map((dependency) => {
                const lag = dependency.lag ? `${dependency.lag > 0 ? '+' : ''}${dependency.lag}` : '';
                return `${this.taskName(dependency.from)} (${dependency.type ?? 'FS'}${lag})`;
            });
            return [
                cell(task.id as string | number),
                cell(`${'    '.repeat(Math.max(0, (tree.level[i] || 1) - 1))}${task.name}`),
                cell(isoDay(scheduled.start), { type: 'date' }),
                cell(isoDay(scheduled.end), { type: 'date' }),
                cell(scheduled.duration),
                cell(Math.round(scheduled.progress) / 100, { type: 'percent', numFmt: '0%' }),
                cell(links.join('; ')),
                cell(scheduled.milestone ? texts.milestone : scheduled.summary ? texts.summary : '')
            ];
        });
        return {
            name: this.ariaLabel() || texts.gantt,
            columns: [
                { header: 'ID', width: 8 },
                { header: texts.task, width: 36 },
                { header: texts.start, type: 'date' as const, width: 12 },
                { header: texts.end, type: 'date' as const, width: 12 },
                { header: texts.duration, width: 10 },
                { header: texts.progress, type: 'percent' as const, width: 10 },
                { header: texts.predecessors, width: 36 },
                { header: '', width: 12 }
            ],
            rows,
            rightToLeft: this.rtl()
        };
    }

    /******************** Events ********************/

    onScroll(): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        this.scrollTop.set(viewport.scrollTop);
        this.scrollLeft.set(Math.abs(viewport.scrollLeft));
    }

    onRowPointerDown(event: PointerEvent, row: RowView): void {
        if (this.disabled() || event.button !== 0) return;
        if (this.editingIndex() !== null && this.editingIndex() !== row.index) this.commitEdit();
        this.setSelected(row.index);
        this.focusViewport();
    }

    onRowClick(event: MouseEvent, row: RowView): void {
        if (this.disabled()) return;
        this.taskClick.emit({ originalEvent: event, task: row.task as GanttTask<T> });
    }

    onRowDoubleClick(event: MouseEvent, row: RowView): void {
        if (this.disabled()) return;
        this.taskDblClick.emit({ originalEvent: event, task: row.task as GanttTask<T> });
    }

    onTogglerClick(event: MouseEvent, row: RowView): void {
        event.stopPropagation();
        if (this.disabled()) return;
        this.toggle(row.index);
        this.focusViewport();
    }

    onTimelineClick(event: MouseEvent): void {
        if (this.disabled()) return;
        if (this.suppressClick) {
            this.suppressClick = false;
            return;
        }
        const index = this.taskIndexAt(event.target);
        if (index >= 0) this.taskClick.emit({ originalEvent: event, task: (this.tasks() ?? EMPTY_TASKS)[index] as GanttTask<T> });
    }

    onTimelineDoubleClick(event: MouseEvent): void {
        if (this.disabled()) return;
        const index = this.taskIndexAt(event.target);
        if (index >= 0) this.taskDblClick.emit({ originalEvent: event, task: (this.tasks() ?? EMPTY_TASKS)[index] as GanttTask<T> });
    }

    onTimelinePointerDown(event: PointerEvent): void {
        if (this.disabled() || event.button !== 0) return;
        const target = event.target as Element;
        const linkElement = target.closest?.('[data-p-link]');
        if (linkElement) {
            const key = linkElement.getAttribute('data-p-link');
            const link = this.links().find((item) => item.key === key);
            this.selectedLinkId.set(link ? link.id : null);
            this.focusViewport();
            event.preventDefault();
            return;
        }
        this.selectedLinkId.set(null);
        const rowElement = target.closest?.('[data-p-row]');
        const taskElement = target.closest?.('[data-p-task]');
        const index = taskElement ? Number(taskElement.getAttribute('data-p-task')) : rowElement ? Number(rowElement.getAttribute('data-p-row')) : -1;
        if (index < 0 || Number.isNaN(index)) return;
        this.setSelected(index);
        this.focusViewport();
        if (!taskElement) return;
        event.preventDefault();
        const handle = target.closest?.('[data-p-handle]')?.getAttribute('data-p-handle');
        const task = (this.tasks() ?? EMPTY_TASKS)[index];
        const scheduled = this.schedule().at(index);
        if (!this.editable() || !task || task.readonly || scheduled.summary) return;
        if (handle === 'link-start' || handle === 'link-end') this.startLinkDrag(event, index, handle === 'link-start' ? 'start' : 'end');
        else if (handle === 'resize' && !scheduled.milestone) this.startDrag(event, index, 'resize', taskElement as HTMLElement);
        else if (handle === 'progress' && !scheduled.milestone) this.startDrag(event, index, 'progress', taskElement as HTMLElement);
        else this.startDrag(event, index, 'move', taskElement as HTMLElement);
    }

    onContextMenu(event: MouseEvent): void {
        if (this.disabled()) return;
        const target = event.target as Element;
        if (target.closest?.('input')) return;
        const element = target.closest?.('[data-p-index]') ?? target.closest?.('[data-p-task]') ?? target.closest?.('[data-p-row]');
        const attribute = element?.getAttribute('data-p-index') ?? element?.getAttribute('data-p-task') ?? element?.getAttribute('data-p-row');
        const index = attribute === null || attribute === undefined ? this.selectedIndex() : Number(attribute);
        if (index < 0 || Number.isNaN(index)) return;
        event.preventDefault();
        this.setSelected(index);
        this.focusViewport();
        this.showMenu(index, event);
    }

    onContextMenuHide(): void {
        if (!this.menuReturnFocus || !isPlatformBrowser(this.platformId)) return;
        this.menuReturnFocus = false;
        setTimeout(() => {
            const active = this.document.activeElement;
            const lost = !active || active === this.document.body || !active.isConnected || !!active.closest('.p-contextmenu');
            if (!this.destroyed && lost && this.linkDialog() === null && this.editingIndex() === null) this.focusViewport();
        });
    }

    onKeydown(event: KeyboardEvent): void {
        if (this.disabled() || event.target !== this.viewportRef()?.nativeElement) return;
        const key = logicalArrowKey(event.key, this.el.nativeElement);
        const mod = event.ctrlKey || event.metaKey;
        const visible = this.visible();
        const count = visible.count;
        const handled = () => {
            event.preventDefault();
            event.stopPropagation();
        };
        if (mod && !event.altKey && (event.key === 'z' || event.key === 'Z')) {
            handled();
            if (event.shiftKey) this.redo();
            else this.undo();
            return;
        }
        if (mod && !event.altKey && (event.key === 'y' || event.key === 'Y')) {
            handled();
            this.redo();
            return;
        }
        if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
            handled();
            const index = this.selectedIndex();
            if (index >= 0) this.openMenuFromKeyboard(index);
            return;
        }
        if ((event.key === 'Delete' || event.key === 'Backspace') && this.selectedLinkId() !== null) {
            handled();
            const dependency = (this.dependencies() ?? EMPTY_DEPENDENCIES).find((item) => item.id === this.selectedLinkId());
            if (dependency) this.deleteDependency(dependency);
            return;
        }
        if (event.key === 'Escape' && this.selectedLinkId() !== null) {
            handled();
            this.selectedLinkId.set(null);
            return;
        }
        if (!count) return;
        const index = this.selectedIndex();
        const row = index >= 0 ? visible.rowOf[index] : -1;
        const page = Math.max(1, Math.floor(((this.viewportHeight() || 400) - HEADER_HEIGHT) / this.rowHeightPx()) - 1);
        const moveTo = (target: number) => {
            handled();
            const clamped = Math.max(0, Math.min(count - 1, target));
            this.setSelected(visible.rows[clamped]);
            this.scrollRowIntoView(clamped);
        };
        if (event.altKey && (key === 'ArrowLeft' || key === 'ArrowRight')) {
            handled();
            if (index >= 0) {
                const delta = key === 'ArrowRight' ? 1 : -1;
                if (event.shiftKey) this.resizeByKeyboard(index, delta);
                else this.moveByKeyboard(index, delta);
            }
            return;
        }
        if (event.altKey && (event.key === 'PageUp' || event.key === 'PageDown')) {
            handled();
            if (index >= 0) this.progressByKeyboard(index, event.key === 'PageUp' ? 10 : -10);
            return;
        }
        if (event.altKey || (mod && event.key !== 'Home' && event.key !== 'End')) return;
        switch (key) {
            case 'ArrowDown':
                moveTo(row < 0 ? 0 : row + 1);
                return;
            case 'ArrowUp':
                moveTo(row < 0 ? 0 : row - 1);
                return;
            case 'Home':
                moveTo(0);
                return;
            case 'End':
                moveTo(count - 1);
                return;
            case 'PageDown':
                moveTo(row < 0 ? 0 : row + page);
                return;
            case 'PageUp':
                moveTo(row < 0 ? 0 : row - page);
                return;
            case 'ArrowRight': {
                if (index < 0) return moveTo(0);
                handled();
                const tree = this.tree();
                if (tree.childStart[index + 1] > tree.childStart[index]) {
                    if (!this.isExpanded(index)) this.toggle(index);
                    else moveTo(row + 1);
                }
                return;
            }
            case 'ArrowLeft': {
                if (index < 0) return moveTo(0);
                handled();
                const tree = this.tree();
                if (tree.childStart[index + 1] > tree.childStart[index] && this.isExpanded(index)) this.toggle(index);
                else {
                    const parent = this.schedule().parents[index];
                    if (parent >= 0) moveTo(visible.rowOf[parent]);
                }
                return;
            }
            case 'Enter':
            case 'F2':
                if (index >= 0) {
                    handled();
                    this.startEdit(index);
                }
                return;
            case ' ':
                if (index < 0) moveTo(0);
                else handled();
                return;
        }
    }

    onEditorKeydown(event: KeyboardEvent): void {
        event.stopPropagation();
        if (event.key === 'Enter') {
            event.preventDefault();
            this.commitEdit();
            this.focusViewport();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            this.editingIndex.set(null);
            this.focusViewport();
        }
    }

    onSplitterPointerDown(event: PointerEvent): void {
        if (this.disabled() || event.button !== 0 || !isPlatformBrowser(this.platformId)) return;
        event.preventDefault();
        const startX = event.clientX;
        const startWidth = this.listWidth();
        this.updateDirection();
        const rtl = this.rtl();
        const doc = this.document;
        this.removeSplitterListeners?.();
        this.splitterActive.set(true);
        const move = (e: PointerEvent) => this.setListWidth(startWidth + (e.clientX - startX) * (rtl ? -1 : 1));
        const up = () => {
            this.splitterActive.set(false);
            doc.removeEventListener('pointermove', move);
            doc.removeEventListener('pointerup', up);
            doc.removeEventListener('pointercancel', up);
            this.removeSplitterListeners = undefined;
        };
        this.removeSplitterListeners = up;
        doc.addEventListener('pointermove', move);
        doc.addEventListener('pointerup', up);
        doc.addEventListener('pointercancel', up);
    }

    onSplitterKeydown(event: KeyboardEvent): void {
        if (this.disabled()) return;
        const key = logicalArrowKey(event.key, this.el.nativeElement);
        let width: number | null = null;
        if (key === 'ArrowLeft') width = this.listWidth() - 16;
        else if (key === 'ArrowRight') width = this.listWidth() + 16;
        else if (key === 'Home') width = MIN_LIST_WIDTH;
        else if (key === 'End') width = this.maxListWidth();
        if (width === null) return;
        event.preventDefault();
        this.setListWidth(width);
    }

    /******************** Toolbar ********************/

    goToToday(): void {
        this.scrollToDay(this.today(), 'center');
    }

    setViewMode(mode: GanttViewMode): void {
        if (!mode || mode === this.viewMode()) return;
        this.pendingCenterDay = this.centerDay();
        this.viewMode.set(mode);
        this.announce(formatMessage(this.texts().viewChanged, { scale: this.texts()[mode] }, this.messageLocale()));
    }

    toggleCriticalPath(): void {
        const next = !this.showCriticalPath();
        this.showCriticalPath.set(next);
        this.announce(next ? this.texts().criticalPathShown : this.texts().criticalPathHidden);
    }

    /******************** Editing ********************/

    startEdit(index: number): void {
        const task = (this.tasks() ?? EMPTY_TASKS)[index];
        if (!task) return;
        if (!this.editable() || task.readonly) {
            this.announce(this.texts().taskReadonly);
            return;
        }
        this.setSelected(index);
        this.scrollRowIntoView(this.visible().rowOf[index]);
        this.editingIndex.set(index);
    }

    commitEdit(): void {
        const index = this.editingIndex();
        if (index === null) return;
        const input = this.nameEditorRef()?.nativeElement;
        this.editingIndex.set(null);
        const task = (this.tasks() ?? EMPTY_TASKS)[index];
        const name = input?.value.trim();
        if (!task || !name || name === task.name) return;
        this.applyEdits(new Map([[index, { name }]]), 'edit');
        this.announce(formatMessage(this.texts().taskRenamed, { name }, this.messageLocale()));
    }

    /** Expands or collapses a summary task. */
    toggle(index: number): void {
        const task = (this.tasks() ?? EMPTY_TASKS)[index];
        if (!task) return;
        const expanded = !this.isExpanded(index);
        const next = new Map(this.expandedState());
        next.set(task.id, expanded);
        this.expandedState.set(next);
        // a selected task hidden by the collapse hands the selection to the collapsed task
        if (!expanded) {
            const parents = this.schedule().parents;
            let ancestor = this.selectedIndex();
            while (ancestor >= 0 && ancestor !== index) ancestor = parents[ancestor];
            if (ancestor === index && this.selectedIndex() !== index) this.setSelected(index);
        }
        this.expandedChange.emit({ task: task as GanttTask<T>, expanded });
        this.announce(formatMessage(expanded ? this.texts().expanded : this.texts().collapsed, { name: task.name }, this.messageLocale()));
    }

    /**
     * Adds a dependency as the chart does, as one step of the history: refused when it exists, when it would make a cycle or when a
     * `dependencyCreate` listener prevents it, with the reason announced.
     * @param from - Identifier of the predecessor.
     * @param to - Identifier of the successor.
     * @param type - Type of the dependency, `FS` by default.
     * @param lag - Lag in working days.
     * @returns Whether the dependency was added.
     * @group Method
     */
    createDependency(from: GanttId, to: GanttId, type: GanttDependencyType = 'FS', lag = 0): boolean {
        if (!this.editable()) return false;
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const schedule = this.schedule();
        const dependencies = this.dependencies() ?? EMPTY_DEPENDENCIES;
        if (schedule.indexOf(from) < 0 || schedule.indexOf(to) < 0) return false;
        if (dependencies.some((dependency) => dependency.from === from && dependency.to === to)) {
            this.lastLinkError = this.texts().dependencyExists;
            this.announce(this.texts().dependencyExists);
            return false;
        }
        const dependency: GanttDependency = { id: uuid('pn_dep_'), from, to, type, lag: lag || 0 };
        if (!dependency.lag) delete dependency.lag;
        const cycle = from === to ? [from] : findGanttCycle(tasks, [...dependencies, dependency]);
        if (cycle) {
            this.lastLinkError = formatMessage(this.texts().dependencyCycle, { tasks: this.listText(cycle.map((id) => this.taskName(id))) }, this.messageLocale());
            this.announce(this.lastLinkError);
            return false;
        }
        let prevented = false;
        this.dependencyCreate.emit({
            dependency,
            preventDefault: () => (prevented = true),
            get defaultPrevented() {
                return prevented;
            }
        });
        if (prevented) {
            this.lastLinkError = this.texts().dependencyCancelled;
            this.announce(this.lastLinkError);
            return false;
        }
        const nextDependencies = [...dependencies, dependency];
        const moved = this.applyEdits(new Map(), 'schedule', nextDependencies);
        const names = this.texts().dependencyTypes;
        let message = formatMessage(this.texts().dependencyCreated, { from: this.taskName(from), to: this.taskName(to), type: names[type] }, this.messageLocale());
        if (moved) message += `, ${formatMessage(this.texts().rescheduled, { count: moved }, this.messageLocale())}`;
        message += this.brokenText();
        this.announce(message);
        return true;
    }

    /**
     * Removes a dependency as the chart does, as one step of the history, unless a `dependencyDelete` listener prevents it. Tasks are not
     * pulled back.
     * @param dependency - The dependency, as found in `dependencies`.
     * @returns Whether the dependency was removed.
     * @group Method
     */
    deleteDependency(dependency: GanttDependency): boolean {
        if (!this.editable()) return false;
        let prevented = false;
        this.dependencyDelete.emit({
            dependency,
            preventDefault: () => (prevented = true),
            get defaultPrevented() {
                return prevented;
            }
        });
        if (prevented) return false;
        const dependencies = this.dependencies() ?? EMPTY_DEPENDENCIES;
        const next = dependencies.filter((item) => item !== dependency);
        if (next.length === dependencies.length) return false;
        this.pushHistory({ tasks: this.tasks() ?? EMPTY_TASKS, dependencies }, { tasks: this.tasks() ?? EMPTY_TASKS, dependencies: next });
        this.setDependencies(next);
        if (this.selectedLinkId() === dependency.id) this.selectedLinkId.set(null);
        this.announce(formatMessage(this.texts().dependencyDeleted, { from: this.taskName(dependency.from), to: this.taskName(dependency.to) }, this.messageLocale()));
        return true;
    }

    openLinkDialog(index: number): void {
        if (!this.editable()) return;
        this.linkDialog.set({ from: index, to: null, type: 'FS', lag: 0, error: '' });
    }

    patchLinkDialog(patch: Partial<{ to: GanttId | null; type: GanttDependencyType; lag: number }>): void {
        const dialog = this.linkDialog();
        if (dialog) this.linkDialog.set({ ...dialog, ...patch, error: '' });
    }

    confirmLinkDialog(): void {
        const dialog = this.linkDialog();
        if (!dialog || dialog.to === null) return;
        const task = (this.tasks() ?? EMPTY_TASKS)[dialog.from];
        if (!task) return;
        this.lastLinkError = '';
        if (this.createDependency(task.id, dialog.to, dialog.type, dialog.lag)) {
            this.closeLinkDialog();
        } else {
            this.linkDialog.set({ ...dialog, error: this.lastLinkError || this.texts().dependencyCancelled });
        }
    }

    closeLinkDialog(): void {
        if (this.linkDialog() === null) return;
        this.linkDialog.set(null);
        if (isPlatformBrowser(this.platformId)) setTimeout(() => !this.destroyed && this.focusViewport());
    }

    /******************** Internals ********************/

    private isExpandedAt(index: number, tasks: readonly GanttTask[], state: ReadonlyMap<GanttId, boolean>): boolean {
        const task = tasks[index];
        if (!task) return false;
        return state.get(task.id) ?? task.expanded !== false;
    }

    isExpanded(index: number): boolean {
        return this.isExpandedAt(index, this.tasks() ?? EMPTY_TASKS, this.expandedState());
    }

    private revealTask(index: number): void {
        const schedule = this.schedule();
        const tasks = this.tasks() ?? EMPTY_TASKS;
        let parent = schedule.parents[index];
        let next: Map<GanttId, boolean> | null = null;
        while (parent >= 0) {
            if (!this.isExpanded(parent)) {
                next ??= new Map(this.expandedState());
                next.set(tasks[parent].id, true);
            }
            parent = schedule.parents[parent];
        }
        if (next) this.setExpandedState(next);
    }

    /** Sets the expanded state of the summary tasks and emits `expandedChange` for each one that changes. */
    private setExpandedState(next: ReadonlyMap<GanttId, boolean>): void {
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const schedule = this.schedule();
        const state = this.expandedState();
        const changed: { task: GanttTask<T>; expanded: boolean }[] = [];
        for (let i = 0; i < schedule.size; i++) {
            if (!schedule.summaries[i]) continue;
            const before = this.isExpandedAt(i, tasks, state);
            const after = this.isExpandedAt(i, tasks, next);
            if (before !== after) changed.push({ task: tasks[i] as GanttTask<T>, expanded: after });
        }
        this.expandedState.set(next);
        for (const event of changed) this.expandedChange.emit(event);
    }

    private setSelected(index: number): void {
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const id = index >= 0 && tasks[index] ? tasks[index].id : null;
        if (id === this.selectedId()) return;
        this.selectedId.set(id);
        this.selectionChange.emit({ task: id === null ? null : (tasks[index] as GanttTask<T>) });
    }

    private focusViewport(): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (viewport && this.document.activeElement !== viewport) viewport.focus({ preventScroll: true });
    }

    private measure(): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        this.viewportHeight.set(viewport.clientHeight);
        this.viewportWidth.set(viewport.clientWidth);
        this.bodyWidth.set(viewport.parentElement?.clientWidth ?? viewport.clientWidth);
        // the default width of the list leaves most of a narrow chart to the timeline
        if (!this.listWidthFitted && this.bodyWidth() > 0) {
            this.listWidthFitted = true;
            if (this.listWidth() === DEFAULT_LIST_WIDTH) {
                const fitted = Math.round(Math.max(MIN_LIST_WIDTH + 220, Math.min(DEFAULT_LIST_WIDTH, this.bodyWidth() * 0.36)));
                if (fitted !== this.listWidth()) this.listWidth.set(fitted);
            }
        }
    }

    /** Whether the chart is laid out right to left, read after the first render and when a `dir` attribute changes. */
    readonly rtl = signal(false);

    private updateDirection(): void {
        if (isPlatformBrowser(this.platformId)) this.rtl.set(isRtl(this.el.nativeElement));
    }

    private setListWidth(width: number): void {
        this.listWidth.set(Math.round(Math.max(MIN_LIST_WIDTH, Math.min(this.maxListWidth(), width))));
    }

    rowDomId(index: number): string {
        return `${this.uid}_t${index}`;
    }

    readonly topScaleClass = computed(() => (this.$unstyled() ? undefined : 'p-gantt-scale-cell p-gantt-scale-cell-top'));

    scaleCellClass(cell: ScaleCell): string | undefined {
        if (this.$unstyled()) return undefined;
        return `p-gantt-scale-cell${cell.center ? ' p-gantt-scale-cell-center' : ''}${cell.today ? ' p-gantt-scale-cell-today' : ''}`;
    }

    /** Scrolls vertically so that a row is visible below the header. */
    private scrollRowIntoView(row: number): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport || row < 0) return;
        const rowH = this.rowHeightPx();
        const height = viewport.clientHeight - HEADER_HEIGHT;
        const top = row * rowH;
        let scroll = viewport.scrollTop;
        if (top < scroll) scroll = top;
        else if (top + rowH > scroll + height) scroll = top + rowH - height;
        if (scroll !== viewport.scrollTop) {
            viewport.scrollTop = scroll;
            this.scrollTop.set(viewport.scrollTop);
            // rows just expanded are not in the content yet, which stops the scroll short: scroll again once they are
            if (Math.abs(viewport.scrollTop - scroll) > 1) {
                afterNextRender(
                    {
                        write: () => {
                            if (this.destroyed) return;
                            viewport.scrollTop = scroll;
                            this.scrollTop.set(viewport.scrollTop);
                        }
                    },
                    { injector: this.injector }
                );
            }
        }
    }

    /** First scroll: the start of the project in view, or today when the project started long ago and today is in it. */
    private scrollToStart(): void {
        const schedule = this.schedule();
        const today = this.today();
        const start = schedule.projectStart;
        if (!Number.isFinite(start)) return this.scrollToDay(today, 'start');
        const visibleWidth = Math.max(0, this.viewportWidth() - this.listWidth());
        const inProject = this.showToday() && today >= start && today <= schedule.projectEnd;
        if (inProject && (today - start + 3) * this.ppd() > visibleWidth * 0.75) this.scrollToDay(today - Math.floor((visibleWidth * 0.25) / this.ppd()) + 2, 'start');
        else this.scrollToDay(start, 'start');
    }

    /** Moves the horizontal scroll by some pixels, towards the end of the timeline when positive. */
    private shiftScrollLeft(delta: number): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport || !delta) return;
        const target = Math.max(0, Math.abs(viewport.scrollLeft) + delta);
        viewport.scrollLeft = this.rtl() ? -target : target;
        this.scrollLeft.set(Math.abs(viewport.scrollLeft));
    }

    /** Scrolls horizontally so that a day is at the start or in the middle of the visible timeline. */
    private scrollToDay(day: number, align: 'start' | 'center'): void {
        const viewport = this.viewportRef()?.nativeElement;
        if (!viewport) return;
        const range = this.timeRange();
        const ppd = this.ppd();
        const visibleWidth = Math.max(0, viewport.clientWidth - this.listWidth());
        const x = (day - range.start) * ppd;
        const target = Math.max(0, align === 'center' ? x - visibleWidth / 2 + ppd / 2 : x - 2 * ppd);
        viewport.scrollLeft = this.rtl() ? -target : target;
        this.scrollLeft.set(Math.abs(viewport.scrollLeft));
    }

    /** The day at the middle of the visible timeline, or the start of the selected task when its bar is visible, on the scale on the screen. */
    private centerDay(): number {
        const { ppd, start: first } = this.renderedScale ?? { ppd: this.ppd(), start: this.timeRange().start };
        const { left, visibleWidth } = this.window();
        const index = this.selectedIndex();
        if (index >= 0) {
            const start = this.schedule().at(index).start;
            const x = (start - first) * ppd;
            if (x >= left && x <= left + visibleWidth) return start;
        }
        return first + Math.floor((left + visibleWidth / 2) / ppd);
    }

    /** The `Date` of a day for templates and events: its midnight in the display zone of the adapter, the zone the model is read in. */
    dateFromDay(day: number): Date {
        const { year, month, day: d } = ganttDayParts(day);
        return new Date(this.dateAdapter.toTimestamp(this.dateAdapter.fromParts({ year, month, day: d })));
    }

    /** Day number of a date of the model, read in the display zone of the adapter. */
    dayOf(value: unknown): number {
        if (typeof value === 'string') {
            const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
            if (match) return ganttDayNumber(+match[1], +match[2], +match[3]);
        }
        const date = this.dateAdapter.deserialize(value);
        if (date === null || date === undefined) return NaN;
        const { year, month, day } = this.dateAdapter.toParts(date);
        return ganttDayNumber(year, month, day);
    }

    /** A date for the model, of the type of the value it replaces. */
    private writeDate(day: number, previous: unknown): unknown {
        const { year, month, day: d } = ganttDayParts(day);
        if (typeof previous === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(previous)) return isoDay(day);
        const value = this.dateAdapter.fromParts({ year, month, day: d });
        if (typeof previous === 'string') return this.dateAdapter.toIsoString(value);
        if (typeof previous === 'number') return this.dateAdapter.toTimestamp(value);
        if (previous instanceof Date) return new Date(this.dateAdapter.toTimestamp(value));
        return this.dateAdapter.serialize(value);
    }

    private toScheduleTasks(tasks: readonly GanttTask[]): GanttScheduleTask[] {
        return tasks.map((task) => {
            let normalized = this.normalizedCache.get(task);
            if (!normalized) {
                const end = task.end === undefined || task.end === null ? undefined : this.dayOf(task.end);
                normalized = {
                    id: task.id,
                    parent: task.parent,
                    start: this.dayOf(task.start),
                    duration: task.duration,
                    end: end !== undefined && Number.isFinite(end) ? end : undefined,
                    milestone: task.type === 'milestone',
                    progress: task.progress,
                    pinned: !!task.readonly
                };
                this.normalizedCache.set(task, normalized);
            }
            return normalized;
        });
    }

    private unitStart(day: number, unit: 'day' | GanttViewMode | 'year'): number {
        if (unit === 'day') return day;
        if (unit === 'week') return day - mod(ganttWeekday(day) - this.firstDayOfWeek(), 7);
        const { year, month } = ganttDayParts(day);
        if (unit === 'month') return ganttDayNumber(year, month, 1);
        if (unit === 'quarter') return ganttDayNumber(year, Math.floor((month - 1) / 3) * 3 + 1, 1);
        return ganttDayNumber(year, 1, 1);
    }

    private nextUnit(day: number, unit: 'day' | GanttViewMode | 'year'): number {
        if (unit === 'day') return day + 1;
        if (unit === 'week') return day + 7;
        const { year, month } = ganttDayParts(day);
        if (unit === 'month') return ganttDayNumber(year, month + 1, 1);
        if (unit === 'quarter') return ganttDayNumber(year, month + 3, 1);
        return ganttDayNumber(year + 1, 1, 1);
    }

    /** Week number of the week that starts on a day, with the rules of the locale: ISO 8601 where weeks start on Monday. */
    weekNumber(day: number): number {
        const firstDay = this.firstDayOfWeek();
        const minimalDays = this.minimalDays();
        const start = day - mod(ganttWeekday(day) - firstDay, 7);
        const { year } = ganttDayParts(start + 7 - minimalDays);
        const january = ganttDayNumber(year, 1, 1);
        const reference = january + minimalDays - 1;
        const firstWeek = reference - mod(ganttWeekday(reference) - firstDay, 7);
        return Math.floor((start - firstWeek) / 7) + 1;
    }

    private readonly minimalDays = computed(() => {
        const locale = this.formatLocale();
        try {
            const resolved = new Intl.Locale(locale || new Intl.DateTimeFormat().resolvedOptions().locale) as Intl.Locale & { getWeekInfo?: () => { minimalDays?: number }; weekInfo?: { minimalDays?: number } };
            const days = resolved.getWeekInfo?.().minimalDays ?? resolved.weekInfo?.minimalDays;
            if (typeof days === 'number') return days;
        } catch {
            // falls back on the first day of the week
        }
        return this.firstDayOfWeek() === 1 ? 4 : 1;
    });

    private barView(
        index: number,
        task: GanttTask,
        summary: boolean,
        milestone: boolean,
        start: number,
        end: number,
        progress: number,
        critical: boolean,
        readonly: boolean,
        selected: boolean,
        dragging: boolean,
        x0: number,
        x1: number,
        unstyled: boolean
    ): BarView | null {
        const range = this.timeRange();
        const ppd = this.ppd();
        const kind: BarKind = milestone ? 'milestone' : summary ? 'summary' : 'bar';
        let x: number;
        let width: number;
        if (milestone) {
            x = (start + 1 - range.start) * ppd;
            width = 0;
        } else {
            x = (start - range.start) * ppd;
            width = Math.max(4, (end - start + 1) * ppd);
        }
        if (x + width + 400 < x0 || x - 40 > x1) return null;
        const labelX = milestone ? x + 14 : x + width + 10;
        // a label that would run past the end of the timeline goes before the bar
        let labelEnd: number | null = null;
        if (!summary && task.name) {
            const estimate = task.name.length * LABEL_CHAR_WIDTH;
            const before = milestone ? x - 14 : x - 10;
            const timelineWidth = this.timelineWidth();
            if (labelX + estimate > timelineWidth - 4 && before - estimate >= 0) labelEnd = timelineWidth - before;
        }
        const custom = task.cssClass ? ` ${task.cssClass}` : '';
        let className: string;
        if (kind === 'bar') {
            className = `p-gantt-bar${critical ? ' p-gantt-bar-critical' : ''}${selected ? ' p-gantt-bar-selected' : ''}${readonly ? ' p-gantt-bar-readonly' : ''}${dragging ? ' p-gantt-bar-dragging' : ''}${task.color && !critical ? ' p-gantt-bar-colored' : ''}${custom}`;
        } else if (kind === 'summary') {
            className = `p-gantt-summary${selected ? ' p-gantt-summary-selected' : ''}${custom}`;
        } else {
            className = `p-gantt-milestone${critical ? ' p-gantt-milestone-critical' : ''}${selected ? ' p-gantt-milestone-selected' : ''}${custom}`;
        }
        return {
            kind,
            x,
            width,
            progress: Math.max(0, Math.min(100, progress)),
            critical,
            labelX,
            labelEnd,
            readonly,
            className: unstyled ? (task.cssClass ?? '') : className,
            color: task.color ?? null,
            context: { $implicit: task, start: this.dateFromDay(start), end: this.dateFromDay(end), duration: this.schedule().at(index).duration, progress, critical, selected }
        };
    }

    /** Inline positions of the two ends of a task in the timeline, for the arrows. */
    private endpoints(index: number, schedule: GanttScheduleResult, preview: DragPreview | null): { start: number; end: number } {
        const range = this.timeRange();
        const ppd = this.ppd();
        const scheduled = schedule.at(index);
        const start = preview?.index === index ? preview.start : scheduled.start;
        const end = preview?.index === index ? preview.end : scheduled.end;
        if (scheduled.milestone) {
            const x = (start + 1 - range.start) * ppd;
            return { start: x - MILESTONE_REACH, end: x + MILESTONE_REACH };
        }
        const x = (start - range.start) * ppd;
        return { start: x, end: x + Math.max(4, (end - start + 1) * ppd) };
    }

    private cellValue(task: GanttTask, field: string, scheduled: { start: number; end: number; duration: number; progress: number; milestone: boolean }, index: number): { text: string; value: unknown } {
        switch (field) {
            case 'name':
                return { text: task.name, value: task.name };
            case 'start':
                return { text: this.dayText(scheduled.start), value: this.dateFromDay(scheduled.start) };
            case 'end':
                return { text: this.dayText(scheduled.end), value: this.dateFromDay(scheduled.end) };
            case 'duration':
                return { text: scheduled.milestone ? '' : formatMessage(this.texts().durationShort, { count: scheduled.duration }, this.messageLocale()), value: scheduled.duration };
            case 'progress':
                return { text: this.percentText(scheduled.progress), value: scheduled.progress };
            case 'predecessors': {
                const names = (this.neighbours().predecessors[index] ?? []).map((dependency) => this.taskName(dependency.from));
                return { text: names.join(', '), value: names };
            }
        }
        const value = (task as unknown as Record<string, unknown>)[field] ?? (task.data && typeof task.data === 'object' ? (task.data as Record<string, unknown>)[field] : undefined);
        return { text: value === undefined || value === null ? '' : String(value), value };
    }

    /** The task under a target of the timeline: a bar, or a row. */
    private taskIndexAt(target: EventTarget | null): number {
        const element = (target as Element | null)?.closest?.('[data-p-task]') ?? (target as Element | null)?.closest?.('[data-p-row]');
        if (!element) return -1;
        const index = Number(element.getAttribute('data-p-task') ?? element.getAttribute('data-p-row'));
        return Number.isNaN(index) ? -1 : index;
    }

    taskName(id: GanttId): string {
        const index = this.schedule().indexOf(id);
        return (this.tasks() ?? EMPTY_TASKS)[index]?.name ?? String(id);
    }

    private dayText(day: number): string {
        const sameYear = ganttDayParts(day).year === ganttDayParts(this.today()).year;
        return dateTimeFormat(this.formatLocale(), sameYear ? { day: 'numeric', month: 'short', timeZone: 'UTC', calendar: 'gregory' } : { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC', calendar: 'gregory' }).format(
            day * 86_400_000
        );
    }

    datesText(start: number, end: number, milestone: boolean): string {
        if (milestone || start === end) return this.dayText(start);
        return formatMessage(this.texts().dateRange, { start: this.dayText(start), end: this.dayText(end) }, this.messageLocale());
    }

    private durationText(count: number, long = true): string {
        const texts = this.texts();
        return formatMessage(this.workCalendar().calendarDays ? texts.calendarDays : long ? texts.workingDays : texts.durationShort, { count }, this.messageLocale());
    }

    private percentText(progress: number): string {
        try {
            return new Intl.NumberFormat(this.formatLocale(), { style: 'percent', maximumFractionDigits: 0 }).format(Math.round(progress) / 100);
        } catch {
            return `${Math.round(progress)}%`;
        }
    }

    private listText(items: string[]): string {
        try {
            return new Intl.ListFormat(this.messageLocale(), { type: 'conjunction', style: 'long' }).format(items);
        } catch {
            return items.join(', ');
        }
    }

    /** Earliest first day of a task allowed by its predecessors and those of its summaries, as a boundary of the calendar. */
    private startBound(index: number, duration: number): number {
        if (!this.autoSchedule()) return -Infinity;
        const schedule = this.schedule();
        const ancestors = new Set<number>([index]);
        for (let p = schedule.parents[index]; p >= 0; p = schedule.parents[p]) ancestors.add(p);
        let bound = -Infinity;
        for (const dependency of this.dependencies() ?? EMPTY_DEPENDENCIES) {
            const to = schedule.indexOf(dependency.to);
            if (to < 0 || !ancestors.has(to)) continue;
            const from = schedule.indexOf(dependency.from);
            if (from < 0 || ancestors.has(from)) continue;
            const lag = Math.round(Number(dependency.lag) || 0);
            const type = dependency.type ?? 'FS';
            const value = type === 'FS' ? schedule.ef[from] + lag : type === 'SS' ? schedule.es[from] + lag : type === 'FF' ? schedule.ef[from] + lag - duration : schedule.es[from] + lag - duration;
            if (value > bound) bound = value;
        }
        return bound;
    }

    private moveByKeyboard(index: number, delta: number): void {
        const task = (this.tasks() ?? EMPTY_TASKS)[index];
        const scheduled = this.schedule().at(index);
        if (!task || !this.checkEditable(task, scheduled.summary)) return;
        const calendar = this.workCalendar();
        // the first boundary of the task: its start, or for a milestone the end of its day
        const bound = this.startBound(index, scheduled.duration);
        let next = scheduled.es + delta;
        // a milestone on a day off steps back to the working day before it
        if (scheduled.milestone && delta < 0 && scheduled.start !== calendar.dayAt(scheduled.es - 1)) next = scheduled.es;
        if (delta < 0 && next < bound) {
            const date = scheduled.milestone ? calendar.dayAt(bound - 1) : calendar.dayAt(bound);
            this.announce(formatMessage(this.texts().moveLimited, { name: task.name, date: this.dayText(date) }, this.messageLocale()));
            return;
        }
        const start = scheduled.milestone ? calendar.dayAt(next - 1) : calendar.dayAt(next);
        this.commitMove(index, start, 'keyboard');
    }

    private resizeByKeyboard(index: number, delta: number): void {
        const task = (this.tasks() ?? EMPTY_TASKS)[index];
        const scheduled = this.schedule().at(index);
        if (!task || scheduled.milestone || !this.checkEditable(task, scheduled.summary)) return;
        const duration = Math.max(1, scheduled.duration + delta);
        if (duration === scheduled.duration) return;
        this.commitResize(index, duration, 'keyboard');
    }

    private progressByKeyboard(index: number, delta: number): void {
        const task = (this.tasks() ?? EMPTY_TASKS)[index];
        const scheduled = this.schedule().at(index);
        if (!task || scheduled.milestone || !this.checkEditable(task, scheduled.summary)) return;
        const progress = Math.max(0, Math.min(100, Math.round((scheduled.progress + delta) / 10) * 10));
        if (progress === Math.round(scheduled.progress)) return;
        this.commitProgress(index, progress, 'keyboard');
    }

    private checkEditable(task: GanttTask, summary: boolean): boolean {
        if (!this.editable() || task.readonly || summary) {
            this.announce(this.texts().taskReadonly);
            return false;
        }
        return true;
    }

    private commitMove(index: number, start: number, cause: GanttTaskChangeCause): void {
        const task = (this.tasks() ?? EMPTY_TASKS)[index];
        const scheduled = this.schedule().at(index);
        const patch = this.datePatch(task, start, scheduled.duration, scheduled.milestone);
        const moved = this.applyEdits(new Map([[index, patch]]), cause);
        const after = this.schedule().at(index);
        let message = formatMessage(this.texts().taskMoved, { name: task.name, dates: this.datesText(after.start, after.end, after.milestone) }, this.messageLocale());
        if (moved) message += `, ${formatMessage(this.texts().rescheduled, { count: moved }, this.messageLocale())}`;
        message += this.brokenText();
        this.announce(message, cause === 'keyboard');
    }

    private commitResize(index: number, duration: number, cause: GanttTaskChangeCause): void {
        const task = (this.tasks() ?? EMPTY_TASKS)[index];
        const scheduled = this.schedule().at(index);
        const patch = this.datePatch(task, scheduled.start, duration, false);
        const moved = this.applyEdits(new Map([[index, patch]]), cause);
        const after = this.schedule().at(index);
        let message = formatMessage(this.texts().taskResized, { name: task.name, duration: this.durationText(after.duration), end: this.dayText(after.end) }, this.messageLocale());
        if (moved) message += `, ${formatMessage(this.texts().rescheduled, { count: moved }, this.messageLocale())}`;
        message += this.brokenText();
        this.announce(message, cause === 'keyboard');
    }

    private commitProgress(index: number, progress: number, cause: GanttTaskChangeCause): void {
        const task = (this.tasks() ?? EMPTY_TASKS)[index];
        this.applyEdits(new Map([[index, { progress }]]), cause);
        this.announce(formatMessage(this.texts().progressChanged, { name: task.name, percent: this.percentText(progress) }, this.messageLocale()), cause === 'keyboard');
    }

    /** The date fields of a task for a new start and duration, written in the form the task uses: an end date or a duration. */
    private datePatch(task: GanttTask, start: number, duration: number, milestone: boolean): Partial<GanttTask> {
        const patch: Partial<GanttTask> = { start: this.writeDate(start, task.start) as GanttTask['start'] };
        if (milestone) {
            if (task.end !== undefined && task.end !== null) patch.end = this.writeDate(start, task.end) as GanttTask['end'];
            return patch;
        }
        const usesEnd = (task.duration === undefined || task.duration === null) && task.end !== undefined && task.end !== null;
        if (usesEnd) patch.end = this.writeDate(this.workCalendar().addWorkingDays(start, duration - 1), task.end) as GanttTask['end'];
        else patch.duration = duration;
        return patch;
    }

    /**
     * Applies changes to tasks as one step of the history: patches the tasks, pushes their successors when automatic scheduling is on, emits the new
     * arrays and the change events.
     * @returns The number of other tasks that automatic scheduling moved.
     */
    private applyEdits(edits: Map<number, Partial<GanttTask>>, cause: GanttTaskChangeCause, nextDependencies?: GanttDependency[]): number {
        this.brokenAfterEdit = '';
        const before = this.tasks() ?? EMPTY_TASKS;
        const dependenciesBefore = this.dependencies() ?? EMPTY_DEPENDENCIES;
        const dependencies = nextDependencies ?? dependenciesBefore;
        const next = before.slice();
        edits.forEach((patch, index) => {
            if (next[index]) next[index] = { ...next[index], ...patch };
        });
        const calendar = this.workCalendar();
        const auto = this.autoSchedule();
        const previous = this.schedule();
        let result = scheduleGantt(this.toScheduleTasks(next), dependencies, { calendar, autoSchedule: auto });
        const rescheduled = new Set<number>();
        const kept = new Set<number>();
        if (auto) {
            // Only the tasks this change pushes later are written. A task that would come back earlier, because the model places it too early and
            // the change releases it, keeps the dates it shows: successors are never pulled back. Read-only tasks are pinned by the scheduler.
            for (let round = 0; round < 4; round++) {
                const written: number[] = [];
                let frozen = false;
                for (let i = 0; i < next.length; i++) {
                    if (result.summaries[i] || next[i].readonly) continue;
                    if (edits.has(i)) {
                        if (!('start' in edits.get(i)!)) continue;
                        const scheduled = result.at(i);
                        if (!scheduled.moved) continue;
                        next[i] = { ...next[i], ...this.datePatch(next[i], scheduled.start, scheduled.duration, scheduled.milestone) };
                        written.push(i);
                        continue;
                    }
                    if (i >= previous.size || result.es[i] === previous.es[i]) continue;
                    const scheduled = result.at(i);
                    if (result.es[i] > previous.es[i]) {
                        if (!scheduled.moved) continue;
                        next[i] = { ...next[i], ...this.datePatch(next[i], scheduled.start, scheduled.duration, scheduled.milestone) };
                        rescheduled.add(i);
                        kept.delete(i);
                        written.push(i);
                    } else if (!rescheduled.has(i)) {
                        const shown = previous.at(i);
                        next[i] = { ...next[i], ...this.datePatch(next[i], shown.start, shown.duration, shown.milestone) };
                        kept.add(i);
                        frozen = true;
                    }
                }
                if (frozen) {
                    // the kept tasks hold their successors: schedule again
                    result = scheduleGantt(this.toScheduleTasks(next), dependencies, { calendar, autoSchedule: auto });
                    continue;
                }
                // the written tasks start where the scheduler put them: the schedule stays the same, only they are no longer moved
                if (written.length) result = notMoved(result, written);
                break;
            }
        }
        const changed = edits.size > 0 || rescheduled.size > 0 || kept.size > 0;
        if (!changed && dependencies === dependenciesBefore) return 0;
        this.pendingSchedule = { tasks: next, dependencies, calendar, auto, result };
        this.pushHistory({ tasks: before, dependencies: dependenciesBefore }, { tasks: changed ? next : before, dependencies });
        if (changed) this.setTasks(next);
        if (dependencies !== dependenciesBefore) this.setDependencies(dependencies);
        edits.forEach((_, index) => {
            if (next[index] && next[index] !== before[index]) this.taskChange.emit({ task: next[index] as GanttTask<T>, previous: before[index] as GanttTask<T>, cause });
        });
        for (const index of [...rescheduled, ...kept]) this.taskChange.emit({ task: next[index] as GanttTask<T>, previous: before[index] as GanttTask<T>, cause: 'schedule' });
        this.brokenAfterEdit = this.newlyBroken(previous, result, dependencies);
        return rescheduled.size;
    }

    /** The first read-only task that a dependency no longer holds after a change, while it held before. */
    private newlyBroken(previous: GanttScheduleResult, result: GanttScheduleResult, dependencies: readonly GanttDependency[]): string {
        const tasks = this.tasks() ?? EMPTY_TASKS;
        for (const dependency of dependencies) {
            const to = result.indexOf(dependency.to);
            if (to < 0 || !tasks[to]?.readonly) continue;
            if (!this.isBroken(dependency, result)) continue;
            if (previous.indexOf(dependency.to) >= 0 && this.isBroken(dependency, previous)) continue;
            return tasks[to].name;
        }
        return '';
    }

    /** The end of an announcement that names the read-only task the last change left with a broken dependency. */
    private brokenText(): string {
        return this.brokenAfterEdit ? `, ${formatMessage(this.texts().dependencyBroken, { name: this.brokenAfterEdit }, this.messageLocale())}` : '';
    }

    /** Whether a dependency is not met by the scheduled dates. */
    isBroken(dependency: GanttDependency, schedule: GanttScheduleResult): boolean {
        const from = schedule.indexOf(dependency.from);
        const to = schedule.indexOf(dependency.to);
        if (from < 0 || to < 0) return false;
        const lag = Math.round(Number(dependency.lag) || 0);
        const type = dependency.type ?? 'FS';
        const source = type === 'FS' || type === 'FF' ? schedule.ef[from] : schedule.es[from];
        const target = type === 'FS' || type === 'SS' ? schedule.es[to] : schedule.ef[to];
        return target < source + lag;
    }

    /** Writes the tasks, as a change of the chart. */
    private setTasks(tasks: readonly GanttTask[]): void {
        this.ownTasks = tasks;
        this.tasks.set(tasks as GanttTask<T>[]);
    }

    /** Writes the dependencies, as a change of the chart. */
    private setDependencies(dependencies: readonly GanttDependency[]): void {
        this.ownDependencies = dependencies;
        this.dependencies.set(dependencies as GanttDependency[]);
    }

    private pushHistory(before: HistoryEntry['before'], after: HistoryEntry['after']): void {
        this.past.push({ before, after });
        if (this.past.length > HISTORY_LIMIT) this.past.shift();
        this.future = [];
        this.historyVersion.update((v) => v + 1);
    }

    private restore(state: HistoryEntry['before'], cause: 'undo' | 'redo'): void {
        const current = this.tasks() ?? EMPTY_TASKS;
        this.setTasks(state.tasks);
        this.setDependencies(state.dependencies);
        const byId = new Map<GanttId, GanttTask>();
        for (const task of current) byId.set(task.id, task);
        for (const task of state.tasks) {
            const previous = byId.get(task.id);
            if (previous && previous !== task) this.taskChange.emit({ task: task as GanttTask<T>, previous: previous as GanttTask<T>, cause });
        }
    }

    /******************** Dragging ********************/

    private startDrag(event: PointerEvent, index: number, kind: DragState['kind'], element: HTMLElement): void {
        this.updateDirection();
        const scheduled = this.schedule().at(index);
        const rect = element.getBoundingClientRect();
        const rtl = this.rtl();
        this.drag = {
            kind,
            index,
            pointerId: event.pointerId,
            startX: event.clientX,
            started: false,
            origStart: scheduled.start,
            origEnd: scheduled.end,
            duration: scheduled.duration,
            milestone: scheduled.milestone,
            bound: this.startBound(index, scheduled.duration),
            barStart: rtl ? rect.right : rect.left,
            barWidth: rect.width
        };
        try {
            element.setPointerCapture?.(event.pointerId);
        } catch {
            // the pointer may be gone already
        }
        this.listenDrag(
            (e) => this.onDragMove(e),
            (e, cancelled) => this.onDragEnd(e, cancelled)
        );
    }

    private listenDrag(move: (event: PointerEvent) => void, end: (event: PointerEvent, cancelled: boolean) => void): void {
        this.removeDragListeners?.();
        const doc = this.document;
        const onMove = (event: PointerEvent) => move(event);
        const onUp = (event: PointerEvent) => {
            cleanup();
            end(event, false);
        };
        const onCancel = (event: PointerEvent) => {
            cleanup();
            end(event, true);
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            cleanup();
            end(new PointerEvent('pointercancel'), true);
        };
        const cleanup = () => {
            doc.removeEventListener('pointermove', onMove);
            doc.removeEventListener('pointerup', onUp);
            doc.removeEventListener('pointercancel', onCancel);
            doc.removeEventListener('keydown', onKey, true);
            this.removeDragListeners = undefined;
        };
        doc.addEventListener('pointermove', onMove);
        doc.addEventListener('pointerup', onUp);
        doc.addEventListener('pointercancel', onCancel);
        doc.addEventListener('keydown', onKey, true);
        this.removeDragListeners = cleanup;
    }

    private onDragMove(event: PointerEvent): void {
        const drag = this.drag;
        if (!drag) return;
        const rtl = this.rtl();
        const dx = (event.clientX - drag.startX) * (rtl ? -1 : 1);
        if (!drag.started) {
            if (Math.abs(dx) < DRAG_THRESHOLD) return;
            drag.started = true;
        }
        const calendar = this.workCalendar();
        const ppd = this.ppd();
        const days = Math.round(dx / ppd);
        const scheduled = this.schedule().at(drag.index);
        let preview: DragPreview;
        if (drag.kind === 'move') {
            if (drag.milestone) {
                let boundary = calendar.boundary(drag.origStart + days + 1);
                if (boundary < drag.bound) boundary = drag.bound;
                const day = calendar.dayAt(boundary - 1);
                preview = { index: drag.index, kind: 'move', start: day, end: day, duration: 0, progress: scheduled.progress };
            } else {
                let boundary = calendar.boundary(drag.origStart + days);
                if (boundary < drag.bound) boundary = drag.bound;
                const start = calendar.dayAt(boundary);
                preview = { index: drag.index, kind: 'move', start, end: calendar.dayAt(boundary + drag.duration - 1), duration: drag.duration, progress: scheduled.progress };
            }
        } else if (drag.kind === 'resize') {
            const end = Math.max(drag.origStart, calendar.previousWorkingDay(drag.origEnd + days));
            const duration = Math.max(1, calendar.workingDaysBetween(drag.origStart, end));
            preview = { index: drag.index, kind: 'resize', start: drag.origStart, end: calendar.addWorkingDays(drag.origStart, duration - 1), duration, progress: scheduled.progress };
        } else {
            const x = (event.clientX - drag.barStart) * (rtl ? -1 : 1);
            const progress = Math.max(0, Math.min(100, Math.round((x / Math.max(1, drag.barWidth)) * 100)));
            preview = { index: drag.index, kind: 'progress', start: drag.origStart, end: drag.origEnd, duration: drag.duration, progress };
        }
        const current = this.dragPreview();
        if (!current || current.start !== preview.start || current.end !== preview.end || current.progress !== preview.progress) this.dragPreview.set(preview);
    }

    private onDragEnd(_event: PointerEvent, cancelled: boolean): void {
        const drag = this.drag;
        const preview = this.dragPreview();
        this.drag = null;
        this.dragPreview.set(null);
        if (!drag || !drag.started) return;
        this.suppressClick = true;
        setTimeout(() => (this.suppressClick = false));
        if (cancelled || !preview) return;
        const scheduled = this.schedule().at(drag.index);
        if (drag.kind === 'move' && preview.start !== scheduled.start) this.commitMove(drag.index, preview.start, 'drag');
        else if (drag.kind === 'resize' && preview.duration !== scheduled.duration) this.commitResize(drag.index, preview.duration, 'resize');
        else if (drag.kind === 'progress' && preview.progress !== Math.round(scheduled.progress)) this.commitProgress(drag.index, preview.progress, 'progress');
    }

    private startLinkDrag(event: PointerEvent, from: number, side: 'start' | 'end'): void {
        this.updateDirection();
        const point = this.timelinePoint(event);
        const ends = this.endpoints(from, this.schedule(), null);
        const row = this.visible().rowOf[from];
        const rowH = this.rowHeightPx();
        this.linkDrag.set({ from, side, pointerId: event.pointerId, x1: side === 'end' ? ends.end : ends.start, y1: row * rowH + rowH / 2, x2: point.x, y2: point.y, target: -1, targetSide: null });
        this.listenDrag(
            (e) => this.onLinkDragMove(e),
            (e, cancelled) => this.onLinkDragEnd(e, cancelled)
        );
    }

    private onLinkDragMove(event: PointerEvent): void {
        const drag = this.linkDrag();
        if (!drag) return;
        const point = this.timelinePoint(event);
        const { index, side } = this.barAtPoint(point);
        this.markLinkTarget(index === drag.from ? -1 : index);
        this.linkDrag.set({ ...drag, x2: point.x, y2: point.y, target: index === drag.from ? -1 : index, targetSide: index === drag.from ? null : side });
    }

    private onLinkDragEnd(_event: PointerEvent, cancelled: boolean): void {
        const drag = this.linkDrag();
        this.linkDrag.set(null);
        this.markLinkTarget(-1);
        if (!drag || cancelled || drag.target < 0 || !drag.targetSide) return;
        this.suppressClick = true;
        setTimeout(() => (this.suppressClick = false));
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const type: GanttDependencyType = drag.side === 'end' ? (drag.targetSide === 'start' ? 'FS' : 'FF') : drag.targetSide === 'start' ? 'SS' : 'SF';
        this.createDependency(tasks[drag.from].id, tasks[drag.target].id, type);
    }

    private linkTargetElement: Element | null = null;

    private markLinkTarget(index: number): void {
        const element = index >= 0 ? (this.timelineRef()?.nativeElement.querySelector(`[data-p-task="${index}"]`) ?? null) : null;
        if (element === this.linkTargetElement) return;
        this.linkTargetElement?.classList.remove('p-gantt-link-target');
        if (element && !this.$unstyled()) element.classList.add('p-gantt-link-target');
        this.linkTargetElement = element;
    }

    /** The point of a pointer event in the coordinates of the timeline: inline from its start, block from its top. */
    private timelinePoint(event: PointerEvent): { x: number; y: number } {
        const timeline = this.timelineRef()?.nativeElement;
        if (!timeline) return { x: 0, y: 0 };
        const rect = timeline.getBoundingClientRect();
        return { x: this.rtl() ? rect.right - event.clientX : event.clientX - rect.left, y: event.clientY - rect.top };
    }

    /** The bar under a point of the timeline, and the half of it: start or end. Computed from the model, so it needs no hit testing. */
    private barAtPoint(point: { x: number; y: number }): { index: number; side: 'start' | 'end' | null } {
        const visible = this.visible();
        const row = Math.floor(point.y / this.rowHeightPx());
        if (row < 0 || row >= visible.count) return { index: -1, side: null };
        const index = visible.rows[row];
        const schedule = this.schedule();
        if (schedule.at(index).summary) return { index: -1, side: null };
        const { start, end } = this.endpoints(index, schedule, null);
        if (point.x < start - 6 || point.x > end + 6) return { index: -1, side: null };
        return { index, side: point.x < (start + end) / 2 ? 'start' : 'end' };
    }

    /******************** Context menu ********************/

    private openMenuFromKeyboard(index: number): void {
        const element = this.document.getElementById(this.rowDomId(index));
        const rect = (element ?? this.viewportRef()?.nativeElement)?.getBoundingClientRect();
        const view = this.document.defaultView;
        const event = { pageX: (rect?.left ?? 0) + 24 + (view?.scrollX ?? 0), pageY: (rect?.bottom ?? 0) + (view?.scrollY ?? 0), preventDefault() {}, stopPropagation() {} };
        this.showMenu(index, event);
    }

    private showMenu(index: number, event: any): void {
        this.menuItems.set(this.buildMenu(index));
        this.menuReturnFocus = true;
        this.contextMenu()?.show(event);
    }

    /** Items of the context menu of a task. */
    buildMenu(index: number): MenuItem[] {
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const task = tasks[index];
        if (!task) return [];
        const texts = this.texts();
        const locale = this.messageLocale();
        const schedule = this.schedule();
        const editable = this.editable();
        const { predecessors, successors } = this.neighbours();
        const links = [...(predecessors[index] ?? []), ...(successors[index] ?? [])];
        // Plain-text menu labels need FSI/PDI so task names cannot reorder the dependency arrow.
        const isolatedName = (id: GanttId) => `\u2068${this.taskName(id)}\u2069`;
        const summary = schedule.at(index).summary;
        const items: MenuItem[] = [
            { id: 'linkTo', label: texts.linkTo, disabled: !editable, command: () => this.openLinkDialog(index) },
            {
                id: 'removeDependency',
                label: texts.removeDependency,
                disabled: !editable || !links.length,
                items: links.map((dependency, k) => ({
                    id: `removeDependency-${k}`,
                    label: formatMessage(texts.dependencyItem, { from: isolatedName(dependency.from), to: isolatedName(dependency.to), type: texts.dependencyTypes[dependency.type ?? 'FS'] }, locale),
                    command: () => this.deleteDependency(dependency)
                }))
            },
            { separator: true },
            { id: 'rename', label: texts.rename, disabled: !editable || !!task.readonly, command: () => this.startEdit(index) }
        ];
        if (summary) items.push({ id: 'toggle', label: this.isExpanded(index) ? texts.collapse : texts.expand, command: () => this.toggle(index) });
        items.push({ id: 'showInTimeline', label: texts.showInTimeline, command: () => this.scrollToTask(task.id) });
        return items;
    }

    /******************** Export ********************/

    private download(blob: Blob, name: string): void {
        if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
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

    /** Draws the expanded rows and the whole time range, from the model. */
    private paint(): HTMLCanvasElement | null {
        const doc = this.document;
        const host = this.el.nativeElement as HTMLElement;
        const style = doc.defaultView?.getComputedStyle(host);
        // resolves the tokens (var() and color-mix()) to colours the canvas understands, through the computed colour of a probe
        const probe = doc.createElement('span');
        probe.style.display = 'none';
        host.appendChild(probe);
        const resolve = (value: string) => {
            probe.style.color = '';
            probe.style.color = value;
            return doc.defaultView?.getComputedStyle(probe).color || value;
        };
        const variable = (name: string, fallback: string) => resolve(`var(${name}, ${fallback})`);
        const colors = {
            background: variable('--p-gantt-background', '#ffffff'),
            text: variable('--p-gantt-color', '#18181b'),
            muted: variable('--p-gantt-list-muted-color', '#52525b'),
            line: variable('--p-gantt-border-color', '#e4e4e7'),
            rowLine: variable('--p-gantt-row-border-color', '#f4f4f5'),
            header: variable('--p-gantt-header-background', '#fafafa'),
            nonWorking: variable('--p-gantt-timeline-non-working-background', '#f7f7f8'),
            bar: variable('--p-gantt-bar-background', '#e4e4e7'),
            barLine: variable('--p-gantt-bar-border-color', '#a1a1aa'),
            fill: variable('--p-gantt-bar-progress-background', '#18181b'),
            criticalBar: variable('--p-gantt-critical-background', '#fbe3d6'),
            criticalLine: variable('--p-gantt-critical-border-color', '#e08a5c'),
            critical: variable('--p-gantt-critical-color', '#c2410c'),
            summary: variable('--p-gantt-summary-background', '#3f3f46'),
            milestone: variable('--p-gantt-milestone-background', '#3f3f46'),
            link: variable('--p-gantt-link-color', '#71717a'),
            today: variable('--p-gantt-today-color', '#2563eb')
        };
        const mixColor = (color: string, amount: number) => resolve(`color-mix(in srgb, ${color} ${Math.round(amount * 100)}%, ${colors.background})`);
        const font = style?.fontFamily || 'system-ui, sans-serif';
        const visible = this.visible();
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const schedule = this.schedule();
        const tree = this.tree();
        const range = this.timeRange();
        const ppd = this.ppd();
        const rowH = this.rowHeightPx();
        const listWidth = this.listWidth();
        const timelineWidth = (range.end - range.start + 1) * ppd;
        const width = listWidth + timelineWidth;
        const height = HEADER_HEIGHT + visible.count * rowH;
        const ratio = Math.min(doc.defaultView?.devicePixelRatio || 1, 2, 16384 / width, 16384 / height, Math.sqrt(1.2e8 / (width * height)));
        const canvas = doc.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(width * ratio));
        canvas.height = Math.max(1, Math.floor(height * ratio));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            probe.remove();
            return canvas;
        }
        const rtl = this.rtl();
        // mirrors the inline axis in right to left
        const base = () => ctx.setTransform(rtl ? -ratio : ratio, 0, 0, ratio, rtl ? canvas.width : 0, 0);
        const text = (value: string, x: number, y: number, color: string, weight = 400, align: 'start' | 'end' | 'center' = 'start', size = 12, maxWidth?: number) => {
            ctx.save();
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.font = `${weight} ${size}px ${font}`;
            ctx.fillStyle = color;
            ctx.textBaseline = 'middle';
            const physicalX = rtl ? width - x : x;
            ctx.textAlign = align === 'center' ? 'center' : (align === 'start') !== rtl ? 'left' : 'right';
            ctx.direction = rtl ? 'rtl' : 'ltr';
            ctx.fillText(value, physicalX, y, maxWidth);
            ctx.restore();
        };
        // the label of a bar goes before it when it would run past the end of the image, as in the chart
        const barLabel = (value: string, after: number, before: number, y: number, color: string) => {
            ctx.save();
            ctx.font = `400 12px ${font}`;
            const measured = ctx.measureText(value).width;
            ctx.restore();
            if (after + measured > width - 4 && before - measured > listWidth) text(value, before, y, color, 400, 'end', 12);
            else text(value, after, y, color, 400, 'start', 12);
        };
        base();
        ctx.fillStyle = colors.background;
        ctx.fillRect(0, 0, width, height);
        // timeline background: non-working days, header
        const tx = (day: number) => listWidth + (day - range.start) * ppd;
        const calendar = this.workCalendar();
        if (!calendar.calendarDays && ppd >= 12) {
            ctx.fillStyle = colors.nonWorking;
            for (let day = range.start; day <= range.end; day++) if (!calendar.isWorkingDay(day)) ctx.fillRect(tx(day), HEADER_HEIGHT, ppd, height - HEADER_HEIGHT);
        }
        ctx.fillStyle = colors.header;
        ctx.fillRect(0, 0, width, HEADER_HEIGHT);
        ctx.fillStyle = colors.line;
        ctx.fillRect(0, HEADER_HEIGHT - 1, width, 1);
        ctx.fillRect(listWidth, HEADER_ROW_HEIGHT, timelineWidth, 1);
        ctx.fillRect(listWidth - 1, 0, 1, height);
        // header cells
        const mode = this.viewMode();
        const locale = this.formatLocale();
        const topUnit = mode === 'day' || mode === 'week' ? 'month' : 'year';
        const topFormat = topUnit === 'month' ? dateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC', calendar: 'gregory' }) : dateTimeFormat(locale, { year: 'numeric', timeZone: 'UTC', calendar: 'gregory' });
        for (let day = this.unitStart(range.start, topUnit); day <= range.end; day = this.nextUnit(day, topUnit)) {
            const x = Math.max(listWidth, tx(day));
            base();
            ctx.fillStyle = colors.line;
            ctx.fillRect(x, 0, 1, HEADER_ROW_HEIGHT);
            text(topFormat.format(day * 86_400_000), x + 6, HEADER_ROW_HEIGHT / 2, colors.text, 500);
        }
        const cells = this.scaleCellsFor(range.start, range.end);
        for (const cell of cells) {
            const x = listWidth + cell.x;
            base();
            ctx.fillStyle = colors.line;
            ctx.fillRect(x, HEADER_ROW_HEIGHT, 1, HEADER_ROW_HEIGHT);
            if (cell.width >= 14) text(cell.label, cell.center ? x + cell.width / 2 : x + 6, HEADER_ROW_HEIGHT * 1.5, colors.muted, 400, cell.center ? 'center' : 'start', 12, cell.width - 4);
        }
        // list header
        const columns = this.columnsView();
        const fixed = columns.reduce((sum, column) => sum + (column.width ?? 0), 0);
        const flexible = Math.max(60, listWidth - fixed);
        const columnX: number[] = [];
        let cx = 0;
        for (const column of columns) {
            columnX.push(cx);
            cx += column.width ?? flexible;
        }
        columns.forEach((column, k) => {
            const w = column.width ?? flexible;
            text(column.header, column.end ? columnX[k] + w - 10 : columnX[k] + 10, HEADER_HEIGHT - 14, colors.muted, 500, column.end ? 'end' : 'start', 12, w - 14);
        });
        // rows
        const critical = this.showCriticalPath();
        for (let r = 0; r < visible.count; r++) {
            const index = visible.rows[r];
            const task = tasks[index];
            const scheduled = schedule.at(index);
            const top = HEADER_HEIGHT + r * rowH;
            const middle = top + rowH / 2;
            base();
            ctx.fillStyle = colors.rowLine;
            ctx.fillRect(0, top + rowH - 1, width, 1);
            columns.forEach((column, k) => {
                const w = column.width ?? flexible;
                const value = this.cellValue(task, column.field, scheduled, index).text;
                const indent = column.field === 'name' ? 10 + ((tree.level[index] || 1) - 1) * 20 + 28 : 10;
                text(
                    value,
                    column.end ? columnX[k] + w - 10 : columnX[k] + indent,
                    middle,
                    column.muted ? colors.muted : colors.text,
                    column.field === 'name' && scheduled.summary ? 600 : 400,
                    column.end ? 'end' : 'start',
                    13,
                    Math.max(10, w - indent - 6)
                );
            });
            base();
            const isCritical = critical && scheduled.critical;
            if (scheduled.milestone) {
                const x = tx(scheduled.start + 1);
                ctx.save();
                ctx.translate(x, middle);
                ctx.rotate(Math.PI / 4);
                ctx.fillStyle = isCritical ? colors.critical : colors.milestone;
                ctx.fillRect(-5, -5, 10, 10);
                ctx.restore();
                barLabel(task.name, x + 14, x - 14, middle, colors.muted);
            } else if (scheduled.summary) {
                const x = tx(scheduled.start);
                const w = Math.max(4, (scheduled.end - scheduled.start + 1) * ppd);
                ctx.fillStyle = colors.summary;
                ctx.fillRect(x, middle - 5, w, 7);
                ctx.beginPath();
                ctx.moveTo(x, middle + 2);
                ctx.lineTo(x + 10, middle + 2);
                ctx.lineTo(x + 5, middle + 8);
                ctx.moveTo(x + w, middle + 2);
                ctx.lineTo(x + w - 10, middle + 2);
                ctx.lineTo(x + w - 5, middle + 8);
                ctx.fill();
            } else {
                const x = tx(scheduled.start);
                const w = Math.max(4, (scheduled.end - scheduled.start + 1) * ppd);
                const barTop = middle - 9;
                ctx.fillStyle = isCritical ? colors.criticalBar : task.color ? mixColor(task.color, 0.18) : colors.bar;
                roundRect(ctx, x, barTop, w, 18, 5);
                ctx.fill();
                ctx.strokeStyle = isCritical ? colors.criticalLine : task.color ? mixColor(task.color, 0.6) : colors.barLine;
                ctx.lineWidth = 1;
                roundRect(ctx, x + 0.5, barTop + 0.5, w - 1, 17, 5);
                ctx.stroke();
                if (scheduled.progress > 0) {
                    ctx.fillStyle = isCritical ? colors.critical : (task.color ?? colors.fill);
                    roundRect(ctx, x, barTop, (w * Math.min(100, scheduled.progress)) / 100, 18, 5);
                    ctx.fill();
                }
                barLabel(task.name, x + w + 10, x - 10, middle, colors.muted);
            }
        }
        // arrows, with the paths of the chart
        base();
        ctx.translate(listWidth, HEADER_HEIGHT);
        const all = this.allLinks();
        for (const link of all) {
            ctx.strokeStyle = link.critical ? colors.critical : colors.link;
            ctx.fillStyle = ctx.strokeStyle;
            ctx.lineWidth = 1.25;
            if (typeof Path2D !== 'undefined') {
                ctx.stroke(new Path2D(link.d));
                ctx.fill(new Path2D(link.head));
            }
        }
        base();
        const todayX = this.todayX();
        if (todayX !== null) {
            ctx.fillStyle = colors.today;
            ctx.fillRect(listWidth + todayX - 1, HEADER_HEIGHT, 2, height - HEADER_HEIGHT);
        }
        probe.remove();
        return canvas;
    }

    /** Cells of the bottom row of the header between two days, for the export. */
    private scaleCellsFor(first: number, last: number): ScaleCell[] {
        const range = this.timeRange();
        const ppd = this.ppd();
        const mode = this.viewMode();
        const locale = this.formatLocale();
        const texts = this.texts();
        const cells: ScaleCell[] = [];
        const dayFormat = dateTimeFormat(locale, { day: 'numeric', timeZone: 'UTC', calendar: 'gregory' });
        const weekFormat = dateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC', calendar: 'gregory' });
        const monthFormat = dateTimeFormat(locale, { month: ppd >= 6 ? 'short' : 'narrow', timeZone: 'UTC', calendar: 'gregory' });
        for (let day = this.unitStart(first, mode); day <= last; day = this.nextUnit(day, mode)) {
            const next = this.nextUnit(day, mode);
            let label: string;
            if (mode === 'day') label = dayFormat.format(day * 86_400_000);
            else if (mode === 'week') label = weekFormat.format(day * 86_400_000);
            else if (mode === 'month') label = monthFormat.format(day * 86_400_000);
            else label = formatMessage(texts.quarterLabel, { quarter: Math.floor((ganttDayParts(day).month - 1) / 3) + 1 }, this.messageLocale());
            cells.push({ key: day, x: Math.max(0, (day - range.start) * ppd), width: (next - day) * ppd, label, secondary: '', center: mode === 'day', today: false });
        }
        return cells;
    }

    /** Every arrow between expanded rows, for the export. */
    private allLinks(): { d: string; head: string; critical: boolean }[] {
        const visible = this.visible();
        const count = visible.count;
        const saved = { first: 0, last: count - 1 };
        const schedule = this.schedule();
        const tasks = this.tasks() ?? EMPTY_TASKS;
        const rowH = this.rowHeightPx();
        const critical = this.showCriticalPath();
        const result: { d: string; head: string; critical: boolean }[] = [];
        for (const dependency of this.dependencies() ?? EMPTY_DEPENDENCIES) {
            const from = schedule.indexOf(dependency.from);
            const to = schedule.indexOf(dependency.to);
            if (from < 0 || to < 0 || from === to || !tasks[from] || !tasks[to]) continue;
            const rf = visible.rowOf[from];
            const rt = visible.rowOf[to];
            if (rf < saved.first || rt < saved.first) continue;
            const type = dependency.type ?? 'FS';
            const a = this.endpoints(from, schedule, null);
            const b = this.endpoints(to, schedule, null);
            const fromEnd = type === 'FS' || type === 'FF';
            const toStart = type === 'FS' || type === 'SS';
            const x1 = fromEnd ? a.end : a.start;
            const x2 = toStart ? b.start : b.end;
            const y1 = rf * rowH + rowH / 2;
            const y2 = rt * rowH + rowH / 2;
            const turn = y2 >= y1 ? -rowH / 2 : rowH / 2;
            let d: string;
            if (toStart) {
                if (fromEnd) d = x2 - x1 >= 14 ? `M${x1} ${y1}H${x1 + 6}V${y2}H${x2 - 1}` : `M${x1} ${y1}H${x1 + 6}V${y2 + turn}H${x2 - 10}V${y2}H${x2 - 1}`;
                else d = `M${x1} ${y1}H${Math.min(x1, x2) - 8}V${y2}H${x2 - 1}`;
            } else if (fromEnd) d = `M${x1} ${y1}H${Math.max(x1, x2) + 8}V${y2}H${x2 + 1}`;
            else d = x1 - x2 >= 14 ? `M${x1} ${y1}H${x1 - 6}V${y2}H${x2 + 1}` : `M${x1} ${y1}H${x1 - 6}V${y2 + turn}H${x2 + 10}V${y2}H${x2 + 1}`;
            result.push({ d, head: toStart ? `M${x2} ${y2}l-6 -4v8z` : `M${x2} ${y2}l6 -4v8z`, critical: critical && schedule.at(from).critical && schedule.at(to).critical });
        }
        return result;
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

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number): void {
    const r = Math.max(0, Math.min(radius, width / 2, height / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.arcTo(x + width, y, x + width, y + r, r);
    ctx.lineTo(x + width, y + height - r);
    ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
    ctx.lineTo(x + r, y + height);
    ctx.arcTo(x, y + height, x, y + height - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
}

@NgModule({
    imports: [Gantt, SharedModule],
    exports: [Gantt, SharedModule]
})
export class GanttModule {}
