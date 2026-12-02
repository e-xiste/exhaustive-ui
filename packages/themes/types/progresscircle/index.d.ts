/**
 *
 * ProgressCircle Design Tokens
 *
 * @module progresscircle
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace ProgressCircleTokenSections {
    interface Root {
        /**
         * Size of root
         *
         * @designToken progresscircle.size
         */
        size?: string;
        /**
         * Transition duration of root
         *
         * @designToken progresscircle.transition.duration
         */
        transitionDuration?: string;
    }

    interface Sm {
        /**
         * Size of small size
         *
         * @designToken progresscircle.sm.size
         */
        size?: string;
    }

    interface Lg {
        /**
         * Size of large size
         *
         * @designToken progresscircle.lg.size
         */
        size?: string;
    }

    interface Track {
        /**
         * Color of track
         *
         * @designToken progresscircle.track.color
         */
        color?: string;
    }

    interface Indicator {
        /**
         * Color of indicator
         *
         * @designToken progresscircle.indicator.color
         */
        color?: string;
    }

    interface Label {
        /**
         * Color of label
         *
         * @designToken progresscircle.label.color
         */
        color?: string;
        /**
         * Font size of label
         *
         * @designToken progresscircle.label.font.size
         */
        fontSize?: string;
        /**
         * Font weight of label
         *
         * @designToken progresscircle.label.font.weight
         */
        fontWeight?: string;
    }

    interface Secondary {
        /**
         * Color of secondary
         *
         * @designToken progresscircle.secondary.color
         */
        color?: string;
    }

    interface Success {
        /**
         * Color of success
         *
         * @designToken progresscircle.success.color
         */
        color?: string;
    }

    interface Info {
        /**
         * Color of info
         *
         * @designToken progresscircle.info.color
         */
        color?: string;
    }

    interface Warn {
        /**
         * Color of warn
         *
         * @designToken progresscircle.warn.color
         */
        color?: string;
    }

    interface Danger {
        /**
         * Color of danger
         *
         * @designToken progresscircle.danger.color
         */
        color?: string;
    }

    interface Contrast {
        /**
         * Color of contrast
         *
         * @designToken progresscircle.contrast.color
         */
        color?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<ProgressCircleDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _ProgressCircle Design Tokens_
 *
 * @group components
 * @module progresscircle
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface ProgressCircleDesignTokens extends DesignTokens<ProgressCircleDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: ProgressCircleTokenSections.Root;
    /**
     * Used to pass tokens of the small size section
     */
    sm?: ProgressCircleTokenSections.Sm;
    /**
     * Used to pass tokens of the large size section
     */
    lg?: ProgressCircleTokenSections.Lg;
    /**
     * Used to pass tokens of the track section
     */
    track?: ProgressCircleTokenSections.Track;
    /**
     * Used to pass tokens of the indicator section
     */
    indicator?: ProgressCircleTokenSections.Indicator;
    /**
     * Used to pass tokens of the label section
     */
    label?: ProgressCircleTokenSections.Label;
    /**
     * Used to pass tokens of the secondary section
     */
    secondary?: ProgressCircleTokenSections.Secondary;
    /**
     * Used to pass tokens of the success section
     */
    success?: ProgressCircleTokenSections.Success;
    /**
     * Used to pass tokens of the info section
     */
    info?: ProgressCircleTokenSections.Info;
    /**
     * Used to pass tokens of the warn section
     */
    warn?: ProgressCircleTokenSections.Warn;
    /**
     * Used to pass tokens of the danger section
     */
    danger?: ProgressCircleTokenSections.Danger;
    /**
     * Used to pass tokens of the contrast section
     */
    contrast?: ProgressCircleTokenSections.Contrast;
}
