import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/formfield';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-formfield p-component',
        {
            'p-formfield-horizontal': instance.layout() === 'horizontal',
            'p-formfield-invalid': instance.$invalid(),
            'p-formfield-disabled': instance.$disabled(),
            'p-formfield-sm': instance.size() === 'small',
            'p-formfield-lg': instance.size() === 'large'
        }
    ],
    labelContainer: 'p-formfield-label-container',
    label: 'p-formfield-label',
    required: 'p-formfield-required',
    optional: 'p-formfield-optional',
    content: 'p-formfield-content',
    control: 'p-formfield-control',
    footer: 'p-formfield-footer',
    messages: 'p-formfield-messages',
    hint: 'p-formfield-hint',
    error: 'p-formfield-error',
    errorMessage: 'p-formfield-error-message',
    errorIcon: 'p-formfield-error-icon',
    counter: ({ instance }) => [
        'p-formfield-counter',
        {
            'p-formfield-counter-over': instance.$maxLength() !== undefined && instance.valueLength() > instance.$maxLength()
        }
    ]
};

@Injectable()
export class FormFieldStyle extends BaseStyle {
    name = 'formfield';

    style = style;

    classes = classes;
}

/**
 *
 * FormField gives a control a label, a hint and error messages wired for assistive technologies.
 *
 * [Live Demo](https://exhaustive-ui.com/formfield/)
 *
 * @module formfieldstyle
 *
 */
export enum FormFieldClasses {
    /**
     * Class name of the root element
     */
    root = 'p-formfield',
    /**
     * Class name of the root element in the horizontal layout
     */
    horizontal = 'p-formfield-horizontal',
    /**
     * Class name of the root element while an error is shown
     */
    invalid = 'p-formfield-invalid',
    /**
     * Class name of the root element when the control is disabled
     */
    disabled = 'p-formfield-disabled',
    /**
     * Class name of the element that holds the label
     */
    labelContainer = 'p-formfield-label-container',
    /**
     * Class name of the label element
     */
    label = 'p-formfield-label',
    /**
     * Class name of the required asterisk
     */
    required = 'p-formfield-required',
    /**
     * Class name of the optional text
     */
    optional = 'p-formfield-optional',
    /**
     * Class name of the element that holds the control and the messages
     */
    content = 'p-formfield-content',
    /**
     * Class name of the element that holds the projected control
     */
    control = 'p-formfield-control',
    /**
     * Class name of the element under the control
     */
    footer = 'p-formfield-footer',
    /**
     * Class name of the element that holds the hints and the errors
     */
    messages = 'p-formfield-messages',
    /**
     * Class name of the hint element
     */
    hint = 'p-formfield-hint',
    /**
     * Class name of the error region
     */
    error = 'p-formfield-error',
    /**
     * Class name of an error message
     */
    errorMessage = 'p-formfield-error-message',
    /**
     * Class name of the icon of an error message
     */
    errorIcon = 'p-formfield-error-icon',
    /**
     * Class name of the character counter
     */
    counter = 'p-formfield-counter',
    /**
     * Class name of the character counter beyond the limit
     */
    counterOver = 'p-formfield-counter-over'
}

export interface FormFieldStyle extends BaseStyle {}
