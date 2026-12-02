/**
 *
 * SpeechToTextButton Design Tokens
 *
 * @module speechtotextbutton
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace SpeechToTextButtonTokenSections {
    interface Root {
        /**
         * Transition duration of root
         *
         * @designToken speechtotextbutton.transition.duration
         */
        transitionDuration?: string;
    }

    interface Icon {
        /**
         * Size of icon
         *
         * @designToken speechtotextbutton.icon.size
         */
        size?: string;
        /**
         * Size of icon in a small button
         *
         * @designToken speechtotextbutton.icon.sm.size
         */
        smSize?: string;
        /**
         * Size of icon in a large button
         *
         * @designToken speechtotextbutton.icon.lg.size
         */
        lgSize?: string;
        /**
         * Error color of icon, in text and outlined buttons
         *
         * @designToken speechtotextbutton.icon.error.color
         */
        errorColor?: string;
    }

    interface Pulse {
        /**
         * Size of pulse, the ring around the button while listening
         *
         * @designToken speechtotextbutton.pulse.size
         */
        size?: string;
        /**
         * Duration of pulse
         *
         * @designToken speechtotextbutton.pulse.duration
         */
        duration?: string;
        /**
         * Color of pulse
         *
         * @designToken speechtotextbutton.pulse.color
         */
        color?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<SpeechToTextButtonDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _SpeechToTextButton Design Tokens_
 *
 * @group components
 * @module speechtotextbutton
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface SpeechToTextButtonDesignTokens extends DesignTokens<SpeechToTextButtonDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: SpeechToTextButtonTokenSections.Root;
    /**
     * Used to pass tokens of the icon section
     */
    icon?: SpeechToTextButtonTokenSections.Icon;
    /**
     * Used to pass tokens of the pulse section
     */
    pulse?: SpeechToTextButtonTokenSections.Pulse;
}
