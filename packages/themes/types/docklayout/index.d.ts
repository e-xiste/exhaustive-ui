/**
 *
 * DockLayout Design Tokens
 *
 * @module docklayout
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace DockLayoutTokenSections {
    interface Root {
        /**
         * Transition duration
         *
         * @designToken docklayout.transition.duration
         */
        transitionDuration?: string;
        /**
         * Space between the groups, when the gap input is not set
         *
         * @designToken docklayout.gap
         */
        gap?: string;
        /**
         * Focus ring of the tabs, buttons, separators and panels
         */
        focusRing?: {
            /**
             * Focus ring width of the tabs, buttons, separators and panels
             *
             * @designToken docklayout.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style
             *
             * @designToken docklayout.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color
             *
             * @designToken docklayout.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset
             *
             * @designToken docklayout.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow
             *
             * @designToken docklayout.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Group {
        /**
         * Background of a group
         *
         * @designToken docklayout.group.background
         */
        background?: string;
        /**
         * Border color of a group
         *
         * @designToken docklayout.group.border.color
         */
        borderColor?: string;
        /**
         * Border color of the group used last, and of the floating windows
         *
         * @designToken docklayout.group.active.border.color
         */
        activeBorderColor?: string;
        /**
         * Border radius of a group
         *
         * @designToken docklayout.group.border.radius
         */
        borderRadius?: string;
        /**
         * Text color of a group
         *
         * @designToken docklayout.group.color
         */
        color?: string;
        /**
         * Shadow of a floating window
         *
         * @designToken docklayout.group.floating.shadow
         */
        floatingShadow?: string;
        /**
         * Shadow of a minimized panel shown over the layout
         *
         * @designToken docklayout.group.overlay.shadow
         */
        overlayShadow?: string;
    }

    interface Header {
        /**
         * Height of the header of a group
         *
         * @designToken docklayout.header.height
         */
        height?: string;
        /**
         * Background of the header of a group
         *
         * @designToken docklayout.header.background
         */
        background?: string;
        /**
         * Border color under the header
         *
         * @designToken docklayout.header.border.color
         */
        borderColor?: string;
    }

    interface Tab {
        /**
         * Padding of a tab
         *
         * @designToken docklayout.tab.padding
         */
        padding?: string;
        /**
         * Gap between the icon, the label and the badge of a tab
         *
         * @designToken docklayout.tab.gap
         */
        gap?: string;
        /**
         * Largest width of a tab
         *
         * @designToken docklayout.tab.max.width
         */
        maxWidth?: string;
        /**
         * Font size of a tab
         *
         * @designToken docklayout.tab.font.size
         */
        fontSize?: string;
        /**
         * Text color of a tab
         *
         * @designToken docklayout.tab.color
         */
        color?: string;
        /**
         * Text color of a tab on hover
         *
         * @designToken docklayout.tab.hover.color
         */
        hoverColor?: string;
        /**
         * Background of a tab on hover
         *
         * @designToken docklayout.tab.hover.background
         */
        hoverBackground?: string;
        /**
         * Background of the active tab
         *
         * @designToken docklayout.tab.active.background
         */
        activeBackground?: string;
        /**
         * Text color of the active tab
         *
         * @designToken docklayout.tab.active.color
         */
        activeColor?: string;
        /**
         * Font weight of the active tab
         *
         * @designToken docklayout.tab.active.font.weight
         */
        activeFontWeight?: string;
        /**
         * Border color between the tabs
         *
         * @designToken docklayout.tab.border.color
         */
        borderColor?: string;
        /**
         * Size of the icon of a tab
         *
         * @designToken docklayout.tab.icon.size
         */
        iconSize?: string;
        /**
         * Background of the badge of a tab
         *
         * @designToken docklayout.tab.badge.background
         */
        badgeBackground?: string;
        /**
         * Text color of the badge of a tab
         *
         * @designToken docklayout.tab.badge.color
         */
        badgeColor?: string;
        /**
         * Color of the mark of the unsaved changes
         *
         * @designToken docklayout.tab.unsaved.color
         */
        unsavedColor?: string;
    }

    interface Button {
        /**
         * Size of the buttons of a header
         *
         * @designToken docklayout.button.size
         */
        size?: string;
        /**
         * Size of the icons of the buttons
         *
         * @designToken docklayout.button.icon.size
         */
        iconSize?: string;
        /**
         * Border radius of the buttons
         *
         * @designToken docklayout.button.border.radius
         */
        borderRadius?: string;
        /**
         * Color of the buttons
         *
         * @designToken docklayout.button.color
         */
        color?: string;
        /**
         * Color of the buttons on hover
         *
         * @designToken docklayout.button.hover.color
         */
        hoverColor?: string;
        /**
         * Background of the buttons on hover
         *
         * @designToken docklayout.button.hover.background
         */
        hoverBackground?: string;
    }

    interface Separator {
        /**
         * Background of a separator on hover and while it moves
         *
         * @designToken docklayout.separator.hover.background
         */
        hoverBackground?: string;
        /**
         * Border radius of a separator
         *
         * @designToken docklayout.separator.border.radius
         */
        borderRadius?: string;
    }

    interface ResizeHandle {
        /**
         * Size of the resize handle of a floating window
         *
         * @designToken docklayout.resize.handle.size
         */
        size?: string;
        /**
         * Color of the resize handle
         *
         * @designToken docklayout.resize.handle.color
         */
        color?: string;
        /**
         * Color of the resize handle on hover
         *
         * @designToken docklayout.resize.handle.hover.color
         */
        hoverColor?: string;
    }

    interface DropIndicator {
        /**
         * Background of the mark that shows where a panel lands
         *
         * @designToken docklayout.drop.indicator.background
         */
        background?: string;
        /**
         * Border color of the mark that shows where a panel lands
         *
         * @designToken docklayout.drop.indicator.border.color
         */
        borderColor?: string;
        /**
         * Border width of the mark that shows where a panel lands
         *
         * @designToken docklayout.drop.indicator.border.width
         */
        borderWidth?: string;
    }

    interface DragPreview {
        /**
         * Background of the name that follows the pointer
         *
         * @designToken docklayout.drag.preview.background
         */
        background?: string;
        /**
         * Text color of the name that follows the pointer
         *
         * @designToken docklayout.drag.preview.color
         */
        color?: string;
        /**
         * Border color of the name that follows the pointer
         *
         * @designToken docklayout.drag.preview.border.color
         */
        borderColor?: string;
        /**
         * Shadow of the name that follows the pointer
         *
         * @designToken docklayout.drag.preview.shadow
         */
        shadow?: string;
    }

    interface Rail {
        /**
         * Size of the edges that hold minimized panels
         *
         * @designToken docklayout.rail.size
         */
        size?: string;
        /**
         * Gap between the minimized panels
         *
         * @designToken docklayout.rail.gap
         */
        gap?: string;
        /**
         * Background of a minimized panel
         *
         * @designToken docklayout.rail.background
         */
        background?: string;
        /**
         * Background of a minimized panel on hover and while it is shown
         *
         * @designToken docklayout.rail.active.background
         */
        activeBackground?: string;
        /**
         * Border color of a minimized panel
         *
         * @designToken docklayout.rail.border.color
         */
        borderColor?: string;
        /**
         * Text color of a minimized panel
         *
         * @designToken docklayout.rail.color
         */
        color?: string;
    }

    interface Overlay {
        /**
         * Width of a panel shown from the start or the end edge
         *
         * @designToken docklayout.overlay.width
         */
        width?: string;
        /**
         * Height of a panel shown from the bottom edge
         *
         * @designToken docklayout.overlay.height
         */
        height?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<DockLayoutDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _DockLayout Design Tokens_
 *
 * @group components
 * @module docklayout
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface DockLayoutDesignTokens extends DesignTokens<DockLayoutDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: DockLayoutTokenSections.Root;
    /**
     * Used to pass tokens of the group section
     */
    group?: DockLayoutTokenSections.Group;
    /**
     * Used to pass tokens of the header section
     */
    header?: DockLayoutTokenSections.Header;
    /**
     * Used to pass tokens of the tab section
     */
    tab?: DockLayoutTokenSections.Tab;
    /**
     * Used to pass tokens of the button section
     */
    button?: DockLayoutTokenSections.Button;
    /**
     * Used to pass tokens of the separator section
     */
    separator?: DockLayoutTokenSections.Separator;
    /**
     * Used to pass tokens of the resize handle section
     */
    resizeHandle?: DockLayoutTokenSections.ResizeHandle;
    /**
     * Used to pass tokens of the drop indicator section
     */
    dropIndicator?: DockLayoutTokenSections.DropIndicator;
    /**
     * Used to pass tokens of the drag preview section
     */
    dragPreview?: DockLayoutTokenSections.DragPreview;
    /**
     * Used to pass tokens of the rail section
     */
    rail?: DockLayoutTokenSections.Rail;
    /**
     * Used to pass tokens of the overlay section
     */
    overlay?: DockLayoutTokenSections.Overlay;
}
