import type { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { ButtonPassThrough } from '@exhaustive-ui/core/types/button';
import type { ContextMenuPassThrough } from '@exhaustive-ui/core/types/contextmenu';
import type { DialogPassThrough } from '@exhaustive-ui/core/types/dialog';
import type { InputNumberPassThrough } from '@exhaustive-ui/core/types/inputnumber';
import type { ListBoxPassThrough } from '@exhaustive-ui/core/types/listbox';
import type { SelectButtonPassThrough } from '@exhaustive-ui/core/types/selectbutton';

/**
 * Identifier of a task or a dependency.
 * @group Types
 */
export type GanttId = string | number;

/**
 * A date of a task: any value the `DateAdapter` reads, such as a `Date`, an ISO 8601 text (`2026-12-07`), a timestamp or a Luxon `DateTime`. Only
 * the calendar day counts. The chart writes the dates it changes with the type of the value it replaces.
 * @group Types
 */
export type GanttDate = Date | string | number | object;

/**
 * Type of a task. A task with children is a summary task whatever its type.
 * @group Types
 */
export type GanttTaskType = 'task' | 'summary' | 'milestone';

/**
 * A task of the chart. The list is flat: the hierarchy comes from `parent`.
 * @template T Type of the `data` payload.
 * @group Interface
 */
export interface GanttTask<T = any> {
    /** Unique identifier. */
    id: GanttId;
    /** Name, shown in the task list and beside the bar. */
    name: string;
    /** First day of the task, or the day of a milestone. A day that is not worked moves the task to the next working day. */
    start: GanttDate;
    /** Last day of the task, included. Used when `duration` is undefined. */
    end?: GanttDate;
    /** Number of working days (calendar days with `calendar.calendarDays`). One day when neither `duration` nor `end` is set. */
    duration?: number;
    /** Percentage done, from 0 to 100. Computed for summary tasks, weighted by the duration of their tasks. */
    progress?: number;
    /** `milestone` for a zero-length marker; a task with children is a summary task, its dates and progress are computed. */
    type?: GanttTaskType;
    /** Identifier of the parent task. */
    parent?: GanttId | null;
    /** Whether the task can not be moved, resized or edited. Automatic scheduling does not move it either: a dependency that asks for later dates is then broken, drawn as such and announced. */
    readonly?: boolean;
    /** Initial state of a summary task: collapsed when false. Expanding and collapsing in the chart does not change it, see `expandedChange`. */
    expanded?: boolean;
    /** Class added to the row and the bar of the task. */
    cssClass?: string;
    /** Colour of the bar, a CSS colour; the progress is drawn in the same colour, the bar in a lighter tint of it. */
    color?: string;
    /** Data of the application, passed back in the events and the templates. */
    data?: T;
}

/**
 * Type of a dependency:
 * - `FS` (finish to start): the successor starts after the predecessor finishes;
 * - `SS` (start to start): the successor starts after the predecessor starts;
 * - `FF` (finish to finish): the successor finishes after the predecessor finishes;
 * - `SF` (start to finish): the successor finishes after the predecessor starts.
 * @group Types
 */
export type GanttDependencyType = 'FS' | 'SS' | 'FF' | 'SF';

/**
 * A dependency between two tasks.
 * @group Interface
 */
export interface GanttDependency {
    /** Unique identifier. */
    id: GanttId;
    /** Identifier of the predecessor. */
    from: GanttId;
    /** Identifier of the successor. */
    to: GanttId;
    /** Type of the dependency, `FS` by default. */
    type?: GanttDependencyType;
    /** Delay in working days between the two ends; negative for a lead. */
    lag?: number;
}

/**
 * Working calendar of the chart.
 * @group Interface
 */
export interface GanttCalendar {
    /** Working days of the week, 0 for Sunday... 6 for Saturday. By default, the days outside the weekend of the locale. */
    workingDays?: number[];
    /** Days off. */
    holidays?: GanttDate[];
    /** Counts every day: durations are calendar days, weekends and holidays are worked and not shaded. */
    calendarDays?: boolean;
}

/**
 * Time scale of the timeline.
 * @group Types
 */
export type GanttViewMode = 'day' | 'week' | 'month' | 'quarter';

/**
 * Built-in fields of the columns of the task list.
 * @group Types
 */
export type GanttColumnField = 'name' | 'start' | 'end' | 'duration' | 'progress' | 'predecessors' | (string & {});

/**
 * A column of the task list.
 * @group Interface
 */
export interface GanttColumn {
    /** `name`, `start`, `end`, `duration`, `progress`, `predecessors`, or a property of the task or of its `data`. */
    field: GanttColumnField;
    /** Header text; the translated name of the built-in fields by default. */
    header?: string;
    /** Width in pixels. The `name` column takes the remaining space when it has no width. */
    width?: number;
    /** Template of the cells of the column; the `cell` template of the chart otherwise. */
    template?: TemplateRef<GanttCellTemplateContext>;
}

/**
 * What changed a task.
 * - `drag`: moved with the pointer;
 * - `resize`: its end dragged;
 * - `progress`: its progress handle dragged;
 * - `keyboard`: moved, resized or progressed with the keyboard;
 * - `edit`: renamed in the task list;
 * - `schedule`: pushed by automatic scheduling, after a change of a predecessor;
 * - `undo` and `redo`: restored from the history.
 * @group Types
 */
export type GanttTaskChangeCause = 'drag' | 'resize' | 'keyboard' | 'progress' | 'edit' | 'schedule' | 'undo' | 'redo';

/**
 * Event emitted for each task the chart changes.
 * @see {@link Gantt.taskChange}
 * @group Events
 */
export interface GanttTaskChangeEvent<T = any> {
    /** The task after the change. */
    task: GanttTask<T>;
    /** The task before the change. */
    previous: GanttTask<T>;
    cause: GanttTaskChangeCause;
}

/**
 * Event of a click or a double click on a task, in the list or in the timeline.
 * @see {@link Gantt.taskClick}
 * @group Events
 */
export interface GanttTaskClickEvent<T = any> {
    originalEvent: MouseEvent;
    task: GanttTask<T>;
}

/**
 * Event emitted when the selected task changes.
 * @see {@link Gantt.selectionChange}
 * @group Events
 */
export interface GanttSelectionChangeEvent<T = any> {
    /** The selected task, or null. */
    task: GanttTask<T> | null;
}

/**
 * Event emitted before a dependency is added: call `preventDefault()` to refuse it.
 * @see {@link Gantt.dependencyCreate}
 * @group Events
 */
export interface GanttDependencyCreateEvent {
    dependency: GanttDependency;
    /** Refuses the dependency. */
    preventDefault: () => void;
    /** Whether a listener called `preventDefault()`. */
    defaultPrevented: boolean;
}

/**
 * Event emitted before a dependency is removed: call `preventDefault()` to keep it.
 * @see {@link Gantt.dependencyDelete}
 * @group Events
 */
export interface GanttDependencyDeleteEvent {
    dependency: GanttDependency;
    /** Keeps the dependency. */
    preventDefault: () => void;
    /** Whether a listener called `preventDefault()`. */
    defaultPrevented: boolean;
}

/**
 * Event emitted when a summary task is expanded or collapsed.
 * @see {@link Gantt.expandedChange}
 * @group Events
 */
export interface GanttExpandedChangeEvent<T = any> {
    task: GanttTask<T>;
    expanded: boolean;
}

/**
 * Context of the `taskBar` template: the content of a bar.
 * @group Interface
 */
export interface GanttTaskBarTemplateContext<T = any> {
    /** The task. */
    $implicit: GanttTask<T>;
    /** First day, at local midnight. */
    start: Date;
    /** Last day, included, at local midnight. */
    end: Date;
    /** Number of working days. */
    duration: number;
    /** Percentage done. */
    progress: number;
    /** Whether the task is on the critical path and the critical path is shown. */
    critical: boolean;
    selected: boolean;
}

/**
 * Context of the `tooltip` template, shown while a bar is dragged.
 * @group Interface
 */
export interface GanttTooltipTemplateContext<T = any> {
    /** The task. */
    $implicit: GanttTask<T>;
    /** What is being dragged. */
    mode: 'move' | 'resize' | 'progress';
    /** First day after the drag, at local midnight. */
    start: Date;
    /** Last day after the drag, included, at local midnight. */
    end: Date;
    duration: number;
    progress: number;
    /** The default text: the dates, or the progress. */
    text: string;
}

/**
 * Context of the `cell` template and of the `template` of a column.
 * @group Interface
 */
export interface GanttCellTemplateContext<T = any> {
    /** The task. */
    $implicit: GanttTask<T>;
    column: GanttColumn;
    /** Value of the cell: a `Date` for the dates, a number for the duration and the progress. */
    value: unknown;
    /** The default text of the cell. */
    text: string;
    /** Level of the task in the tree, from 1. */
    level: number;
}

/**
 * Templates of Gantt.
 * @group Templates
 */
export interface GanttTemplates<T = any> {
    /** Content of the bars, instead of the progress fill. */
    taskBar(context: GanttTaskBarTemplateContext<T>): TemplateRef<GanttTaskBarTemplateContext<T>>;
    /** Content of the tooltip shown while dragging. */
    tooltip(context: GanttTooltipTemplateContext<T>): TemplateRef<GanttTooltipTemplateContext<T>>;
    /** Cells of the task list. */
    cell(context: GanttCellTemplateContext<T>): TemplateRef<GanttCellTemplateContext<T>>;
    /** Content at the start of the toolbar. */
    toolbarStart(): TemplateRef<void>;
    /** Content at the end of the toolbar, before the export buttons. */
    toolbarEnd(): TemplateRef<void>;
}

/**
 * Names of the dependency types.
 * @group Interface
 */
export interface GanttDependencyTypeLabels {
    FS: string;
    SS: string;
    FF: string;
    SF: string;
}

/**
 * Texts of Gantt, replaceable with the `labels` input or the `gantt` section of the translation. Messages use the ICU syntax of `formatMessage`.
 * @group Interface
 */
export interface GanttLabels {
    /** Accessible name of the task list, when there is no `ariaLabel`. */
    gantt: string;
    toolbar: string;
    today: string;
    /** Accessible name of the time scale buttons. */
    scale: string;
    day: string;
    week: string;
    month: string;
    quarter: string;
    criticalPath: string;
    expandAll: string;
    collapseAll: string;
    exportPng: string;
    exportXlsx: string;
    /** Header of the `name` column. */
    task: string;
    start: string;
    end: string;
    duration: string;
    progress: string;
    predecessors: string;
    expand: string;
    collapse: string;
    /** Accessible name of the splitter between the list and the timeline. */
    splitter: string;
    /** {count} working days, short, in the duration column (ICU plural). */
    durationShort: string;
    /** {count} working days (ICU plural). */
    workingDays: string;
    /** {count} calendar days, with `calendar.calendarDays` (ICU plural). */
    calendarDays: string;
    /** {percent} formatted percentage. */
    percentDone: string;
    /** {count} working days of slack (ICU plural). */
    slack: string;
    onCriticalPath: string;
    milestone: string;
    summary: string;
    /** {start} and {end} formatted dates. */
    dateRange: string;
    /** {list} names of the predecessors. */
    predecessorList: string;
    /** {list} names of the successors. */
    successorList: string;
    /** {week} week number, in the header of the week scale. */
    weekNumber: string;
    /** {quarter} number of the quarter, from 1, in the header of the quarter scale. */
    quarterLabel: string;
    /** Shown at the end of the status bar. */
    hint: string;
    /** Description of the task list for screen readers. */
    keyboardHelp: string;
    /** Accessible name of the name editor. */
    nameEditor: string;
    dependencyTypes: GanttDependencyTypeLabels;
    // context menu and link dialog
    contextMenu: string;
    linkTo: string;
    removeDependency: string;
    /** {from} and {to} names, {type} name of the dependency type. */
    dependencyItem: string;
    rename: string;
    showInTimeline: string;
    /** {name} name of the predecessor. */
    linkDialogTitle: string;
    successor: string;
    dependencyType: string;
    lag: string;
    cancel: string;
    link: string;
    // announcements
    /** {name} name, {dates} new dates. */
    taskMoved: string;
    /** {name} name, {duration} new duration, {end} new last day. */
    taskResized: string;
    /** {name} name, {percent} formatted percentage. */
    progressChanged: string;
    /** {name} new name. */
    taskRenamed: string;
    /** {count} number of tasks pushed by automatic scheduling (ICU plural). */
    rescheduled: string;
    /** {name} name, {date} earliest day allowed by the predecessors. */
    moveLimited: string;
    /** {from} and {to} names, {type} name of the dependency type. */
    dependencyCreated: string;
    /** {from} and {to} names. */
    dependencyDeleted: string;
    /** {tasks} names of the tasks of the cycle. */
    dependencyCycle: string;
    dependencyExists: string;
    /** Shown in the link dialog when a `dependencyCreate` listener prevents the dependency. */
    dependencyCancelled: string;
    /** {name} name of a read-only task that a dependency no longer holds: it keeps its dates. */
    dependencyBroken: string;
    /** Read in the description of a task when one of its dependencies is not met. */
    dependencyNotMet: string;
    /** {name} name. */
    expanded: string;
    /** {name} name. */
    collapsed: string;
    allExpanded: string;
    allCollapsed: string;
    /** {scale} name of the time scale. */
    viewChanged: string;
    criticalPathShown: string;
    criticalPathHidden: string;
    undone: string;
    redone: string;
    /** Announced when a read-only task is edited. */
    taskReadonly: string;
    /** {name} file name. */
    exported: string;
}

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Gantt.pt}
 * @group Interface
 */
export interface GanttPassThroughOptions<I = unknown> {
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
    /** Used to pass attributes to the SelectButton of the time scale. */
    pcViewMode?: SelectButtonPassThrough;
    /** Used to pass attributes to the element around the scrollable area and the splitter. */
    body?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the scrollable treegrid that holds the task list and the timeline. */
    viewport?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the header of the task list. */
    listHeader?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the column headers of the task list. */
    columnHeader?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the task list. */
    list?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the rows of the task list. */
    row?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the cells of the task list. */
    cell?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the expand and collapse buttons. */
    toggler?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the name editor. */
    nameEditor?: PassThroughOption<HTMLInputElement, I>;
    /** Used to pass attributes to the splitter between the list and the timeline. */
    splitter?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the timeline. */
    timeline?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the header of the timeline. */
    header?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the cells of the header of the timeline. */
    headerCell?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the shading of the days that are not worked. */
    nonWorking?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the rows of the timeline. */
    timelineRow?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the task bars. */
    bar?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the progress fill of the bars. */
    progress?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the progress handle of the bars. */
    progressHandle?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the resize handle at the end of the bars. */
    resizeHandle?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the dots at both ends of the bars that start a dependency. */
    linkHandle?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the labels beside the bars. */
    label?: PassThroughOption<HTMLSpanElement, I>;
    /** Used to pass attributes to the bars of the summary tasks. */
    summary?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the milestones. */
    milestone?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the SVG of the dependency arrows. */
    links?: PassThroughOption<SVGElement, I>;
    /** Used to pass attributes to the dependency arrows. */
    link?: PassThroughOption<SVGPathElement, I>;
    /** Used to pass attributes to the today line. */
    today?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the tooltip shown while dragging. */
    tooltip?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the status bar. */
    statusBar?: PassThroughOption<HTMLDivElement, I>;
    /** Used to pass attributes to the ContextMenu component of the rows. */
    pcContextMenu?: ContextMenuPassThrough;
    /** Used to pass attributes to the Dialog component of the "Link to" action. */
    pcLinkDialog?: DialogPassThrough;
    /** Used to pass attributes to the Listbox component of the "Link to" dialog. */
    pcLinkList?: ListBoxPassThrough;
    /** Used to pass attributes to the SelectButton of the dependency type in the "Link to" dialog. */
    pcLinkType?: SelectButtonPassThrough;
    /** Used to pass attributes to the InputNumber of the lag in the "Link to" dialog. */
    pcLinkLag?: InputNumberPassThrough;
    /** Used to pass attributes to the Button components of the "Link to" dialog. */
    pcLinkButton?: ButtonPassThrough;
}

/**
 * Defines valid pass-through options in Gantt.
 * @see {@link GanttPassThroughOptions}
 * @template I Type of instance.
 */
export type GanttPassThrough<I = unknown> = PassThrough<I, GanttPassThroughOptions<I>>;
