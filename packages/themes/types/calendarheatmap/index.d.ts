/**
 *
 * CalendarHeatmap Design Tokens
 *
 * @module calendarheatmap
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace CalendarHeatmapTokenSections {
    interface Root {
        /**
         * Gap between the calendar and the legend of root
         *
         * @designToken calendarheatmap.gap
         */
        gap?: string;
        /**
         * Font size of the labels and the legend of root
         *
         * @designToken calendarheatmap.font.size
         */
        fontSize?: string;
    }

    interface Axis {
        /**
         * Color of the month and day labels of axis
         *
         * @designToken calendarheatmap.axis.color
         */
        color?: string;
    }

    interface Day {
        /**
         * Border radius of day
         *
         * @designToken calendarheatmap.day.border.radius
         */
        borderRadius?: string;
        /**
         * Background of a day without value
         *
         * @designToken calendarheatmap.day.empty.background
         */
        emptyBackground?: string;
        /**
         * Border color of a day without value
         *
         * @designToken calendarheatmap.day.empty.border.color
         */
        emptyBorderColor?: string;
        /**
         * Border color of a hovered day
         *
         * @designToken calendarheatmap.day.hover.border.color
         */
        hoverBorderColor?: string;
    }

    interface Scale {
        /**
         * Color of the lowest level of scale
         *
         * @designToken calendarheatmap.scale.low.color
         */
        lowColor?: string;
        /**
         * Color of the highest level of scale
         *
         * @designToken calendarheatmap.scale.high.color
         */
        highColor?: string;
    }

    interface FocusRing {
        /**
         * Width of focus ring
         *
         * @designToken calendarheatmap.focus.ring.width
         */
        width?: string;
        /**
         * Color of focus ring
         *
         * @designToken calendarheatmap.focus.ring.color
         */
        color?: string;
    }

    interface Legend {
        /**
         * Gap of legend
         *
         * @designToken calendarheatmap.legend.gap
         */
        gap?: string;
        /**
         * Color of the texts of legend
         *
         * @designToken calendarheatmap.legend.color
         */
        color?: string;
        /**
         * Size of a swatch of legend
         *
         * @designToken calendarheatmap.legend.swatch.size
         */
        swatchSize?: string;
    }

    interface Tooltip {
        /**
         * Background of tooltip
         *
         * @designToken calendarheatmap.tooltip.background
         */
        background?: string;
        /**
         * Color of tooltip
         *
         * @designToken calendarheatmap.tooltip.color
         */
        color?: string;
        /**
         * Padding of tooltip
         *
         * @designToken calendarheatmap.tooltip.padding
         */
        padding?: string;
        /**
         * Border radius of tooltip
         *
         * @designToken calendarheatmap.tooltip.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of tooltip
         *
         * @designToken calendarheatmap.tooltip.shadow
         */
        shadow?: string;
        /**
         * Font size of tooltip
         *
         * @designToken calendarheatmap.tooltip.font.size
         */
        fontSize?: string;
        /**
         * Max width of tooltip
         *
         * @designToken calendarheatmap.tooltip.max.width
         */
        maxWidth?: string;
        /**
         * Gutter of tooltip
         *
         * @designToken calendarheatmap.tooltip.gutter
         */
        gutter?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<CalendarHeatmapDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _CalendarHeatmap Design Tokens_
 *
 * @group components
 * @module calendarheatmap
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface CalendarHeatmapDesignTokens extends DesignTokens<CalendarHeatmapDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: CalendarHeatmapTokenSections.Root;
    /**
     * Used to pass tokens of the axis section
     */
    axis?: CalendarHeatmapTokenSections.Axis;
    /**
     * Used to pass tokens of the day section
     */
    day?: CalendarHeatmapTokenSections.Day;
    /**
     * Used to pass tokens of the scale section
     */
    scale?: CalendarHeatmapTokenSections.Scale;
    /**
     * Used to pass tokens of the focus ring section
     */
    focusRing?: CalendarHeatmapTokenSections.FocusRing;
    /**
     * Used to pass tokens of the legend section
     */
    legend?: CalendarHeatmapTokenSections.Legend;
    /**
     * Used to pass tokens of the tooltip section
     */
    tooltip?: CalendarHeatmapTokenSections.Tooltip;
}
