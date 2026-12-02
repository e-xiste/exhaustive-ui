/**
 *
 * Diagram Design Tokens
 *
 * @module diagram
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace DiagramTokenSections {
    interface Root {
        /**
         * Background of the canvas
         *
         * @designToken diagram.background
         */
        background?: string;
        /**
         * Border color of the diagram
         *
         * @designToken diagram.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the diagram
         *
         * @designToken diagram.border.radius
         */
        borderRadius?: string;
        /**
         * Text color of the diagram
         *
         * @designToken diagram.color
         */
        color?: string;
        /**
         * Transition duration
         *
         * @designToken diagram.transition.duration
         */
        transitionDuration?: string;
        /**
         * Focus ring of the canvas
         */
        focusRing?: {
            /**
             * Focus ring width of the canvas
             *
             * @designToken diagram.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring color of the canvas
             *
             * @designToken diagram.focus.ring.color
             */
            color?: string;
        };
    }

    interface Pattern {
        /**
         * Color of the dots or lines of the background
         *
         * @designToken diagram.pattern.color
         */
        color?: string;
    }

    interface Node {
        /**
         * Background of a default node
         *
         * @designToken diagram.node.background
         */
        background?: string;
        /**
         * Border color of a default node
         *
         * @designToken diagram.node.border.color
         */
        borderColor?: string;
        /**
         * Border color of a default node on hover
         *
         * @designToken diagram.node.hover.border.color
         */
        hoverBorderColor?: string;
        /**
         * Border color of a selected node
         *
         * @designToken diagram.node.selected.border.color
         */
        selectedBorderColor?: string;
        /**
         * Border radius of a node
         *
         * @designToken diagram.node.border.radius
         */
        borderRadius?: string;
        /**
         * Text color of a node
         *
         * @designToken diagram.node.color
         */
        color?: string;
        /**
         * Padding of a default node
         *
         * @designToken diagram.node.padding
         */
        padding?: string;
        /**
         * Minimum width of a default node
         *
         * @designToken diagram.node.min.width
         */
        minWidth?: string;
        /**
         * Font size of a default node
         *
         * @designToken diagram.node.font.size
         */
        fontSize?: string;
        /**
         * Shadow of a default node
         *
         * @designToken diagram.node.shadow
         */
        shadow?: string;
        /**
         * Shadow of a selected default node
         *
         * @designToken diagram.node.selected.shadow
         */
        selectedShadow?: string;
        /**
         * Focus ring of a node, a handle and a control
         */
        focusRing?: {
            /**
             * Focus ring width of a node, a handle and a control
             *
             * @designToken diagram.node.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a node, a handle and a control
             *
             * @designToken diagram.node.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a node, a handle and a control
             *
             * @designToken diagram.node.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a node, a handle and a control
             *
             * @designToken diagram.node.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a node, a handle and a control
             *
             * @designToken diagram.node.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Handle {
        /**
         * Size of a connection handle
         *
         * @designToken diagram.handle.size
         */
        size?: string;
        /**
         * Background of a handle
         *
         * @designToken diagram.handle.background
         */
        background?: string;
        /**
         * Border color of a handle
         *
         * @designToken diagram.handle.border.color
         */
        borderColor?: string;
        /**
         * Border width of a handle
         *
         * @designToken diagram.handle.border.width
         */
        borderWidth?: string;
        /**
         * Background of a connectable handle on hover
         *
         * @designToken diagram.handle.hover.background
         */
        hoverBackground?: string;
        /**
         * Background of a target handle that accepts the connection being dragged
         *
         * @designToken diagram.handle.valid.background
         */
        validBackground?: string;
        /**
         * Background of a target handle that refuses the connection being dragged
         *
         * @designToken diagram.handle.invalid.background
         */
        invalidBackground?: string;
    }

    interface Edge {
        /**
         * Color of an edge
         *
         * @designToken diagram.edge.color
         */
        color?: string;
        /**
         * Stroke width of an edge
         *
         * @designToken diagram.edge.width
         */
        width?: string;
        /**
         * Color of an edge on hover
         *
         * @designToken diagram.edge.hover.color
         */
        hoverColor?: string;
        /**
         * Color of a selected edge
         *
         * @designToken diagram.edge.selected.color
         */
        selectedColor?: string;
        /**
         * Color of the focus halo of an edge
         *
         * @designToken diagram.edge.focus.color
         */
        focusColor?: string;
    }

    interface EdgeLabel {
        /**
         * Background of an edge label
         *
         * @designToken diagram.edge.label.background
         */
        background?: string;
        /**
         * Border color of an edge label
         *
         * @designToken diagram.edge.label.border.color
         */
        borderColor?: string;
        /**
         * Text color of an edge label
         *
         * @designToken diagram.edge.label.color
         */
        color?: string;
        /**
         * Border radius of an edge label
         *
         * @designToken diagram.edge.label.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of an edge label
         *
         * @designToken diagram.edge.label.padding
         */
        padding?: string;
        /**
         * Font size of an edge label
         *
         * @designToken diagram.edge.label.font.size
         */
        fontSize?: string;
    }

    interface ConnectionLine {
        /**
         * Color of the line drawn while connecting
         *
         * @designToken diagram.connection.line.color
         */
        color?: string;
    }

    interface SelectionBox {
        /**
         * Background of the box selection
         *
         * @designToken diagram.selection.box.background
         */
        background?: string;
        /**
         * Border color of the box selection
         *
         * @designToken diagram.selection.box.border.color
         */
        borderColor?: string;
    }

    interface Controls {
        /**
         * Distance of the controls, the minimap and the list of nodes from the edges of the diagram
         *
         * @designToken diagram.controls.offset
         */
        offset?: string;
        /**
         * Gap between the buttons of the controls
         *
         * @designToken diagram.controls.gap
         */
        gap?: string;
        /**
         * Padding of the controls
         *
         * @designToken diagram.controls.padding
         */
        padding?: string;
        /**
         * Background of the controls and the list of nodes
         *
         * @designToken diagram.controls.background
         */
        background?: string;
        /**
         * Border color of the controls and the list of nodes
         *
         * @designToken diagram.controls.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the controls and the list of nodes
         *
         * @designToken diagram.controls.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of the controls, the minimap and the list of nodes
         *
         * @designToken diagram.controls.shadow
         */
        shadow?: string;
        /**
         * Size of a control button
         *
         * @designToken diagram.controls.button.size
         */
        buttonSize?: string;
        /**
         * Border radius of a control button
         *
         * @designToken diagram.controls.button.border.radius
         */
        buttonBorderRadius?: string;
        /**
         * Color of a control button
         *
         * @designToken diagram.controls.button.color
         */
        buttonColor?: string;
        /**
         * Background of a control button on hover or pressed
         *
         * @designToken diagram.controls.button.hover.background
         */
        buttonHoverBackground?: string;
        /**
         * Color of a control button on hover or pressed
         *
         * @designToken diagram.controls.button.hover.color
         */
        buttonHoverColor?: string;
    }

    interface Minimap {
        /**
         * Width of the minimap
         *
         * @designToken diagram.minimap.width
         */
        width?: string;
        /**
         * Height of the minimap
         *
         * @designToken diagram.minimap.height
         */
        height?: string;
        /**
         * Background of the minimap
         *
         * @designToken diagram.minimap.background
         */
        background?: string;
        /**
         * Border color of the minimap
         *
         * @designToken diagram.minimap.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the minimap
         *
         * @designToken diagram.minimap.border.radius
         */
        borderRadius?: string;
        /**
         * Color of a node in the minimap
         *
         * @designToken diagram.minimap.node.color
         */
        nodeColor?: string;
        /**
         * Color of a selected node in the minimap
         *
         * @designToken diagram.minimap.selected.node.color
         */
        selectedNodeColor?: string;
        /**
         * Color of the minimap outside the view
         *
         * @designToken diagram.minimap.mask.color
         */
        maskColor?: string;
    }

    interface ConnectMenu {
        /**
         * Background of the connect menu
         *
         * @designToken diagram.connect.menu.background
         */
        background?: string;
        /**
         * Border color of the connect menu
         *
         * @designToken diagram.connect.menu.border.color
         */
        borderColor?: string;
        /**
         * Text color of the connect menu
         *
         * @designToken diagram.connect.menu.color
         */
        color?: string;
        /**
         * Border radius of the connect menu
         *
         * @designToken diagram.connect.menu.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of the connect menu
         *
         * @designToken diagram.connect.menu.shadow
         */
        shadow?: string;
        /**
         * Padding of the connect menu
         *
         * @designToken diagram.connect.menu.padding
         */
        padding?: string;
        /**
         * Padding of a target of the connect menu
         *
         * @designToken diagram.connect.menu.option.padding
         */
        optionPadding?: string;
        /**
         * Border radius of a target of the connect menu
         *
         * @designToken diagram.connect.menu.option.border.radius
         */
        optionBorderRadius?: string;
        /**
         * Background of a target on hover
         *
         * @designToken diagram.connect.menu.option.hover.background
         */
        optionHoverBackground?: string;
        /**
         * Background of the active target
         *
         * @designToken diagram.connect.menu.option.focus.background
         */
        optionFocusBackground?: string;
        /**
         * Text color of the active target
         *
         * @designToken diagram.connect.menu.option.focus.color
         */
        optionFocusColor?: string;
    }

    interface Outline {
        /**
         * Padding of the visible list of nodes
         *
         * @designToken diagram.outline.padding
         */
        padding?: string;
        /**
         * Font size of the visible list of nodes
         *
         * @designToken diagram.outline.font.size
         */
        fontSize?: string;
        /**
         * Color of the connections in the list of nodes
         *
         * @designToken diagram.outline.muted.color
         */
        mutedColor?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<DiagramDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _Diagram Design Tokens_
 *
 * @group components
 * @module diagram
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface DiagramDesignTokens extends DesignTokens<DiagramDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: DiagramTokenSections.Root;
    /**
     * Used to pass tokens of the pattern section
     */
    pattern?: DiagramTokenSections.Pattern;
    /**
     * Used to pass tokens of the node section
     */
    node?: DiagramTokenSections.Node;
    /**
     * Used to pass tokens of the handle section
     */
    handle?: DiagramTokenSections.Handle;
    /**
     * Used to pass tokens of the edge section
     */
    edge?: DiagramTokenSections.Edge;
    /**
     * Used to pass tokens of the edge label section
     */
    edgeLabel?: DiagramTokenSections.EdgeLabel;
    /**
     * Used to pass tokens of the connection line section
     */
    connectionLine?: DiagramTokenSections.ConnectionLine;
    /**
     * Used to pass tokens of the selection box section
     */
    selectionBox?: DiagramTokenSections.SelectionBox;
    /**
     * Used to pass tokens of the controls section
     */
    controls?: DiagramTokenSections.Controls;
    /**
     * Used to pass tokens of the minimap section
     */
    minimap?: DiagramTokenSections.Minimap;
    /**
     * Used to pass tokens of the connect menu section
     */
    connectMenu?: DiagramTokenSections.ConnectMenu;
    /**
     * Used to pass tokens of the outline section
     */
    outline?: DiagramTokenSections.Outline;
}
