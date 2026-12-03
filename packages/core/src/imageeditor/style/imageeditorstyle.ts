import { Injectable } from '@angular/core';
import { style as imageeditor_style } from '@exhaustive-ui/styles/imageeditor';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-imageeditor p-component',
        {
            'p-imageeditor-loaded': instance.status() === 'loaded',
            'p-imageeditor-disabled': instance.disabled(),
            'p-imageeditor-with-panel': !!instance.tool() && instance.status() === 'loaded',
            'p-imageeditor-dragover': instance.dragOver(),
            'p-imageeditor-annotating': instance.tool() === 'annotate'
        }
    ],
    toolbar: 'p-imageeditor-toolbar',
    toolbarButton: ({ instance, item }) => [
        'p-imageeditor-toolbar-button',
        {
            'p-imageeditor-toolbar-button-active': item.kind === 'tool' && instance.tool() === item.id,
            'p-disabled': instance.isItemDisabled(item.id)
        }
    ],
    toolbarSeparator: 'p-imageeditor-toolbar-separator',
    zoomLevel: 'p-imageeditor-zoom-level',
    icon: 'p-imageeditor-icon',
    body: 'p-imageeditor-body',
    stage: 'p-imageeditor-stage',
    canvas: 'p-imageeditor-canvas',
    cropper: 'p-imageeditor-cropper',
    loading: 'p-imageeditor-message p-imageeditor-loading',
    error: 'p-imageeditor-message p-imageeditor-error',
    empty: 'p-imageeditor-message p-imageeditor-empty',
    messageIcon: 'p-imageeditor-message-icon',
    emptyIcon: 'p-imageeditor-empty-icon',
    panel: 'p-imageeditor-panel',
    panelHeader: 'p-imageeditor-panel-header',
    panelTitle: 'p-imageeditor-panel-title',
    panelContent: 'p-imageeditor-panel-content',
    section: 'p-imageeditor-section',
    sliderHeader: 'p-imageeditor-slider-header',
    label: 'p-imageeditor-label',
    value: 'p-imageeditor-value',
    hint: 'p-imageeditor-hint',
    button: ({ primary }) => ['p-imageeditor-button', { 'p-imageeditor-button-primary': primary }],
    iconButton: 'p-imageeditor-icon-button',
    actions: 'p-imageeditor-actions',
    buttonGrid: 'p-imageeditor-button-grid',
    fieldRow: 'p-imageeditor-field-row',
    switchField: 'p-imageeditor-switch-field',
    options: ({ icons }) => ['p-imageeditor-options', { 'p-imageeditor-options-icons': icons }],
    option: ({ checked, icon }) => ['p-imageeditor-option', { 'p-imageeditor-option-checked': checked, 'p-imageeditor-option-icon': icon }],
    filters: 'p-imageeditor-filters',
    filter: ({ checked }) => ['p-imageeditor-filter', { 'p-imageeditor-filter-checked': checked }],
    filterThumb: 'p-imageeditor-filter-thumb',
    textInput: 'p-imageeditor-text-input',
    layers: 'p-imageeditor-layers',
    layer: ({ selected }) => ['p-imageeditor-layer', { 'p-imageeditor-layer-selected': selected }],
    layerButton: 'p-imageeditor-layer-button'
};

@Injectable()
export class ImageEditorStyle extends BaseStyle {
    name = 'imageeditor';

    style = imageeditor_style;

    classes = classes;
}

/**
 *
 * ImageEditor edits an image in the browser: crop, rotate, flip, resize, adjustments, filters and annotations, with undo and redo.
 *
 * [Live Demo](https://exhaustive-ui.com/imageeditor/)
 *
 * @module imageeditorstyle
 *
 */
export enum ImageEditorClasses {
    /**
     * Class name of the root element
     */
    root = 'p-imageeditor',
    /**
     * Class name of the toolbar
     */
    toolbar = 'p-imageeditor-toolbar',
    /**
     * Class name of a toolbar button
     */
    toolbarButton = 'p-imageeditor-toolbar-button',
    /**
     * Class name of a toolbar separator
     */
    toolbarSeparator = 'p-imageeditor-toolbar-separator',
    /**
     * Class name of the zoom level
     */
    zoomLevel = 'p-imageeditor-zoom-level',
    /**
     * Class name of the area below the toolbar
     */
    body = 'p-imageeditor-body',
    /**
     * Class name of the stage
     */
    stage = 'p-imageeditor-stage',
    /**
     * Class name of the canvas
     */
    canvas = 'p-imageeditor-canvas',
    /**
     * Class name of the cropper of the crop tool
     */
    cropper = 'p-imageeditor-cropper',
    /**
     * Class name of the tool panel
     */
    panel = 'p-imageeditor-panel',
    /**
     * Class name of the header of the tool panel
     */
    panelHeader = 'p-imageeditor-panel-header',
    /**
     * Class name of the title of the tool panel
     */
    panelTitle = 'p-imageeditor-panel-title',
    /**
     * Class name of the content of the tool panel
     */
    panelContent = 'p-imageeditor-panel-content',
    /**
     * Class name of a group of fields
     */
    section = 'p-imageeditor-section',
    /**
     * Class name of a label
     */
    label = 'p-imageeditor-label',
    /**
     * Class name of a button of the tool panel
     */
    button = 'p-imageeditor-button',
    /**
     * Class name of a choice of a group
     */
    option = 'p-imageeditor-option',
    /**
     * Class name of a filter preset
     */
    filter = 'p-imageeditor-filter',
    /**
     * Class name of the list of annotations
     */
    layers = 'p-imageeditor-layers',
    /**
     * Class name of an item of the list of annotations
     */
    layer = 'p-imageeditor-layer',
    /**
     * Class name of the loading message
     */
    loading = 'p-imageeditor-loading',
    /**
     * Class name of the error message
     */
    error = 'p-imageeditor-error',
    /**
     * Class name of the message shown without an image
     */
    empty = 'p-imageeditor-empty'
}

export interface ImageEditorStyle extends BaseStyle {}
