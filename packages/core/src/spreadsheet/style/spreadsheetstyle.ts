import { Injectable } from '@angular/core';
import { style as spreadsheet_style } from '@exhaustive-ui/styles/spreadsheet';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-spreadsheet p-component',
        {
            'p-spreadsheet-fluid': instance.hasFluid,
            'p-spreadsheet-sm': instance.size() === 'small',
            'p-spreadsheet-lg': instance.size() === 'large',
            'p-spreadsheet-disabled': instance.$disabled(),
            'p-spreadsheet-readonly': instance.readonly(),
            'p-spreadsheet-invalid': instance.$invalid(),
            'p-spreadsheet-editing': !!instance.editing(),
            'p-spreadsheet-no-gridlines': !instance.showGridlines()
        }
    ],
    toolbar: 'p-spreadsheet-toolbar',
    toolbarButton: ({ text }) => ['p-spreadsheet-toolbar-button', { 'p-spreadsheet-toolbar-button-text': text }],
    toolbarIcon: ({ flip }) => ['p-spreadsheet-toolbar-icon', { 'p-spreadsheet-toolbar-icon-flip': flip }],
    toolbarSeparator: 'p-spreadsheet-toolbar-separator',
    toolbarSpacer: 'p-spreadsheet-toolbar-spacer',
    formatLabel: 'p-spreadsheet-format-label',
    formatSelect: 'p-spreadsheet-format-select',
    formulaBar: 'p-spreadsheet-formula-bar',
    nameBox: 'p-spreadsheet-name-box',
    formulaLabel: 'p-spreadsheet-formula-label',
    formulaInput: 'p-spreadsheet-formula-input',
    grid: 'p-spreadsheet-grid',
    content: 'p-spreadsheet-content',
    headerRow: 'p-spreadsheet-header-row',
    corner: 'p-spreadsheet-corner',
    spacer: 'p-spreadsheet-spacer',
    columnLetter: 'p-spreadsheet-column-letter',
    columnCaption: 'p-spreadsheet-column-caption',
    columnResizer: 'p-spreadsheet-column-resizer',
    row: 'p-spreadsheet-row',
    cellText: 'p-spreadsheet-cell-text',
    marks: 'p-spreadsheet-marks',
    cellEditor: 'p-spreadsheet-cell-editor',
    fillHandle: 'p-spreadsheet-fill-handle',
    suggestions: 'p-spreadsheet-suggestions',
    suggestion: ({ active }) => ['p-spreadsheet-suggestion', { 'p-spreadsheet-suggestion-active': active }],
    suggestionSignature: 'p-spreadsheet-suggestion-signature',
    suggestionDescription: 'p-spreadsheet-suggestion-description',
    signatureHint: 'p-spreadsheet-signature-hint',
    signatureParam: ({ active }) => ['p-spreadsheet-signature-param', { 'p-spreadsheet-signature-param-active': active }],
    statusBar: 'p-spreadsheet-status-bar',
    statusSpacer: 'p-spreadsheet-status-spacer',
    mode: 'p-spreadsheet-mode',
    modeDot: 'p-spreadsheet-mode-dot',
    stat: 'p-spreadsheet-stat'
};

@Injectable()
export class SpreadsheetStyle extends BaseStyle {
    name = 'spreadsheet';

    style = spreadsheet_style;

    classes = classes;
}

/**
 *
 * Spreadsheet is a keyboard-first spreadsheet with formulas, virtualized rows and columns, frozen panes, clipboard, fill, undo, and .xlsx and .csv files.
 *
 * [Live Demo](https://exhaustive-ui.com/spreadsheet/)
 *
 * @module spreadsheetstyle
 *
 */
export enum SpreadsheetClasses {
    /**
     * Class name of the root element
     */
    root = 'p-spreadsheet',
    /**
     * Class name of the toolbar
     */
    toolbar = 'p-spreadsheet-toolbar',
    /**
     * Class name of the buttons of the toolbar
     */
    toolbarButton = 'p-spreadsheet-toolbar-button',
    /**
     * Class name of the number format select
     */
    formatSelect = 'p-spreadsheet-format-select',
    /**
     * Class name of the formula bar
     */
    formulaBar = 'p-spreadsheet-formula-bar',
    /**
     * Class name of the name box
     */
    nameBox = 'p-spreadsheet-name-box',
    /**
     * Class name of the formula input
     */
    formulaInput = 'p-spreadsheet-formula-input',
    /**
     * Class name of the scrollable grid
     */
    grid = 'p-spreadsheet-grid',
    /**
     * Class name of the row of column headers
     */
    headerRow = 'p-spreadsheet-header-row',
    /**
     * Class name of the column headers
     */
    columnHeader = 'p-spreadsheet-column-header',
    /**
     * Class name of the row headers
     */
    rowHeader = 'p-spreadsheet-row-header',
    /**
     * Class name of the rows
     */
    row = 'p-spreadsheet-row',
    /**
     * Class name of the cells
     */
    cell = 'p-spreadsheet-cell',
    /**
     * Class name of the selected cells
     */
    cellSelected = 'p-spreadsheet-cell-selected',
    /**
     * Class name of the active cell
     */
    cellActive = 'p-spreadsheet-cell-active',
    /**
     * Class name of the cell editor
     */
    cellEditor = 'p-spreadsheet-cell-editor',
    /**
     * Class name of the fill handle
     */
    fillHandle = 'p-spreadsheet-fill-handle',
    /**
     * Class name of the function suggestions
     */
    suggestions = 'p-spreadsheet-suggestions',
    /**
     * Class name of the signature hint
     */
    signatureHint = 'p-spreadsheet-signature-hint',
    /**
     * Class name of the status bar
     */
    statusBar = 'p-spreadsheet-status-bar'
}
