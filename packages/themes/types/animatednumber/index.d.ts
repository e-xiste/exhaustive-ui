/**
 *
 * AnimatedNumber Design Tokens
 *
 * @module animatednumber
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace AnimatedNumberTokenSections {
    interface Root {
        /**
         * Transition duration of root
         *
         * @designToken animatednumber.transition.duration
         */
        transitionDuration?: string;
    }

    interface Digit {
        /**
         * Mask size of digit
         *
         * @designToken animatednumber.digit.mask.size
         */
        maskSize?: string;
    }

    interface Up {
        /**
         * Color of up
         *
         * @designToken animatednumber.up.color
         */
        color?: string;
    }

    interface Down {
        /**
         * Color of down
         *
         * @designToken animatednumber.down.color
         */
        color?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<AnimatedNumberDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _AnimatedNumber Design Tokens_
 *
 * @group components
 * @module animatednumber
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface AnimatedNumberDesignTokens extends DesignTokens<AnimatedNumberDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: AnimatedNumberTokenSections.Root;
    /**
     * Used to pass tokens of the digit section
     */
    digit?: AnimatedNumberTokenSections.Digit;
    /**
     * Used to pass tokens of the up section
     */
    up?: AnimatedNumberTokenSections.Up;
    /**
     * Used to pass tokens of the down section
     */
    down?: AnimatedNumberTokenSections.Down;
}
