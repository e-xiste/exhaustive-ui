import { Injectable } from '@angular/core';
import { style as gantt_style } from '@exhaustive-ui/styles/gantt';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-gantt p-component',
        {
            'p-gantt-sm': instance.size() === 'small',
            'p-gantt-lg': instance.size() === 'large',
            'p-gantt-disabled': instance.disabled(),
            'p-gantt-readonly': instance.readonly(),
            'p-gantt-linking': !!instance.linkDrag(),
            'p-gantt-critical-path': instance.showCriticalPath()
        }
    ],
    toolbar: 'p-gantt-toolbar',
    toolbarButton: ({ iconOnly }) => ['p-gantt-toolbar-button', { 'p-gantt-toolbar-button-icon-only': iconOnly }],
    toolbarIcon: ({ flip }) => ['p-gantt-toolbar-icon', { 'p-gantt-toolbar-icon-flip': flip }],
    toolbarSeparator: 'p-gantt-toolbar-separator',
    toolbarSpacer: 'p-gantt-toolbar-spacer',
    pcViewMode: 'p-gantt-view-mode',
    body: 'p-gantt-body',
    viewport: 'p-gantt-viewport',
    content: 'p-gantt-content',
    head: 'p-gantt-head',
    listHeader: 'p-gantt-list-header',
    columnHeader: ({ end }) => ['p-gantt-column-header', { 'p-gantt-column-header-end': end }],
    list: 'p-gantt-list',
    cell: ({ muted, end }) => ['p-gantt-cell', { 'p-gantt-cell-muted': muted, 'p-gantt-cell-end': end }],
    cellText: 'p-gantt-cell-text',
    toggler: ({ collapsed }) => ['p-gantt-toggler', { 'p-gantt-toggler-collapsed': collapsed }],
    togglerIcon: 'p-gantt-toggler-icon',
    togglerSpacer: 'p-gantt-toggler-spacer',
    milestoneIcon: 'p-gantt-milestone-icon',
    nameEditor: 'p-gantt-name-editor',
    splitter: ({ instance }) => ['p-gantt-splitter', { 'p-gantt-splitter-active': instance.splitterActive() }],
    timeline: 'p-gantt-timeline',
    header: 'p-gantt-header',
    scaleRow: ({ bottom }) => ['p-gantt-scale-row', { 'p-gantt-scale-row-bottom': bottom }],
    nonWorking: 'p-gantt-non-working',
    links: 'p-gantt-links',
    linkHit: 'p-gantt-link-hit',
    linkPath: 'p-gantt-link',
    linkHead: 'p-gantt-link-head',
    linkPreview: 'p-gantt-link-preview',
    progress: 'p-gantt-progress',
    progressHandle: 'p-gantt-progress-handle',
    resizeHandle: 'p-gantt-resize-handle',
    linkHandle: 'p-gantt-link-handle',
    label: 'p-gantt-label',
    milestoneShape: 'p-gantt-milestone-shape',
    today: 'p-gantt-today',
    tooltip: 'p-gantt-tooltip',
    statusBar: 'p-gantt-status-bar',
    statusName: 'p-gantt-status-name',
    statusCritical: 'p-gantt-status-critical',
    statusSpacer: 'p-gantt-status-spacer',
    statusHint: 'p-gantt-status-hint',
    weekNumber: 'p-gantt-week-number',
    linkDialogBody: 'p-gantt-link-dialog-body',
    linkDialogField: 'p-gantt-link-dialog-field',
    linkDialogLabel: 'p-gantt-link-dialog-label',
    linkDialogFooter: 'p-gantt-link-dialog-footer'
};

@Injectable()
export class GanttStyle extends BaseStyle {
    name = 'gantt';

    style = gantt_style;

    classes = classes;
}

/**
 *
 * Gantt is an accessible, keyboard-first project planning chart: a task tree and a timeline with dependencies, automatic scheduling on a working
 * calendar, the critical path, undo and redo, and PNG and Excel exports.
 *
 * [Live Demo](https://exhaustive-ui.com/gantt/)
 *
 * @module ganttstyle
 *
 */
export enum GanttClasses {
    /**
     * Class name of the root element
     */
    root = 'p-gantt',
    /**
     * Class name of the toolbar
     */
    toolbar = 'p-gantt-toolbar',
    /**
     * Class name of the scrollable treegrid
     */
    viewport = 'p-gantt-viewport',
    /**
     * Class name of the task list
     */
    list = 'p-gantt-list',
    /**
     * Class name of the rows of the task list
     */
    row = 'p-gantt-row',
    /**
     * Class name of the cells of the task list
     */
    cell = 'p-gantt-cell',
    /**
     * Class name of the splitter
     */
    splitter = 'p-gantt-splitter',
    /**
     * Class name of the timeline
     */
    timeline = 'p-gantt-timeline',
    /**
     * Class name of the header of the timeline
     */
    header = 'p-gantt-header',
    /**
     * Class name of the task bars
     */
    bar = 'p-gantt-bar',
    /**
     * Class name of the progress of the task bars
     */
    progress = 'p-gantt-progress',
    /**
     * Class name of the bars of the summary tasks
     */
    summary = 'p-gantt-summary',
    /**
     * Class name of the milestones
     */
    milestone = 'p-gantt-milestone',
    /**
     * Class name of the dependency arrows
     */
    link = 'p-gantt-link',
    /**
     * Class name of the today line
     */
    today = 'p-gantt-today',
    /**
     * Class name of the tooltip
     */
    tooltip = 'p-gantt-tooltip',
    /**
     * Class name of the status bar
     */
    statusBar = 'p-gantt-status-bar'
}
