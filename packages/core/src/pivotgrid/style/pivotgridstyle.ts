import { Injectable } from '@angular/core';
import { style as pivotgrid_style } from '@exhaustive-ui/styles/pivotgrid';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-pivotgrid p-component',
        {
            'p-pivotgrid-sm': instance.size() === 'small',
            'p-pivotgrid-lg': instance.size() === 'large',
            'p-pivotgrid-disabled': instance.disabled(),
            'p-pivotgrid-readonly': instance.readonly(),
            'p-pivotgrid-heatmap': instance.heatmapOn(),
            'p-pivotgrid-dragging': !!instance.drag()
        }
    ],
    toolbar: 'p-pivotgrid-toolbar',
    toolbarButton: ({ iconOnly }) => ['p-pivotgrid-toolbar-button', { 'p-pivotgrid-toolbar-button-icon-only': iconOnly }],
    toolbarIcon: ({ flip }) => ['p-pivotgrid-toolbar-icon', { 'p-pivotgrid-toolbar-icon-flip': flip }],
    toolbarSeparator: 'p-pivotgrid-toolbar-separator',
    toolbarSpacer: 'p-pivotgrid-toolbar-spacer',
    toolbarLabel: 'p-pivotgrid-toolbar-label',
    pcShowAs: 'p-pivotgrid-show-as',
    body: 'p-pivotgrid-body',
    fieldPanel: 'p-pivotgrid-field-panel',
    zoneTitle: 'p-pivotgrid-zone-title',
    zone: ({ list, over }) => ['p-pivotgrid-zone', { 'p-pivotgrid-zone-list': list, 'p-pivotgrid-zone-over': over }],
    chip: ({ dragging, filtered, value }) => ['p-pivotgrid-chip', { 'p-pivotgrid-chip-dragging': dragging, 'p-pivotgrid-chip-filtered': filtered, 'p-pivotgrid-chip-value': value }],
    chipLabel: 'p-pivotgrid-chip-label',
    chipButton: ({ active }) => ['p-pivotgrid-chip-button', { 'p-pivotgrid-chip-button-active': active }],
    grip: 'p-pivotgrid-grip',
    chipIcon: 'p-pivotgrid-chip-icon',
    pcValueSelect: 'p-pivotgrid-value-select',
    zoneEmpty: 'p-pivotgrid-zone-empty',
    dropIndicator: 'p-pivotgrid-drop-indicator',
    dragGhost: 'p-pivotgrid-drag-ghost',
    viewport: 'p-pivotgrid-viewport',
    content: 'p-pivotgrid-content',
    head: 'p-pivotgrid-head',
    headerRow: 'p-pivotgrid-header-row',
    corner: 'p-pivotgrid-corner',
    track: 'p-pivotgrid-track',
    rows: 'p-pivotgrid-rows',
    toggler: ({ collapsed }) => ['p-pivotgrid-toggler', { 'p-pivotgrid-toggler-collapsed': collapsed }],
    togglerIcon: 'p-pivotgrid-toggler-icon',
    headerText: 'p-pivotgrid-header-text',
    sortIcon: 'p-pivotgrid-sort-icon',
    empty: 'p-pivotgrid-empty',
    statusBar: 'p-pivotgrid-status-bar',
    statusText: 'p-pivotgrid-status-text',
    statusLink: 'p-pivotgrid-status-link',
    statusSpacer: 'p-pivotgrid-status-spacer',
    statusValue: 'p-pivotgrid-status-value',
    filterPanel: 'p-pivotgrid-filter',
    filterTitle: 'p-pivotgrid-filter-title',
    filterCondition: 'p-pivotgrid-filter-condition',
    filterInput: 'p-pivotgrid-filter-input',
    filterFooter: 'p-pivotgrid-filter-footer',
    recordsBody: 'p-pivotgrid-records'
};

@Injectable()
export class PivotGridStyle extends BaseStyle {
    name = 'pivotgrid';

    style = pivotgrid_style;

    classes = classes;
}

/**
 *
 * PivotGrid summarizes flat records in a cross table: fields in the rows and the columns, aggregated values in the cells, with totals, filters,
 * sorting, drill-down, a heat map and an Excel export.
 *
 * [Live Demo](https://exhaustive-ui.com/pivotgrid/)
 *
 * @module pivotgridstyle
 *
 */
export enum PivotGridClasses {
    /**
     * Class name of the root element
     */
    root = 'p-pivotgrid',
    /**
     * Class name of the toolbar
     */
    toolbar = 'p-pivotgrid-toolbar',
    /**
     * Class name of the field panel
     */
    fieldPanel = 'p-pivotgrid-field-panel',
    /**
     * Class name of the zones of the field panel
     */
    zone = 'p-pivotgrid-zone',
    /**
     * Class name of the fields of the field panel
     */
    chip = 'p-pivotgrid-chip',
    /**
     * Class name of the scrollable treegrid
     */
    viewport = 'p-pivotgrid-viewport',
    /**
     * Class name of the column header
     */
    head = 'p-pivotgrid-head',
    /**
     * Class name of the column header cells
     */
    columnHeader = 'p-pivotgrid-column-header',
    /**
     * Class name of the rows
     */
    row = 'p-pivotgrid-row',
    /**
     * Class name of the row headers
     */
    rowHeader = 'p-pivotgrid-row-header',
    /**
     * Class name of the value cells
     */
    cell = 'p-pivotgrid-cell',
    /**
     * Class name of the status bar
     */
    statusBar = 'p-pivotgrid-status-bar'
}
