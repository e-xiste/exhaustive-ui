/**
 *
 * Map Design Tokens
 *
 * @module map
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace MapTokenSections {
    interface Root {
        /**
         * Height of the map when the height input is not set
         *
         * @designToken map.height
         */
        height?: string;
        /**
         * Gap between the map, the list toggle and the list of places
         *
         * @designToken map.gap
         */
        gap?: string;
        /**
         * Background of the map behind the tiles
         *
         * @designToken map.background
         */
        background?: string;
        /**
         * Border color of the map
         *
         * @designToken map.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the map
         *
         * @designToken map.border.radius
         */
        borderRadius?: string;
        /**
         * Font size of the texts inside the map
         *
         * @designToken map.font.size
         */
        fontSize?: string;
        /**
         * Transition duration of the component
         *
         * @designToken map.transition.duration
         */
        transitionDuration?: string;
        /**
         * Focus ring of the root
         */
        focusRing?: {
            /**
             * Focus ring width of the map
             *
             * @designToken map.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the map
             *
             * @designToken map.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the map
             *
             * @designToken map.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the map
             *
             * @designToken map.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the map
             *
             * @designToken map.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Message {
        /**
         * Font size of the loading and error messages
         *
         * @designToken map.message.font.size
         */
        fontSize?: string;
    }

    interface Loading {
        /**
         * Background of the placeholder shown while Leaflet loads
         *
         * @designToken map.loading.background
         */
        background?: string;
        /**
         * Background of the moving highlight of the loading placeholder
         *
         * @designToken map.loading.highlight.background
         */
        highlightBackground?: string;
        /**
         * Text color of the loading placeholder
         *
         * @designToken map.loading.color
         */
        color?: string;
        /**
         * Size of the icon of the loading placeholder
         *
         * @designToken map.loading.icon.size
         */
        iconSize?: string;
    }

    interface Error {
        /**
         * Background of the message shown when Leaflet could not be loaded
         *
         * @designToken map.error.background
         */
        background?: string;
        /**
         * Text color of the message shown when Leaflet could not be loaded
         *
         * @designToken map.error.color
         */
        color?: string;
    }

    interface ScrollHint {
        /**
         * Background of the hint shown when the page is scrolled over the map
         *
         * @designToken map.scroll.hint.background
         */
        background?: string;
        /**
         * Text color of the scroll hint
         *
         * @designToken map.scroll.hint.color
         */
        color?: string;
        /**
         * Font size of the scroll hint
         *
         * @designToken map.scroll.hint.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the scroll hint
         *
         * @designToken map.scroll.hint.font.weight
         */
        fontWeight?: string;
    }

    interface Tile {
        /**
         * CSS filter of the tiles, for example to dim them in dark mode
         *
         * @designToken map.tile.filter
         */
        filter?: string;
    }

    interface ZoomBox {
        /**
         * Background of the box drawn with Shift and drag to zoom
         *
         * @designToken map.zoom.box.background
         */
        background?: string;
        /**
         * Border color of the zoom box
         *
         * @designToken map.zoom.box.border.color
         */
        borderColor?: string;
    }

    interface Marker {
        /**
         * Fill color of the default marker
         *
         * @designToken map.marker.background
         */
        background?: string;
        /**
         * Fill color of the default marker whose popup is open
         *
         * @designToken map.marker.active.background
         */
        activeBackground?: string;
        /**
         * Outline color of the default marker
         *
         * @designToken map.marker.border.color
         */
        borderColor?: string;
        /**
         * Color of the dot in the default marker
         *
         * @designToken map.marker.dot.color
         */
        dotColor?: string;
        /**
         * Border radius of the focus ring of a marker
         *
         * @designToken map.marker.border.radius
         */
        borderRadius?: string;
        /**
         * Focus ring of the marker
         */
        focusRing?: {
            /**
             * Focus ring width of a marker
             *
             * @designToken map.marker.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a marker
             *
             * @designToken map.marker.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a marker
             *
             * @designToken map.marker.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a marker
             *
             * @designToken map.marker.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a marker
             *
             * @designToken map.marker.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Control {
        /**
         * Size of the zoom buttons
         *
         * @designToken map.control.size
         */
        size?: string;
        /**
         * Distance between the controls and the edges of the map
         *
         * @designToken map.control.margin
         */
        margin?: string;
        /**
         * Background of the zoom buttons
         *
         * @designToken map.control.background
         */
        background?: string;
        /**
         * Background of a hovered zoom button
         *
         * @designToken map.control.hover.background
         */
        hoverBackground?: string;
        /**
         * Text color of the zoom buttons
         *
         * @designToken map.control.color
         */
        color?: string;
        /**
         * Text color of a hovered zoom button
         *
         * @designToken map.control.hover.color
         */
        hoverColor?: string;
        /**
         * Text color of a disabled zoom button
         *
         * @designToken map.control.disabled.color
         */
        disabledColor?: string;
        /**
         * Border color of the zoom buttons
         *
         * @designToken map.control.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the zoom buttons
         *
         * @designToken map.control.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of the controls
         *
         * @designToken map.control.shadow
         */
        shadow?: string;
        /**
         * Font size of the zoom buttons
         *
         * @designToken map.control.font.size
         */
        fontSize?: string;
        /**
         * Focus ring of the control
         */
        focusRing?: {
            /**
             * Focus ring width of the controls
             *
             * @designToken map.control.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the controls
             *
             * @designToken map.control.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the controls
             *
             * @designToken map.control.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the controls
             *
             * @designToken map.control.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the controls
             *
             * @designToken map.control.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Attribution {
        /**
         * Background of the attribution
         *
         * @designToken map.attribution.background
         */
        background?: string;
        /**
         * Text color of the attribution
         *
         * @designToken map.attribution.color
         */
        color?: string;
        /**
         * Color of the links of the attribution
         *
         * @designToken map.attribution.link.color
         */
        linkColor?: string;
        /**
         * Font size of the attribution
         *
         * @designToken map.attribution.font.size
         */
        fontSize?: string;
        /**
         * Padding of the attribution
         *
         * @designToken map.attribution.padding
         */
        padding?: string;
        /**
         * Border radius of the inner corner of the attribution
         *
         * @designToken map.attribution.border.radius
         */
        borderRadius?: string;
    }

    interface Popup {
        /**
         * Background of a popup
         *
         * @designToken map.popup.background
         */
        background?: string;
        /**
         * Border color of a popup
         *
         * @designToken map.popup.border.color
         */
        borderColor?: string;
        /**
         * Text color of a popup
         *
         * @designToken map.popup.color
         */
        color?: string;
        /**
         * Border radius of a popup
         *
         * @designToken map.popup.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of a popup
         *
         * @designToken map.popup.shadow
         */
        shadow?: string;
        /**
         * Padding of the content of a popup
         *
         * @designToken map.popup.padding
         */
        padding?: string;
        /**
         * Gap between the title and the description of the default popup
         *
         * @designToken map.popup.gap
         */
        gap?: string;
        /**
         * Font size of a popup
         *
         * @designToken map.popup.font.size
         */
        fontSize?: string;
        /**
         * Focus ring of the popup
         */
        focusRing?: {
            /**
             * Focus ring width of a popup
             *
             * @designToken map.popup.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a popup
             *
             * @designToken map.popup.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a popup
             *
             * @designToken map.popup.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a popup
             *
             * @designToken map.popup.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a popup
             *
             * @designToken map.popup.focus.ring.shadow
             */
            shadow?: string;
        };
        /**
         * Title of the popup
         */
        title?: {
            /**
             * Font size of the title of the default popup
             *
             * @designToken map.popup.title.font.size
             */
            fontSize?: string;
            /**
             * Font weight of the title of the default popup
             *
             * @designToken map.popup.title.font.weight
             */
            fontWeight?: string;
        };
        /**
         * Description of the popup
         */
        description?: {
            /**
             * Text color of the description of the default popup
             *
             * @designToken map.popup.description.color
             */
            color?: string;
        };
        /**
         * Close button of the popup
         */
        closeButton?: {
            /**
             * Size of the close button of a popup
             *
             * @designToken map.popup.close.button.size
             */
            size?: string;
            /**
             * Color of the close button of a popup
             *
             * @designToken map.popup.close.button.color
             */
            color?: string;
            /**
             * Color of a hovered close button
             *
             * @designToken map.popup.close.button.hover.color
             */
            hoverColor?: string;
            /**
             * Background of a hovered close button
             *
             * @designToken map.popup.close.button.hover.background
             */
            hoverBackground?: string;
        };
    }

    interface ListToggle {
        /**
         * Gap between the icon and the text of the list toggle
         *
         * @designToken map.list.toggle.gap
         */
        gap?: string;
        /**
         * Padding of the list toggle
         *
         * @designToken map.list.toggle.padding
         */
        padding?: string;
        /**
         * Background of the list toggle
         *
         * @designToken map.list.toggle.background
         */
        background?: string;
        /**
         * Background of the hovered list toggle
         *
         * @designToken map.list.toggle.hover.background
         */
        hoverBackground?: string;
        /**
         * Text color of the list toggle
         *
         * @designToken map.list.toggle.color
         */
        color?: string;
        /**
         * Text color of the hovered list toggle
         *
         * @designToken map.list.toggle.hover.color
         */
        hoverColor?: string;
        /**
         * Border color of the list toggle
         *
         * @designToken map.list.toggle.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the list toggle
         *
         * @designToken map.list.toggle.border.radius
         */
        borderRadius?: string;
        /**
         * Font size of the list toggle
         *
         * @designToken map.list.toggle.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the list toggle
         *
         * @designToken map.list.toggle.font.weight
         */
        fontWeight?: string;
    }

    interface List {
        /**
         * Padding of the list of places
         *
         * @designToken map.list.padding
         */
        padding?: string;
        /**
         * Gap between the places of the list
         *
         * @designToken map.list.gap
         */
        gap?: string;
        /**
         * Background of the list of places
         *
         * @designToken map.list.background
         */
        background?: string;
        /**
         * Border color of the list of places
         *
         * @designToken map.list.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the list of places
         *
         * @designToken map.list.border.radius
         */
        borderRadius?: string;
        /**
         * Focus ring of the list
         */
        focusRing?: {
            /**
             * Focus ring width of the list toggle and the places of the list
             *
             * @designToken map.list.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the list toggle and the places of the list
             *
             * @designToken map.list.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the list toggle and the places of the list
             *
             * @designToken map.list.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the list toggle and the places of the list
             *
             * @designToken map.list.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the list toggle and the places of the list
             *
             * @designToken map.list.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface ListItem {
        /**
         * Padding of a place of the list
         *
         * @designToken map.list.item.padding
         */
        padding?: string;
        /**
         * Border radius of a place of the list
         *
         * @designToken map.list.item.border.radius
         */
        borderRadius?: string;
        /**
         * Text color of a place of the list
         *
         * @designToken map.list.item.color
         */
        color?: string;
        /**
         * Background of a hovered place of the list
         *
         * @designToken map.list.item.hover.background
         */
        hoverBackground?: string;
        /**
         * Background of the place whose popup is open
         *
         * @designToken map.list.item.active.background
         */
        activeBackground?: string;
        /**
         * Text color of the place whose popup is open
         *
         * @designToken map.list.item.active.color
         */
        activeColor?: string;
        /**
         * Font size of a place of the list
         *
         * @designToken map.list.item.font.size
         */
        fontSize?: string;
        /**
         * Title of the list item
         */
        title?: {
            /**
             * Font weight of the title of a place of the list
             *
             * @designToken map.list.item.title.font.weight
             */
            fontWeight?: string;
        };
        /**
         * Description of the list item
         */
        description?: {
            /**
             * Text color of the description of a place of the list
             *
             * @designToken map.list.item.description.color
             */
            color?: string;
        };
    }

    type ColorScheme = CS<MapDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _Map Design Tokens_
 *
 * @group components
 * @module map
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface MapDesignTokens extends DesignTokens<MapDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: MapTokenSections.Root;
    /**
     * Used to pass tokens of the message section
     */
    message?: MapTokenSections.Message;
    /**
     * Used to pass tokens of the loading section
     */
    loading?: MapTokenSections.Loading;
    /**
     * Used to pass tokens of the error section
     */
    error?: MapTokenSections.Error;
    /**
     * Used to pass tokens of the scroll hint section
     */
    scrollHint?: MapTokenSections.ScrollHint;
    /**
     * Used to pass tokens of the tile section
     */
    tile?: MapTokenSections.Tile;
    /**
     * Used to pass tokens of the zoom box section
     */
    zoomBox?: MapTokenSections.ZoomBox;
    /**
     * Used to pass tokens of the marker section
     */
    marker?: MapTokenSections.Marker;
    /**
     * Used to pass tokens of the control section
     */
    control?: MapTokenSections.Control;
    /**
     * Used to pass tokens of the attribution section
     */
    attribution?: MapTokenSections.Attribution;
    /**
     * Used to pass tokens of the popup section
     */
    popup?: MapTokenSections.Popup;
    /**
     * Used to pass tokens of the list toggle section
     */
    listToggle?: MapTokenSections.ListToggle;
    /**
     * Used to pass tokens of the list section
     */
    list?: MapTokenSections.List;
    /**
     * Used to pass tokens of the list item section
     */
    listItem?: MapTokenSections.ListItem;
}
