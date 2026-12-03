import { Injectable } from '@angular/core';
import { style as smarttextarea_style } from '@exhaustive-ui/styles/smarttextarea';
import { BaseStyle } from '@exhaustive-ui/core/base';

const style = /*css*/ `
${smarttextarea_style}

/* For Exhaustive */
p-smart-textarea.ng-invalid.ng-dirty .p-smarttextarea-input,
p-smarttextarea.ng-invalid.ng-dirty .p-smarttextarea-input {
    border-color: dt('textarea.invalid.border.color');
}
`;

const classes = {
    root: ({ instance }) => [
        'p-smarttextarea p-component p-inputwrapper',
        {
            'p-invalid': instance.$invalid(),
            'p-disabled': instance.$disabled(),
            'p-inputwrapper-filled': instance.$filled(),
            'p-inputwrapper-focus': instance.focused() && !instance.$disabled(),
            'p-smarttextarea-suggesting': !!instance.suggestion(),
            'p-smarttextarea-fluid': instance.hasFluid
        }
    ],
    pcTextarea: 'p-smarttextarea-input',
    mirror: 'p-smarttextarea-mirror',
    typed: 'p-smarttextarea-typed',
    suggestion: 'p-smarttextarea-suggestion',
    key: 'p-smarttextarea-key'
};

const inlineStyles = {
    root: { position: 'relative' }
};

@Injectable()
export class SmartTextareaStyle extends BaseStyle {
    name = 'smarttextarea';

    style = style;

    classes = classes;

    inlineStyles = inlineStyles;
}

/**
 *
 * SmartTextarea suggests the end of the sentence being typed as ghost text, accepted with Tab.
 *
 * [Live Demo](https://exhaustive-ui.com/smarttextarea/)
 *
 * @module smarttextareastyle
 *
 */
export enum SmartTextareaClasses {
    /**
     * Class name of the root element
     */
    root = 'p-smarttextarea',
    /**
     * Class name of the root element while a suggestion is shown
     */
    suggesting = 'p-smarttextarea-suggesting',
    /**
     * Class name of the root element when fluid
     */
    fluid = 'p-smarttextarea-fluid',
    /**
     * Class name of the textarea element
     */
    input = 'p-smarttextarea-input',
    /**
     * Class name of the mirror element laid over the textarea
     */
    mirror = 'p-smarttextarea-mirror',
    /**
     * Class name of the copies of the typed text in the mirror, transparent
     */
    typed = 'p-smarttextarea-typed',
    /**
     * Class name of the suggestion, the ghost text
     */
    suggestion = 'p-smarttextarea-suggestion',
    /**
     * Class name of the accept key shown after the suggestion
     */
    key = 'p-smarttextarea-key'
}

export interface SmartTextareaStyle extends BaseStyle {}
