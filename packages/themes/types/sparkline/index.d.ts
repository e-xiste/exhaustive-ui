/**
 *
 * Sparkline Design Tokens
 *
 * @module sparkline
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace SparklineTokenSections {
    interface Root {
        /**
         * Color of the line, the area and the positive bars of root
         *
         * @designToken sparkline.color
         */
        color?: string;
        /**
         * Color of the negative bars and the losses of root
         *
         * @designToken sparkline.negative.color
         */
        negativeColor?: string;
        /**
         * Padding of root
         *
         * @designToken sparkline.padding
         */
        padding?: string;
        /**
         * Border radius of root
         *
         * @designToken sparkline.border.radius
         */
        borderRadius?: string;
    }

    interface FocusRing {
        /**
         * Width of focus ring
         *
         * @designToken sparkline.focus.ring.width
         */
        width?: string;
        /**
         * Style of focus ring
         *
         * @designToken sparkline.focus.ring.style
         */
        style?: string;
        /**
         * Color of focus ring
         *
         * @designToken sparkline.focus.ring.color
         */
        color?: string;
        /**
         * Offset of focus ring
         *
         * @designToken sparkline.focus.ring.offset
         */
        offset?: string;
        /**
         * Shadow of focus ring
         *
         * @designToken sparkline.focus.ring.shadow
         */
        shadow?: string;
    }

    interface Line {
        /**
         * Width of line
         *
         * @designToken sparkline.line.width
         */
        width?: string;
    }

    interface Area {
        /**
         * Opacity of area
         *
         * @designToken sparkline.area.opacity
         */
        opacity?: string;
    }

    interface Bar {
        /**
         * Opacity of the other bars while one is active, of bar
         *
         * @designToken sparkline.bar.inactive.opacity
         */
        inactiveOpacity?: string;
    }

    interface Baseline {
        /**
         * Color of baseline
         *
         * @designToken sparkline.baseline.color
         */
        color?: string;
    }

    interface ReferenceLine {
        /**
         * Color of reference line
         *
         * @designToken sparkline.reference.line.color
         */
        color?: string;
        /**
         * Width of reference line
         *
         * @designToken sparkline.reference.line.width
         */
        width?: string;
    }

    interface Target {
        /**
         * Color of target
         *
         * @designToken sparkline.target.color
         */
        color?: string;
        /**
         * Width of target
         *
         * @designToken sparkline.target.width
         */
        width?: string;
    }

    interface Range {
        /**
         * Background of the first band of range
         *
         * @designToken sparkline.range.first.background
         */
        firstBackground?: string;
        /**
         * Background of the second band of range
         *
         * @designToken sparkline.range.second.background
         */
        secondBackground?: string;
        /**
         * Background of the third band of range
         *
         * @designToken sparkline.range.third.background
         */
        thirdBackground?: string;
    }

    interface Marker {
        /**
         * Color of marker
         *
         * @designToken sparkline.marker.color
         */
        color?: string;
        /**
         * Size of marker
         *
         * @designToken sparkline.marker.size
         */
        size?: string;
        /**
         * Color of the lowest value of marker
         *
         * @designToken sparkline.marker.min.color
         */
        minColor?: string;
        /**
         * Color of the highest value of marker
         *
         * @designToken sparkline.marker.max.color
         */
        maxColor?: string;
    }

    interface ActiveMarker {
        /**
         * Size of active marker
         *
         * @designToken sparkline.active.marker.size
         */
        size?: string;
    }

    interface Tooltip {
        /**
         * Background of tooltip
         *
         * @designToken sparkline.tooltip.background
         */
        background?: string;
        /**
         * Color of tooltip
         *
         * @designToken sparkline.tooltip.color
         */
        color?: string;
        /**
         * Padding of tooltip
         *
         * @designToken sparkline.tooltip.padding
         */
        padding?: string;
        /**
         * Border radius of tooltip
         *
         * @designToken sparkline.tooltip.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of tooltip
         *
         * @designToken sparkline.tooltip.shadow
         */
        shadow?: string;
        /**
         * Font size of tooltip
         *
         * @designToken sparkline.tooltip.font.size
         */
        fontSize?: string;
        /**
         * Max width of tooltip
         *
         * @designToken sparkline.tooltip.max.width
         */
        maxWidth?: string;
        /**
         * Gutter of tooltip
         *
         * @designToken sparkline.tooltip.gutter
         */
        gutter?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<SparklineDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _Sparkline Design Tokens_
 *
 * @group components
 * @module sparkline
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface SparklineDesignTokens extends DesignTokens<SparklineDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: SparklineTokenSections.Root;
    /**
     * Used to pass tokens of the focus ring section
     */
    focusRing?: SparklineTokenSections.FocusRing;
    /**
     * Used to pass tokens of the line section
     */
    line?: SparklineTokenSections.Line;
    /**
     * Used to pass tokens of the area section
     */
    area?: SparklineTokenSections.Area;
    /**
     * Used to pass tokens of the bar section
     */
    bar?: SparklineTokenSections.Bar;
    /**
     * Used to pass tokens of the baseline section
     */
    baseline?: SparklineTokenSections.Baseline;
    /**
     * Used to pass tokens of the reference line section
     */
    referenceLine?: SparklineTokenSections.ReferenceLine;
    /**
     * Used to pass tokens of the target section
     */
    target?: SparklineTokenSections.Target;
    /**
     * Used to pass tokens of the range section
     */
    range?: SparklineTokenSections.Range;
    /**
     * Used to pass tokens of the marker section
     */
    marker?: SparklineTokenSections.Marker;
    /**
     * Used to pass tokens of the active marker section
     */
    activeMarker?: SparklineTokenSections.ActiveMarker;
    /**
     * Used to pass tokens of the tooltip section
     */
    tooltip?: SparklineTokenSections.Tooltip;
}
