import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/animatednumber';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-animatednumber p-component',
        {
            'p-animatednumber-colored': instance.trendColors(),
            'p-animatednumber-up': instance.direction() === 'up',
            'p-animatednumber-down': instance.direction() === 'down'
        }
    ],
    hiddenValue: 'p-animatednumber-hidden-value',
    prefix: 'p-animatednumber-prefix',
    number: 'p-animatednumber-number',
    digit: 'p-animatednumber-digit',
    symbol: 'p-animatednumber-symbol',
    suffix: 'p-animatednumber-suffix'
};

@Injectable()
export class AnimatedNumberStyle extends BaseStyle {
    name = 'animatednumber';

    style = style;

    classes = classes;
}

/**
 *
 * AnimatedNumber displays a formatted number and animates its changes, each digit rolling to its new value.
 *
 * [Live Demo](https://exhaustive-ui.com/animatednumber/)
 *
 * @module animatednumberstyle
 *
 */
export enum AnimatedNumberClasses {
    /**
     * Class name of the root element
     */
    root = 'p-animatednumber',
    /**
     * Class name of the visually hidden text read by screen readers
     */
    hiddenValue = 'p-animatednumber-hidden-value',
    /**
     * Class name of the prefix
     */
    prefix = 'p-animatednumber-prefix',
    /**
     * Class name of the element that holds the animated digits and symbols
     */
    number = 'p-animatednumber-number',
    /**
     * Class name of a digit column
     */
    digit = 'p-animatednumber-digit',
    /**
     * Class name of a symbol
     */
    symbol = 'p-animatednumber-symbol',
    /**
     * Class name of the suffix
     */
    suffix = 'p-animatednumber-suffix'
}

export interface AnimatedNumberStyle extends BaseStyle {}
