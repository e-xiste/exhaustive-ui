/**
 *
 * ImageEditor Design Tokens
 *
 * @module imageeditor
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace ImageEditorTokenSections {
    interface Root {
        /**
         * Background of the toolbar and the panel
         *
         * @designToken imageeditor.background
         */
        background?: string;
        /**
         * Border color of the component
         *
         * @designToken imageeditor.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the component
         *
         * @designToken imageeditor.border.radius
         */
        borderRadius?: string;
        /**
         * Text color of the component
         *
         * @designToken imageeditor.color
         */
        color?: string;
        /**
         * Height of the component
         *
         * @designToken imageeditor.height
         */
        height?: string;
        /**
         * Duration of the transitions
         *
         * @designToken imageeditor.transition.duration
         */
        transitionDuration?: string;
        /**
         * Opacity of a disabled toolbar button
         *
         * @designToken imageeditor.disabled.opacity
         */
        disabledOpacity?: string;
    }

    interface Toolbar {
        /**
         * Padding of the toolbar
         *
         * @designToken imageeditor.toolbar.padding
         */
        padding?: string;
        /**
         * Gap between the items of the toolbar
         *
         * @designToken imageeditor.toolbar.gap
         */
        gap?: string;
    }

    interface ToolbarButton {
        /**
         * Size of a toolbar button
         *
         * @designToken imageeditor.toolbar.button.size
         */
        size?: string;
        /**
         * Border radius of a toolbar button
         *
         * @designToken imageeditor.toolbar.button.border.radius
         */
        borderRadius?: string;
        /**
         * Color of a toolbar button
         *
         * @designToken imageeditor.toolbar.button.color
         */
        color?: string;
        /**
         * Color of a hovered toolbar button
         *
         * @designToken imageeditor.toolbar.button.hover.color
         */
        hoverColor?: string;
        /**
         * Background of a hovered toolbar button
         *
         * @designToken imageeditor.toolbar.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Color of the button of the open tool
         *
         * @designToken imageeditor.toolbar.button.active.color
         */
        activeColor?: string;
        /**
         * Background of the button of the open tool
         *
         * @designToken imageeditor.toolbar.button.active.background
         */
        activeBackground?: string;
        /**
         * Size of the icons
         *
         * @designToken imageeditor.toolbar.button.icon.size
         */
        iconSize?: string;
        focusRing?: {
            /**
             * Focus ring width of a toolbar button
             *
             * @designToken imageeditor.toolbar.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a toolbar button
             *
             * @designToken imageeditor.toolbar.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a toolbar button
             *
             * @designToken imageeditor.toolbar.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a toolbar button
             *
             * @designToken imageeditor.toolbar.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a toolbar button
             *
             * @designToken imageeditor.toolbar.button.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Panel {
        /**
         * Width of the side panel
         *
         * @designToken imageeditor.panel.width
         */
        width?: string;
        /**
         * Padding of the panel
         *
         * @designToken imageeditor.panel.padding
         */
        padding?: string;
        /**
         * Gap between the groups of the panel
         *
         * @designToken imageeditor.panel.gap
         */
        gap?: string;
        /**
         * Maximum height of the bottom sheet on small containers
         *
         * @designToken imageeditor.panel.sheet.max.height
         */
        sheetMaxHeight?: string;
        /**
         * Shadow of the bottom sheet
         *
         * @designToken imageeditor.panel.sheet.shadow
         */
        sheetShadow?: string;
    }

    interface Label {
        /**
         * Color of the labels
         *
         * @designToken imageeditor.label.color
         */
        color?: string;
        /**
         * Font size of the labels
         *
         * @designToken imageeditor.label.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the labels
         *
         * @designToken imageeditor.label.font.weight
         */
        fontWeight?: string;
    }

    interface Value {
        /**
         * Color of the slider values and the hints
         *
         * @designToken imageeditor.value.color
         */
        color?: string;
        /**
         * Font size of the slider values and the hints
         *
         * @designToken imageeditor.value.font.size
         */
        fontSize?: string;
    }

    interface Option {
        /**
         * Padding of a choice
         *
         * @designToken imageeditor.option.padding
         */
        padding?: string;
        /**
         * Border radius of a choice and a button
         *
         * @designToken imageeditor.option.border.radius
         */
        borderRadius?: string;
        /**
         * Border color of a choice and a button
         *
         * @designToken imageeditor.option.border.color
         */
        borderColor?: string;
        /**
         * Background of a choice and a button
         *
         * @designToken imageeditor.option.background
         */
        background?: string;
        /**
         * Color of a choice and a button
         *
         * @designToken imageeditor.option.color
         */
        color?: string;
        /**
         * Background of a hovered choice or button
         *
         * @designToken imageeditor.option.hover.background
         */
        hoverBackground?: string;
        /**
         * Background of a checked choice
         *
         * @designToken imageeditor.option.checked.background
         */
        checkedBackground?: string;
        /**
         * Color of a checked choice
         *
         * @designToken imageeditor.option.checked.color
         */
        checkedColor?: string;
        /**
         * Border color of a checked choice
         *
         * @designToken imageeditor.option.checked.border.color
         */
        checkedBorderColor?: string;
        focusRing?: {
            /**
             * Focus ring width of a choice or a button
             *
             * @designToken imageeditor.option.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a choice or a button
             *
             * @designToken imageeditor.option.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a choice or a button
             *
             * @designToken imageeditor.option.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a choice or a button
             *
             * @designToken imageeditor.option.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a choice or a button
             *
             * @designToken imageeditor.option.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface PrimaryButton {
        /**
         * Background of the apply button
         *
         * @designToken imageeditor.primary.button.background
         */
        background?: string;
        /**
         * Color of the apply button
         *
         * @designToken imageeditor.primary.button.color
         */
        color?: string;
        /**
         * Background of the hovered apply button
         *
         * @designToken imageeditor.primary.button.hover.background
         */
        hoverBackground?: string;
    }

    interface Stage {
        /**
         * Background around the image
         *
         * @designToken imageeditor.stage.background
         */
        background?: string;
        focusRing?: {
            /**
             * Focus ring width of the stage
             *
             * @designToken imageeditor.stage.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the stage
             *
             * @designToken imageeditor.stage.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the stage
             *
             * @designToken imageeditor.stage.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the stage
             *
             * @designToken imageeditor.stage.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the stage
             *
             * @designToken imageeditor.stage.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Message {
        /**
         * Gap of the messages
         *
         * @designToken imageeditor.message.gap
         */
        gap?: string;
        /**
         * Padding of the messages
         *
         * @designToken imageeditor.message.padding
         */
        padding?: string;
        /**
         * Text color of the messages
         *
         * @designToken imageeditor.message.color
         */
        color?: string;
        /**
         * Font size of the messages
         *
         * @designToken imageeditor.message.font.size
         */
        fontSize?: string;
        /**
         * Border color of the drop zone while an image is dragged over it
         *
         * @designToken imageeditor.message.drag.border.color
         */
        dragBorderColor?: string;
    }

    interface ErrorIcon {
        /**
         * Color of the error icon
         *
         * @designToken imageeditor.error.icon.color
         */
        color?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<ImageEditorDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _ImageEditor Design Tokens_
 *
 * @group components
 * @module imageeditor
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface ImageEditorDesignTokens extends DesignTokens<ImageEditorDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: ImageEditorTokenSections.Root;
    /**
     * Used to pass tokens of the toolbar section
     */
    toolbar?: ImageEditorTokenSections.Toolbar;
    /**
     * Used to pass tokens of the toolbar button section
     */
    toolbarButton?: ImageEditorTokenSections.ToolbarButton;
    /**
     * Used to pass tokens of the panel section
     */
    panel?: ImageEditorTokenSections.Panel;
    /**
     * Used to pass tokens of the label section
     */
    label?: ImageEditorTokenSections.Label;
    /**
     * Used to pass tokens of the value section
     */
    value?: ImageEditorTokenSections.Value;
    /**
     * Used to pass tokens of the option section
     */
    option?: ImageEditorTokenSections.Option;
    /**
     * Used to pass tokens of the primary button section
     */
    primaryButton?: ImageEditorTokenSections.PrimaryButton;
    /**
     * Used to pass tokens of the stage section
     */
    stage?: ImageEditorTokenSections.Stage;
    /**
     * Used to pass tokens of the message section
     */
    message?: ImageEditorTokenSections.Message;
    /**
     * Used to pass tokens of the error icon section
     */
    errorIcon?: ImageEditorTokenSections.ErrorIcon;
}
