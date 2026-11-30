/**
 *
 * CopyButton Design Tokens
 *
 * @module copybutton
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace CopyButtonTokenSections {
    interface Root {
        /**
         * Transition duration of root
         *
         * @designToken copybutton.transition.duration
         */
        transitionDuration?: string;
    }

    interface Icon {
        /**
         * Size of icon
         *
         * @designToken copybutton.icon.size
         */
        size?: string;
        /**
         * Size of icon in a small button
         *
         * @designToken copybutton.icon.sm.size
         */
        smSize?: string;
        /**
         * Size of icon in a large button
         *
         * @designToken copybutton.icon.lg.size
         */
        lgSize?: string;
        /**
         * Copied color of icon, in text and outlined buttons
         *
         * @designToken copybutton.icon.copied.color
         */
        copiedColor?: string;
        /**
         * Failed color of icon, in text and outlined buttons
         *
         * @designToken copybutton.icon.failed.color
         */
        failedColor?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<CopyButtonDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _CopyButton Design Tokens_
 *
 * @group components
 * @module copybutton
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface CopyButtonDesignTokens extends DesignTokens<CopyButtonDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: CopyButtonTokenSections.Root;
    /**
     * Used to pass tokens of the icon section
     */
    icon?: CopyButtonTokenSections.Icon;
}
