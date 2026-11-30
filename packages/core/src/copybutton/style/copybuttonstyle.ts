import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/copybutton';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-copybutton p-component',
        {
            'p-copybutton-copied': instance.state() === 'copied',
            'p-copybutton-failed': instance.state() === 'failed'
        }
    ],
    tooltipTarget: 'p-copybutton-tooltip-target',
    button: 'p-copybutton-button',
    icon: 'p-copybutton-icon'
};

@Injectable()
export class CopyButtonStyle extends BaseStyle {
    name = 'copybutton';

    style = style;

    classes = classes;
}

/**
 *
 * CopyButton copies a value, the result of a function or the text of a target element to the clipboard, with a check icon and an announcement as feedback.
 *
 * [Live Demo](https://exhaustive-ui.com/copybutton/)
 *
 * @module copybuttonstyle
 *
 */
export enum CopyButtonClasses {
    /**
     * Class name of the root element
     */
    root = 'p-copybutton',
    /**
     * Class name of the root element after a copy
     */
    copied = 'p-copybutton-copied',
    /**
     * Class name of the root element after a failed copy
     */
    failed = 'p-copybutton-failed',
    /**
     * Class name of the element that holds the button when tooltip is enabled
     */
    tooltipTarget = 'p-copybutton-tooltip-target',
    /**
     * Class name of the button element
     */
    button = 'p-copybutton-button',
    /**
     * Class name of the icon element
     */
    icon = 'p-copybutton-icon'
}

export interface CopyButtonStyle extends BaseStyle {}
