import { Injectable } from '@angular/core';
import { style as formbuilder_style } from '@exhaustive-ui/styles/formbuilder';
import { BaseStyle } from '@exhaustive-ui/core/base';

const style = /*css*/ `
    ${formbuilder_style}
`;

const classes = {
    root: ({ instance }) => ['p-formbuilder p-component', { 'p-formbuilder-narrow': instance.narrow() }],
    toolbar: 'p-formbuilder-toolbar',
    viewSwitch: 'p-formbuilder-view-switch',
    toolbarSpacer: 'p-formbuilder-toolbar-spacer',
    redoIcon: 'p-formbuilder-redo-icon',
    paneSwitch: 'p-formbuilder-pane-switch',
    body: 'p-formbuilder-body',
    palette: 'p-formbuilder-palette',
    panelTitle: 'p-formbuilder-panel-title',
    hint: 'p-formbuilder-hint',
    paletteList: 'p-formbuilder-palette-list',
    paletteEntry: 'p-formbuilder-palette-entry',
    paletteItem: 'p-formbuilder-palette-item',
    paletteIcon: 'p-formbuilder-palette-icon',
    canvas: 'p-formbuilder-canvas',
    canvasHeader: 'p-formbuilder-canvas-header',
    step: ({ titled }) => ['p-formbuilder-step', { 'p-formbuilder-step-titled': titled }],
    section: ({ titled }) => ['p-formbuilder-section', { 'p-formbuilder-section-titled': titled }],
    containerHeader: ({ selected }) => ['p-formbuilder-container-header', { 'p-formbuilder-container-selected': selected }],
    containerButton: 'p-formbuilder-container-button',
    fieldList: ({ nested }) => ['p-formbuilder-field-list', { 'p-formbuilder-field-list-nested': nested }],
    fieldItem: ({ selected }) => ['p-formbuilder-field-item', { 'p-formbuilder-field-item-selected': selected }],
    fieldHeader: 'p-formbuilder-field-header',
    fieldButton: 'p-formbuilder-field-button',
    fieldLabel: 'p-formbuilder-field-label',
    fieldMeta: 'p-formbuilder-field-meta',
    fieldActions: 'p-formbuilder-field-actions',
    fieldPreview: 'p-formbuilder-field-preview',
    emptyMessage: 'p-formbuilder-empty-message',
    properties: 'p-formbuilder-properties',
    propertyGrid: ({ columns }) => ['p-formbuilder-property-grid', { 'p-formbuilder-property-grid-columns': columns }],
    propertyHeading: 'p-formbuilder-property-heading',
    switches: 'p-formbuilder-switches',
    switch: 'p-formbuilder-switch',
    optionList: 'p-formbuilder-option-list',
    optionRow: 'p-formbuilder-option-row',
    conditionSwitch: 'p-formbuilder-condition-switch',
    previewView: 'p-formbuilder-preview-view',
    jsonView: 'p-formbuilder-json-view',
    jsonActions: 'p-formbuilder-json-actions',
    importText: 'p-formbuilder-import-text'
};

@Injectable()
export class FormBuilderStyle extends BaseStyle {
    name = 'formbuilder';

    style = style;

    classes = classes;
}

/**
 *
 * FormBuilder is a visual editor of the schemas of FormRenderer.
 *
 * [Live Demo](https://exhaustive-ui.com/formbuilder/)
 *
 * @module formbuilderstyle
 *
 */
export enum FormBuilderClasses {
    /**
     * Class name of the root element
     */
    root = 'p-formbuilder',
    /**
     * Class name of the toolbar
     */
    toolbar = 'p-formbuilder-toolbar',
    /**
     * Class name of the palette
     */
    palette = 'p-formbuilder-palette',
    /**
     * Class name of an item of the palette
     */
    paletteItem = 'p-formbuilder-palette-item',
    /**
     * Class name of the canvas
     */
    canvas = 'p-formbuilder-canvas',
    /**
     * Class name of a list of fields of the canvas
     */
    fieldList = 'p-formbuilder-field-list',
    /**
     * Class name of a field of the canvas
     */
    fieldItem = 'p-formbuilder-field-item',
    /**
     * Class name of the preview of a field of the canvas
     */
    fieldPreview = 'p-formbuilder-field-preview',
    /**
     * Class name of the properties panel
     */
    properties = 'p-formbuilder-properties',
    /**
     * Class name of the empty message of a list of fields
     */
    emptyMessage = 'p-formbuilder-empty-message'
}
