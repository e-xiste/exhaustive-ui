/**
 *
 * FormBuilder Design Tokens
 *
 * @module formbuilder
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace FormBuilderTokenSections {
    interface Root {
        /**
         * Text color of root
         *
         * @designToken formbuilder.root.color
         */
        color?: string;
        /**
         * Gap between the toolbar and the panels
         *
         * @designToken formbuilder.root.gap
         */
        gap?: string;
    }

    interface Toolbar {
        /**
         * Gap between the buttons of the toolbar
         *
         * @designToken formbuilder.toolbar.gap
         */
        gap?: string;
    }

    interface Panel {
        /**
         * Background of the palette, the canvas and the properties
         *
         * @designToken formbuilder.panel.background
         */
        background?: string;
        /**
         * Border color of a panel
         *
         * @designToken formbuilder.panel.border.color
         */
        borderColor?: string;
        /**
         * Border radius of a panel
         *
         * @designToken formbuilder.panel.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of a panel
         *
         * @designToken formbuilder.panel.padding
         */
        padding?: string;
        /**
         * Gap between the items of a panel
         *
         * @designToken formbuilder.panel.gap
         */
        gap?: string;
    }

    interface PanelTitle {
        /**
         * Font size of the title of a panel
         *
         * @designToken formbuilder.panel.title.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the title of a panel
         *
         * @designToken formbuilder.panel.title.font.weight
         */
        fontWeight?: string;
        /**
         * Color of the title of a panel
         *
         * @designToken formbuilder.panel.title.color
         */
        color?: string;
    }

    interface PaletteItem {
        /**
         * Background of an item of the palette
         *
         * @designToken formbuilder.palette.item.background
         */
        background?: string;
        /**
         * Background of an item of the palette on hover
         *
         * @designToken formbuilder.palette.item.hover.background
         */
        hoverBackground?: string;
        /**
         * Border color of an item of the palette
         *
         * @designToken formbuilder.palette.item.border.color
         */
        borderColor?: string;
        /**
         * Border radius of an item of the palette
         *
         * @designToken formbuilder.palette.item.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of an item of the palette
         *
         * @designToken formbuilder.palette.item.padding
         */
        padding?: string;
        /**
         * Text color of an item of the palette
         *
         * @designToken formbuilder.palette.item.color
         */
        color?: string;
    }

    interface Canvas {
        /**
         * Background of the canvas
         *
         * @designToken formbuilder.canvas.background
         */
        background?: string;
        /**
         * Minimum height of the canvas
         *
         * @designToken formbuilder.canvas.min.height
         */
        minHeight?: string;
    }

    interface CanvasField {
        /**
         * Background of a field of the canvas
         *
         * @designToken formbuilder.canvas.field.background
         */
        background?: string;
        /**
         * Border color of a field of the canvas
         *
         * @designToken formbuilder.canvas.field.border.color
         */
        borderColor?: string;
        /**
         * Border color of a field of the canvas on hover
         *
         * @designToken formbuilder.canvas.field.hover.border.color
         */
        hoverBorderColor?: string;
        /**
         * Border color of the selected field
         *
         * @designToken formbuilder.canvas.field.selected.border.color
         */
        selectedBorderColor?: string;
        /**
         * Border radius of a field of the canvas
         *
         * @designToken formbuilder.canvas.field.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of a field of the canvas
         *
         * @designToken formbuilder.canvas.field.padding
         */
        padding?: string;
        /**
         * Gap between the parts of a field of the canvas
         *
         * @designToken formbuilder.canvas.field.gap
         */
        gap?: string;
    }

    interface Placeholder {
        /**
         * Border color of the drop placeholder
         *
         * @designToken formbuilder.placeholder.border.color
         */
        borderColor?: string;
        /**
         * Background of the drop placeholder
         *
         * @designToken formbuilder.placeholder.background
         */
        background?: string;
    }

    interface EmptyMessage {
        /**
         * Color of the empty message
         *
         * @designToken formbuilder.empty.message.color
         */
        color?: string;
        /**
         * Padding of the empty message
         *
         * @designToken formbuilder.empty.message.padding
         */
        padding?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<FormBuilderDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _FormBuilder Design Tokens_
 *
 * @group components
 * @module formbuilder
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface FormBuilderDesignTokens extends DesignTokens<FormBuilderDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: FormBuilderTokenSections.Root;
    /**
     * Used to pass tokens of the toolbar section
     */
    toolbar?: FormBuilderTokenSections.Toolbar;
    /**
     * Used to pass tokens of the panel section
     */
    panel?: FormBuilderTokenSections.Panel;
    /**
     * Used to pass tokens of the panel title section
     */
    panelTitle?: FormBuilderTokenSections.PanelTitle;
    /**
     * Used to pass tokens of the palette item section
     */
    paletteItem?: FormBuilderTokenSections.PaletteItem;
    /**
     * Used to pass tokens of the canvas section
     */
    canvas?: FormBuilderTokenSections.Canvas;
    /**
     * Used to pass tokens of the canvas field section
     */
    canvasField?: FormBuilderTokenSections.CanvasField;
    /**
     * Used to pass tokens of the placeholder section
     */
    placeholder?: FormBuilderTokenSections.Placeholder;
    /**
     * Used to pass tokens of the empty message section
     */
    emptyMessage?: FormBuilderTokenSections.EmptyMessage;
}
