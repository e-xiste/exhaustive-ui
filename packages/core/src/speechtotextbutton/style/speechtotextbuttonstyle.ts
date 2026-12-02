import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/speechtotextbutton';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-speechtotextbutton p-component',
        {
            'p-speechtotextbutton-listening': instance.state() === 'listening',
            'p-speechtotextbutton-error': instance.state() === 'error',
            'p-speechtotextbutton-unsupported': !instance.isSupported()
        }
    ],
    tooltipTarget: 'p-speechtotextbutton-tooltip-target',
    button: 'p-speechtotextbutton-button',
    icon: 'p-speechtotextbutton-icon'
};

@Injectable()
export class SpeechToTextButtonStyle extends BaseStyle {
    name = 'speechtotextbutton';

    style = style;

    classes = classes;
}

/**
 *
 * SpeechToTextButton dictates text with the speech recognition of the browser or a custom engine, into an input, a textarea or a model.
 *
 * [Live Demo](https://exhaustive-ui.com/speechtotextbutton/)
 *
 * @module speechtotextbuttonstyle
 *
 */
export enum SpeechToTextButtonClasses {
    /**
     * Class name of the root element
     */
    root = 'p-speechtotextbutton',
    /**
     * Class name of the root element while listening
     */
    listening = 'p-speechtotextbutton-listening',
    /**
     * Class name of the root element after an error
     */
    error = 'p-speechtotextbutton-error',
    /**
     * Class name of the root element when speech recognition is not supported
     */
    unsupported = 'p-speechtotextbutton-unsupported',
    /**
     * Class name of the element that holds the button when a tooltip is shown
     */
    tooltipTarget = 'p-speechtotextbutton-tooltip-target',
    /**
     * Class name of the button element
     */
    button = 'p-speechtotextbutton-button',
    /**
     * Class name of the icon element
     */
    icon = 'p-speechtotextbutton-icon'
}

export interface SpeechToTextButtonStyle extends BaseStyle {}
