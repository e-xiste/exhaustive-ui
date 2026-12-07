/**
 *
 * Heatmap Design Tokens
 *
 * @module heatmap
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace HeatmapTokenSections {
    interface Root {
        /**
         * Gap between the grid and the legend of root
         *
         * @designToken heatmap.gap
         */
        gap?: string;
        /**
         * Font size of the axis labels and the legend of root
         *
         * @designToken heatmap.font.size
         */
        fontSize?: string;
    }

    interface Axis {
        /**
         * Color of the labels of axis
         *
         * @designToken heatmap.axis.color
         */
        color?: string;
    }

    interface Cell {
        /**
         * Border radius of cell
         *
         * @designToken heatmap.cell.border.radius
         */
        borderRadius?: string;
        /**
         * Background of an empty cell
         *
         * @designToken heatmap.cell.empty.background
         */
        emptyBackground?: string;
        /**
         * Border color of an empty cell
         *
         * @designToken heatmap.cell.empty.border.color
         */
        emptyBorderColor?: string;
        /**
         * Border color of a hovered cell
         *
         * @designToken heatmap.cell.hover.border.color
         */
        hoverBorderColor?: string;
        /**
         * Color of the value on the lightest levels of cell
         *
         * @designToken heatmap.cell.label.color
         */
        labelColor?: string;
        /**
         * Color of the value on the medium levels of cell
         *
         * @designToken heatmap.cell.label.medium.color
         */
        labelMediumColor?: string;
        /**
         * Color of the value on the strongest levels of cell
         *
         * @designToken heatmap.cell.label.strong.color
         */
        labelStrongColor?: string;
        /**
         * Font size of the value of cell
         *
         * @designToken heatmap.cell.label.font.size
         */
        labelFontSize?: string;
        /**
         * Font weight of the value of cell
         *
         * @designToken heatmap.cell.label.font.weight
         */
        labelFontWeight?: string;
    }

    interface Scale {
        /**
         * Color of the lowest level of a sequential scale
         *
         * @designToken heatmap.scale.low.color
         */
        lowColor?: string;
        /**
         * Color of the highest level of a sequential scale
         *
         * @designToken heatmap.scale.high.color
         */
        highColor?: string;
    }

    interface Diverging {
        /**
         * Color of the lowest level of a diverging scale
         *
         * @designToken heatmap.diverging.negative.color
         */
        negativeColor?: string;
        /**
         * Color of the middle of a diverging scale
         *
         * @designToken heatmap.diverging.middle.color
         */
        middleColor?: string;
        /**
         * Color of the highest level of a diverging scale
         *
         * @designToken heatmap.diverging.positive.color
         */
        positiveColor?: string;
    }

    interface FocusRing {
        /**
         * Width of focus ring
         *
         * @designToken heatmap.focus.ring.width
         */
        width?: string;
        /**
         * Color of focus ring
         *
         * @designToken heatmap.focus.ring.color
         */
        color?: string;
    }

    interface Legend {
        /**
         * Gap of legend
         *
         * @designToken heatmap.legend.gap
         */
        gap?: string;
        /**
         * Color of the texts of legend
         *
         * @designToken heatmap.legend.color
         */
        color?: string;
        /**
         * Width of a swatch of legend
         *
         * @designToken heatmap.legend.swatch.width
         */
        swatchWidth?: string;
        /**
         * Height of a swatch of legend
         *
         * @designToken heatmap.legend.swatch.height
         */
        swatchHeight?: string;
        /**
         * Border radius of a swatch of legend
         *
         * @designToken heatmap.legend.swatch.border.radius
         */
        swatchBorderRadius?: string;
    }

    interface Tooltip {
        /**
         * Background of tooltip
         *
         * @designToken heatmap.tooltip.background
         */
        background?: string;
        /**
         * Color of tooltip
         *
         * @designToken heatmap.tooltip.color
         */
        color?: string;
        /**
         * Padding of tooltip
         *
         * @designToken heatmap.tooltip.padding
         */
        padding?: string;
        /**
         * Border radius of tooltip
         *
         * @designToken heatmap.tooltip.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of tooltip
         *
         * @designToken heatmap.tooltip.shadow
         */
        shadow?: string;
        /**
         * Font size of tooltip
         *
         * @designToken heatmap.tooltip.font.size
         */
        fontSize?: string;
        /**
         * Max width of tooltip
         *
         * @designToken heatmap.tooltip.max.width
         */
        maxWidth?: string;
        /**
         * Gutter of tooltip
         *
         * @designToken heatmap.tooltip.gutter
         */
        gutter?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<HeatmapDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _Heatmap Design Tokens_
 *
 * @group components
 * @module heatmap
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface HeatmapDesignTokens extends DesignTokens<HeatmapDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: HeatmapTokenSections.Root;
    /**
     * Used to pass tokens of the axis section
     */
    axis?: HeatmapTokenSections.Axis;
    /**
     * Used to pass tokens of the cell section
     */
    cell?: HeatmapTokenSections.Cell;
    /**
     * Used to pass tokens of the scale section
     */
    scale?: HeatmapTokenSections.Scale;
    /**
     * Used to pass tokens of the diverging section
     */
    diverging?: HeatmapTokenSections.Diverging;
    /**
     * Used to pass tokens of the focus ring section
     */
    focusRing?: HeatmapTokenSections.FocusRing;
    /**
     * Used to pass tokens of the legend section
     */
    legend?: HeatmapTokenSections.Legend;
    /**
     * Used to pass tokens of the tooltip section
     */
    tooltip?: HeatmapTokenSections.Tooltip;
}
