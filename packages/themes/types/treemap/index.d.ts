/**
 *
 * Treemap Design Tokens
 *
 * @module treemap
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace TreemapTokenSections {
    interface Root {
        /**
         * Height of the tiles area, of root
         *
         * @designToken treemap.height
         */
        height?: string;
        /**
         * Gap between the breadcrumb and the tiles, of root
         *
         * @designToken treemap.gap
         */
        gap?: string;
        /**
         * Background of root, visible between the tiles
         *
         * @designToken treemap.background
         */
        background?: string;
        /**
         * Border radius of root
         *
         * @designToken treemap.border.radius
         */
        borderRadius?: string;
        /**
         * Color of root
         *
         * @designToken treemap.color
         */
        color?: string;
        /**
         * Duration of the drill transitions, of root
         *
         * @designToken treemap.transition.duration
         */
        transitionDuration?: string;
    }

    interface Breadcrumb {
        /**
         * Gap between the items of breadcrumb
         *
         * @designToken treemap.breadcrumb.gap
         */
        gap?: string;
        /**
         * Font size of breadcrumb
         *
         * @designToken treemap.breadcrumb.font.size
         */
        fontSize?: string;
        /**
         * Color of the ancestors in breadcrumb
         *
         * @designToken treemap.breadcrumb.color
         */
        color?: string;
        /**
         * Hover color of the ancestors in breadcrumb
         *
         * @designToken treemap.breadcrumb.hover.color
         */
        hoverColor?: string;
        /**
         * Color of the current level in breadcrumb
         *
         * @designToken treemap.breadcrumb.current.color
         */
        currentColor?: string;
        /**
         * Font weight of the current level in breadcrumb
         *
         * @designToken treemap.breadcrumb.current.font.weight
         */
        currentFontWeight?: string;
        /**
         * Color of the separators of breadcrumb
         *
         * @designToken treemap.breadcrumb.separator.color
         */
        separatorColor?: string;
        /**
         * Padding of the buttons of breadcrumb
         *
         * @designToken treemap.breadcrumb.padding
         */
        padding?: string;
        /**
         * Border radius of the buttons of breadcrumb
         *
         * @designToken treemap.breadcrumb.border.radius
         */
        borderRadius?: string;
        focusRing?: {
            /**
             * Focus ring width
             *
             * @designToken treemap.breadcrumb.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style
             *
             * @designToken treemap.breadcrumb.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color
             *
             * @designToken treemap.breadcrumb.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset
             *
             * @designToken treemap.breadcrumb.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow
             *
             * @designToken treemap.breadcrumb.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Tile {
        /**
         * Border color of tile, that separates the tiles
         *
         * @designToken treemap.tile.border.color
         */
        borderColor?: string;
        /**
         * Border width of tile
         *
         * @designToken treemap.tile.border.width
         */
        borderWidth?: string;
        /**
         * Border radius of tile
         *
         * @designToken treemap.tile.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of tile
         *
         * @designToken treemap.tile.padding
         */
        padding?: string;
        /**
         * Font size of the label of tile
         *
         * @designToken treemap.tile.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the label of tile
         *
         * @designToken treemap.tile.font.weight
         */
        fontWeight?: string;
        /**
         * Font size of the value of tile
         *
         * @designToken treemap.tile.value.font.size
         */
        valueFontSize?: string;
        /**
         * Font weight of the value of tile
         *
         * @designToken treemap.tile.value.font.weight
         */
        valueFontWeight?: string;
        /**
         * Text color of tile on a light background
         *
         * @designToken treemap.tile.color
         */
        color?: string;
        /**
         * Text color of tile on a dark background
         *
         * @designToken treemap.tile.inverted.color
         */
        invertedColor?: string;
        /**
         * Width of each of the two rings of a focused tile
         *
         * @designToken treemap.tile.focus.width
         */
        focusWidth?: string;
        /**
         * Width of the ring of a selected tile
         *
         * @designToken treemap.tile.selected.width
         */
        selectedWidth?: string;
        /**
         * How far each smaller leaf of a group moves away from its text color, as a percentage mixed in, up to three steps
         *
         * @designToken treemap.tile.shade.step
         */
        shadeStep?: string;
        /**
         * Filter of a hovered tile
         *
         * @designToken treemap.tile.hover.filter
         */
        hoverFilter?: string;
    }

    interface Header {
        /**
         * Padding of header
         *
         * @designToken treemap.header.padding
         */
        padding?: string;
        /**
         * Text color of the header of an open group
         *
         * @designToken treemap.header.color
         */
        color?: string;
        /**
         * Font size of header
         *
         * @designToken treemap.header.font.size
         */
        fontSize?: string;
        /**
         * Font weight of header
         *
         * @designToken treemap.header.font.weight
         */
        fontWeight?: string;
    }

    interface Tooltip {
        /**
         * Padding of tooltip
         *
         * @designToken treemap.tooltip.padding
         */
        padding?: string;
        /**
         * Border radius of tooltip
         *
         * @designToken treemap.tooltip.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of tooltip
         *
         * @designToken treemap.tooltip.shadow
         */
        shadow?: string;
        /**
         * Font size of tooltip
         *
         * @designToken treemap.tooltip.font.size
         */
        fontSize?: string;
        /**
         * Max width of tooltip
         *
         * @designToken treemap.tooltip.max.width
         */
        maxWidth?: string;
        /**
         * Background of tooltip
         *
         * @designToken treemap.tooltip.background
         */
        background?: string;
        /**
         * Color of tooltip
         *
         * @designToken treemap.tooltip.color
         */
        color?: string;
    }

    interface Empty {
        /**
         * Color of empty
         *
         * @designToken treemap.empty.color
         */
        color?: string;
    }

    interface Group {
        /**
         * Share of the group color in the background of an open group, mixed with the background of the treemap
         *
         * @designToken treemap.group.tint
         */
        tint?: string;
    }

    interface Neutral {
        /**
         * Background of the groups in value mode, of neutral
         *
         * @designToken treemap.neutral.background
         */
        background?: string;
        /**
         * Color of the groups in value mode, of neutral
         *
         * @designToken treemap.neutral.color
         */
        color?: string;
    }

    interface Palette {
        color1?: {
            /**
             * Background of the first color of palette
             *
             * @designToken treemap.palette.color1.background
             */
            background?: string;
            /**
             * Text color of the first color of palette
             *
             * @designToken treemap.palette.color1.color
             */
            color?: string;
        };
        color2?: {
            /**
             * Background of the second color of palette
             *
             * @designToken treemap.palette.color2.background
             */
            background?: string;
            /**
             * Text color of the second color of palette
             *
             * @designToken treemap.palette.color2.color
             */
            color?: string;
        };
        color3?: {
            /**
             * Background of the third color of palette
             *
             * @designToken treemap.palette.color3.background
             */
            background?: string;
            /**
             * Text color of the third color of palette
             *
             * @designToken treemap.palette.color3.color
             */
            color?: string;
        };
        color4?: {
            /**
             * Background of the fourth color of palette
             *
             * @designToken treemap.palette.color4.background
             */
            background?: string;
            /**
             * Text color of the fourth color of palette
             *
             * @designToken treemap.palette.color4.color
             */
            color?: string;
        };
        color5?: {
            /**
             * Background of the fifth color of palette
             *
             * @designToken treemap.palette.color5.background
             */
            background?: string;
            /**
             * Text color of the fifth color of palette
             *
             * @designToken treemap.palette.color5.color
             */
            color?: string;
        };
        color6?: {
            /**
             * Background of the sixth color of palette
             *
             * @designToken treemap.palette.color6.background
             */
            background?: string;
            /**
             * Text color of the sixth color of palette
             *
             * @designToken treemap.palette.color6.color
             */
            color?: string;
        };
    }

    interface Scale {
        step1?: {
            /**
             * Background of the first step of scale
             *
             * @designToken treemap.scale.step1.background
             */
            background?: string;
            /**
             * Text color of the first step of scale
             *
             * @designToken treemap.scale.step1.color
             */
            color?: string;
        };
        step2?: {
            /**
             * Background of the second step of scale
             *
             * @designToken treemap.scale.step2.background
             */
            background?: string;
            /**
             * Text color of the second step of scale
             *
             * @designToken treemap.scale.step2.color
             */
            color?: string;
        };
        step3?: {
            /**
             * Background of the third step of scale
             *
             * @designToken treemap.scale.step3.background
             */
            background?: string;
            /**
             * Text color of the third step of scale
             *
             * @designToken treemap.scale.step3.color
             */
            color?: string;
        };
        step4?: {
            /**
             * Background of the fourth step of scale
             *
             * @designToken treemap.scale.step4.background
             */
            background?: string;
            /**
             * Text color of the fourth step of scale
             *
             * @designToken treemap.scale.step4.color
             */
            color?: string;
        };
        step5?: {
            /**
             * Background of the fifth step of scale
             *
             * @designToken treemap.scale.step5.background
             */
            background?: string;
            /**
             * Text color of the fifth step of scale
             *
             * @designToken treemap.scale.step5.color
             */
            color?: string;
        };
        step6?: {
            /**
             * Background of the sixth step of scale
             *
             * @designToken treemap.scale.step6.background
             */
            background?: string;
            /**
             * Text color of the sixth step of scale
             *
             * @designToken treemap.scale.step6.color
             */
            color?: string;
        };
        step7?: {
            /**
             * Background of the seventh step of scale
             *
             * @designToken treemap.scale.step7.background
             */
            background?: string;
            /**
             * Text color of the seventh step of scale
             *
             * @designToken treemap.scale.step7.color
             */
            color?: string;
        };
    }

    /* Static Sections */
    type ColorScheme = CS<TreemapDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _Treemap Design Tokens_
 *
 * @group components
 * @module treemap
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface TreemapDesignTokens extends DesignTokens<TreemapDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: TreemapTokenSections.Root;
    /**
     * Used to pass tokens of the breadcrumb section
     */
    breadcrumb?: TreemapTokenSections.Breadcrumb;
    /**
     * Used to pass tokens of the tile section
     */
    tile?: TreemapTokenSections.Tile;
    /**
     * Used to pass tokens of the header section
     */
    header?: TreemapTokenSections.Header;
    /**
     * Used to pass tokens of the tooltip section
     */
    tooltip?: TreemapTokenSections.Tooltip;
    /**
     * Used to pass tokens of the empty section
     */
    empty?: TreemapTokenSections.Empty;
    /**
     * Used to pass tokens of the group section
     */
    group?: TreemapTokenSections.Group;
    /**
     * Used to pass tokens of the neutral section
     */
    neutral?: TreemapTokenSections.Neutral;
    /**
     * Used to pass tokens of the palette section
     */
    palette?: TreemapTokenSections.Palette;
    /**
     * Used to pass tokens of the scale section
     */
    scale?: TreemapTokenSections.Scale;
}
