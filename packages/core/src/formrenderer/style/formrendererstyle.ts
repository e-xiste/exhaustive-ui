import { Injectable } from '@angular/core';
import { style as formrenderer_style } from '@exhaustive-ui/styles/formrenderer';
import { BaseStyle } from '@exhaustive-ui/core/base';

const style = /*css*/ `
    ${formrenderer_style}
`;

const classes = {
    root: ({ instance }) => [
        'p-formrenderer p-component',
        {
            'p-disabled': instance.disabled(),
            'p-formrenderer-sm': instance.size() === 'small',
            'p-formrenderer-lg': instance.size() === 'large'
        }
    ],
    form: 'p-formrenderer-form',
    title: 'p-formrenderer-title',
    description: 'p-formrenderer-description',
    errorSummary: 'p-formrenderer-error-summary',
    errorSummaryTitle: 'p-formrenderer-error-summary-title',
    errorSummaryList: 'p-formrenderer-error-summary-list',
    errorSummaryLink: 'p-formrenderer-error-summary-link',
    stepTitle: 'p-formrenderer-step-title',
    section: 'p-formrenderer-section',
    sectionPlain: 'p-formrenderer-section-plain',
    legend: 'p-formrenderer-legend',
    sectionDescription: 'p-formrenderer-section-description',
    grid: 'p-formrenderer-grid',
    field: ({ inline }) => ['p-formrenderer-field', { 'p-formrenderer-field-inline': inline }],
    group: 'p-formrenderer-group',
    arrayItem: 'p-formrenderer-array-item',
    arrayItemLegend: 'p-formrenderer-array-item-legend',
    removeButton: 'p-formrenderer-remove-button',
    groupError: 'p-formrenderer-group-error',
    options: ({ inline }) => ['p-formrenderer-options', { 'p-formrenderer-options-inline': inline }],
    option: 'p-formrenderer-option',
    inlineControl: 'p-formrenderer-inline-control',
    inlineLabel: 'p-formrenderer-inline-label',
    required: 'p-formrenderer-required',
    sliderControl: 'p-formrenderer-slider-control',
    sliderValue: 'p-formrenderer-slider-value',
    actions: 'p-formrenderer-actions',
    actionsSpacer: 'p-formrenderer-actions-spacer'
};

@Injectable()
export class FormRendererStyle extends BaseStyle {
    name = 'formrenderer';

    style = style;

    classes = classes;
}

/**
 *
 * FormRenderer renders a form from a plain JSON schema with the controls of the library.
 *
 * [Live Demo](https://exhaustive-ui.com/formrenderer/)
 *
 * @module formrendererstyle
 *
 */
export enum FormRendererClasses {
    /**
     * Class name of the root element
     */
    root = 'p-formrenderer',
    /**
     * Class name of the form element
     */
    form = 'p-formrenderer-form',
    /**
     * Class name of the title
     */
    title = 'p-formrenderer-title',
    /**
     * Class name of the description
     */
    description = 'p-formrenderer-description',
    /**
     * Class name of the error summary
     */
    errorSummary = 'p-formrenderer-error-summary',
    /**
     * Class name of the title of the error summary
     */
    errorSummaryTitle = 'p-formrenderer-error-summary-title',
    /**
     * Class name of the list of the error summary
     */
    errorSummaryList = 'p-formrenderer-error-summary-list',
    /**
     * Class name of the title of a step
     */
    stepTitle = 'p-formrenderer-step-title',
    /**
     * Class name of a section with a title
     */
    section = 'p-formrenderer-section',
    /**
     * Class name of a section without a title
     */
    sectionPlain = 'p-formrenderer-section-plain',
    /**
     * Class name of a legend
     */
    legend = 'p-formrenderer-legend',
    /**
     * Class name of the grid of fields
     */
    grid = 'p-formrenderer-grid',
    /**
     * Class name of the cell of a field
     */
    field = 'p-formrenderer-field',
    /**
     * Class name of a group and a repeatable group
     */
    group = 'p-formrenderer-group',
    /**
     * Class name of an item of a repeatable group
     */
    arrayItem = 'p-formrenderer-array-item',
    /**
     * Class name of the error of a repeatable group
     */
    groupError = 'p-formrenderer-group-error',
    /**
     * Class name of the options of a radio field
     */
    options = 'p-formrenderer-options',
    /**
     * Class name of the container of the buttons
     */
    actions = 'p-formrenderer-actions'
}
