/**
 *
 * DashboardGrid Design Tokens
 *
 * @module dashboardgrid
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace DashboardGridTokenSections {
    interface Root {
        /**
         * Transition duration
         *
         * @designToken dashboardgrid.transition.duration
         */
        transitionDuration?: string;
        /**
         * Gap between the tiles, when the gap input is not set
         *
         * @designToken dashboardgrid.gap
         */
        gap?: string;
    }

    interface Item {
        /**
         * Background of a tile
         *
         * @designToken dashboardgrid.item.background
         */
        background?: string;
        /**
         * Border color of a tile
         *
         * @designToken dashboardgrid.item.border.color
         */
        borderColor?: string;
        /**
         * Border color of a movable tile on hover
         *
         * @designToken dashboardgrid.item.hover.border.color
         */
        hoverBorderColor?: string;
        /**
         * Border radius of a tile
         *
         * @designToken dashboardgrid.item.border.radius
         */
        borderRadius?: string;
        /**
         * Text color of a tile
         *
         * @designToken dashboardgrid.item.color
         */
        color?: string;
        /**
         * Padding of a tile
         *
         * @designToken dashboardgrid.item.padding
         */
        padding?: string;
        /**
         * Shadow of a tile
         *
         * @designToken dashboardgrid.item.shadow
         */
        shadow?: string;
        /**
         * Background of a static tile
         *
         * @designToken dashboardgrid.item.static.background
         */
        staticBackground?: string;
        /**
         * Border color of a tile picked up with the keyboard or being resized
         *
         * @designToken dashboardgrid.item.grabbed.border.color
         */
        grabbedBorderColor?: string;
        /**
         * Shadow of a tile picked up with the keyboard or being resized
         *
         * @designToken dashboardgrid.item.grabbed.shadow
         */
        grabbedShadow?: string;
        /**
         * Shadow of a tile dragged with the pointer
         *
         * @designToken dashboardgrid.item.dragging.shadow
         */
        draggingShadow?: string;
        /**
         * Focus ring of a tile
         */
        focusRing?: {
            /**
             * Focus ring width of a tile
             *
             * @designToken dashboardgrid.item.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a tile
             *
             * @designToken dashboardgrid.item.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a tile
             *
             * @designToken dashboardgrid.item.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a tile
             *
             * @designToken dashboardgrid.item.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a tile
             *
             * @designToken dashboardgrid.item.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Placeholder {
        /**
         * Background of the placeholder that shows where a dragged tile lands
         *
         * @designToken dashboardgrid.placeholder.background
         */
        background?: string;
        /**
         * Border color of the placeholder
         *
         * @designToken dashboardgrid.placeholder.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the placeholder
         *
         * @designToken dashboardgrid.placeholder.border.radius
         */
        borderRadius?: string;
    }

    interface ResizeHandle {
        /**
         * Size of the hit area of a corner resize handle
         *
         * @designToken dashboardgrid.resize.handle.size
         */
        size?: string;
        /**
         * Color of a resize handle
         *
         * @designToken dashboardgrid.resize.handle.color
         */
        color?: string;
        /**
         * Color of a resize handle on hover and while resizing
         *
         * @designToken dashboardgrid.resize.handle.hover.color
         */
        hoverColor?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<DashboardGridDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _DashboardGrid Design Tokens_
 *
 * @group components
 * @module dashboardgrid
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface DashboardGridDesignTokens extends DesignTokens<DashboardGridDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: DashboardGridTokenSections.Root;
    /**
     * Used to pass tokens of the item section
     */
    item?: DashboardGridTokenSections.Item;
    /**
     * Used to pass tokens of the placeholder section
     */
    placeholder?: DashboardGridTokenSections.Placeholder;
    /**
     * Used to pass tokens of the resize handle section
     */
    resizeHandle?: DashboardGridTokenSections.ResizeHandle;
}
