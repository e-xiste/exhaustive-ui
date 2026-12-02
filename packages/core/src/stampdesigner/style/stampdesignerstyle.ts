import { Injectable } from '@angular/core';
import { style as stampdesigner_style } from '@exhaustive-ui/styles/stampdesigner';
import { BaseStyle } from '@exhaustive-ui/core/base';

const stampClasses = {
    root: 'p-stamp p-component',
    svg: 'p-stamp-svg'
};

const classes = {
    root: ({ instance }) => [
        'p-stampdesigner p-component',
        {
            'p-stampdesigner-fluid': instance.hasFluid,
            'p-stampdesigner-sm': instance.size() === 'small',
            'p-stampdesigner-lg': instance.size() === 'large',
            'p-stampdesigner-invalid': instance.$invalid(),
            'p-stampdesigner-disabled': instance.$disabled()
        }
    ],
    content: 'p-stampdesigner-content',
    form: 'p-stampdesigner-form',
    section: 'p-stampdesigner-section',
    legend: 'p-stampdesigner-legend',
    field: 'p-stampdesigner-field',
    row: 'p-stampdesigner-row',
    switchField: 'p-stampdesigner-switch-field',
    sliderField: 'p-stampdesigner-slider-field',
    sliderValue: 'p-stampdesigner-slider-value',
    label: 'p-stampdesigner-label',
    hint: 'p-stampdesigner-hint',
    templates: 'p-stampdesigner-templates',
    templateButton: 'p-stampdesigner-template-button',
    lineList: 'p-stampdesigner-line-list',
    lineItem: 'p-stampdesigner-line-item',
    lineLabel: 'p-stampdesigner-line-label',
    lineInput: 'p-stampdesigner-line-input',
    lineButton: ({ action }) => ['p-stampdesigner-line-button', `p-stampdesigner-line-${action}`],
    lineButtonIcon: 'p-stampdesigner-line-button-icon',
    addButton: 'p-stampdesigner-add-button',
    swatches: 'p-stampdesigner-swatches',
    swatch: ({ ink }) => ['p-stampdesigner-swatch', `p-stampdesigner-swatch-${ink}`],
    aside: 'p-stampdesigner-aside',
    preview: 'p-stampdesigner-preview',
    exports: 'p-stampdesigner-exports',
    exportButton: 'p-stampdesigner-export-button'
};

/**
 * Styles of the Stamp component, shared with StampDesigner.
 */
@Injectable()
export class StampStyle extends BaseStyle {
    name = 'stampdesigner';

    style = stampdesigner_style;

    classes = stampClasses;
}

@Injectable()
export class StampDesignerStyle extends BaseStyle {
    name = 'stampdesigner';

    style = stampdesigner_style;

    classes = classes;
}

/**
 *
 * StampDesigner is an editor of rubber stamps with a live SVG preview; Stamp draws a stamp from its description.
 *
 * [Live Demo](https://exhaustive-ui.com/stampdesigner/)
 *
 * @module stampdesignerstyle
 *
 */
export enum StampDesignerClasses {
    /**
     * Class name of the root element
     */
    root = 'p-stampdesigner',
    /**
     * Class name of the element that lays out the form and the preview
     */
    content = 'p-stampdesigner-content',
    /**
     * Class name of the form
     */
    form = 'p-stampdesigner-form',
    /**
     * Class name of a group of fields
     */
    section = 'p-stampdesigner-section',
    /**
     * Class name of the legend of a group of fields
     */
    legend = 'p-stampdesigner-legend',
    /**
     * Class name of a field
     */
    field = 'p-stampdesigner-field',
    /**
     * Class name of the label of a field
     */
    label = 'p-stampdesigner-label',
    /**
     * Class name of the list of the templates
     */
    templates = 'p-stampdesigner-templates',
    /**
     * Class name of the list of the centre lines
     */
    lineList = 'p-stampdesigner-line-list',
    /**
     * Class name of a centre line
     */
    lineItem = 'p-stampdesigner-line-item',
    /**
     * Class name of the buttons of a centre line
     */
    lineButton = 'p-stampdesigner-line-button',
    /**
     * Class name of the add line button
     */
    addButton = 'p-stampdesigner-add-button',
    /**
     * Class name of the group of the ink colors
     */
    swatches = 'p-stampdesigner-swatches',
    /**
     * Class name of an ink color
     */
    swatch = 'p-stampdesigner-swatch',
    /**
     * Class name of the column of the preview
     */
    aside = 'p-stampdesigner-aside',
    /**
     * Class name of the preview
     */
    preview = 'p-stampdesigner-preview',
    /**
     * Class name of the group of the export buttons
     */
    exports = 'p-stampdesigner-exports',
    /**
     * Class name of an export button
     */
    exportButton = 'p-stampdesigner-export-button',
    /**
     * Class name of the root element of Stamp
     */
    stamp = 'p-stamp',
    /**
     * Class name of the SVG element of Stamp
     */
    stampSvg = 'p-stamp-svg'
}

export interface StampStyle extends BaseStyle {}

export interface StampDesignerStyle extends BaseStyle {}
