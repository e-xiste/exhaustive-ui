/**
 *
 * SignaturePad Design Tokens
 *
 * @module signaturepad
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace SignaturePadTokenSections {
    interface Root {
        /**
         * Width of the component when it is not fluid
         *
         * @designToken signaturepad.width
         */
        width?: string;
        /**
         * Gap between the tabs, the pad and the toolbar
         *
         * @designToken signaturepad.gap
         */
        gap?: string;
        /**
         * Transition duration of the component
         *
         * @designToken signaturepad.transition.duration
         */
        transitionDuration?: string;
        /**
         * Opacity of the disabled tabs and buttons and of a disabled signature
         *
         * @designToken signaturepad.disabled.opacity
         */
        disabledOpacity?: string;
        /**
         * Color of the strokes on the screen when penColor is not set
         *
         * @designToken signaturepad.pen.color
         */
        penColor?: string;
        /**
         * Color of the strokes in the exported images and SVG when penColor is not set
         *
         * @designToken signaturepad.export.pen.color
         */
        exportPenColor?: string;
    }

    interface TabList {
        /**
         * Gap between the tabs
         *
         * @designToken signaturepad.tab.list.gap
         */
        gap?: string;
        /**
         * Border color under the tabs
         *
         * @designToken signaturepad.tab.list.border.color
         */
        borderColor?: string;
    }

    interface Tab {
        /**
         * Padding of a tab
         *
         * @designToken signaturepad.tab.padding
         */
        padding?: string;
        /**
         * Text color of a tab
         *
         * @designToken signaturepad.tab.color
         */
        color?: string;
        /**
         * Text color of a tab on hover
         *
         * @designToken signaturepad.tab.hover.color
         */
        hoverColor?: string;
        /**
         * Text color of the active tab
         *
         * @designToken signaturepad.tab.active.color
         */
        activeColor?: string;
        /**
         * Border color under the active tab
         *
         * @designToken signaturepad.tab.active.border.color
         */
        activeBorderColor?: string;
        /**
         * Font size of a tab
         *
         * @designToken signaturepad.tab.font.size
         */
        fontSize?: string;
        /**
         * Font weight of a tab
         *
         * @designToken signaturepad.tab.font.weight
         */
        fontWeight?: string;
        /**
         * Border radius of a tab
         *
         * @designToken signaturepad.tab.border.radius
         */
        borderRadius?: string;
        focusRing?: {
            /**
             * Focus ring width of a tab
             *
             * @designToken signaturepad.tab.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a tab
             *
             * @designToken signaturepad.tab.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a tab
             *
             * @designToken signaturepad.tab.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a tab
             *
             * @designToken signaturepad.tab.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a tab
             *
             * @designToken signaturepad.tab.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Pad {
        /**
         * Height of the pad
         *
         * @designToken signaturepad.pad.height
         */
        height?: string;
        /**
         * Background of the pad
         *
         * @designToken signaturepad.pad.background
         */
        background?: string;
        /**
         * Background of the pad in the filled variant
         *
         * @designToken signaturepad.pad.filled.background
         */
        filledBackground?: string;
        /**
         * Background of the disabled pad
         *
         * @designToken signaturepad.pad.disabled.background
         */
        disabledBackground?: string;
        /**
         * Border color of the pad
         *
         * @designToken signaturepad.pad.border.color
         */
        borderColor?: string;
        /**
         * Border color of the pad on hover
         *
         * @designToken signaturepad.pad.hover.border.color
         */
        hoverBorderColor?: string;
        /**
         * Border color of the pad while drawing
         *
         * @designToken signaturepad.pad.focus.border.color
         */
        focusBorderColor?: string;
        /**
         * Border color of an invalid pad
         *
         * @designToken signaturepad.pad.invalid.border.color
         */
        invalidBorderColor?: string;
        /**
         * Border radius of the pad
         *
         * @designToken signaturepad.pad.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of the pad
         *
         * @designToken signaturepad.pad.shadow
         */
        shadow?: string;
        focusRing?: {
            /**
             * Focus ring width of the pad
             *
             * @designToken signaturepad.pad.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the pad
             *
             * @designToken signaturepad.pad.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the pad
             *
             * @designToken signaturepad.pad.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the pad
             *
             * @designToken signaturepad.pad.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the pad
             *
             * @designToken signaturepad.pad.focus.ring.shadow
             */
            shadow?: string;
        };
        sm?: {
            /**
             * Height of the small pad
             *
             * @designToken signaturepad.pad.sm.height
             */
            height?: string;
        };
        lg?: {
            /**
             * Height of the large pad
             *
             * @designToken signaturepad.pad.lg.height
             */
            height?: string;
        };
    }

    interface Baseline {
        /**
         * Distance between the ends of the line and the sides of the pad
         *
         * @designToken signaturepad.baseline.inset
         */
        inset?: string;
        /**
         * Thickness of the line under the signature
         *
         * @designToken signaturepad.baseline.width
         */
        width?: string;
        /**
         * Style of the line under the signature
         *
         * @designToken signaturepad.baseline.style
         */
        style?: string;
        /**
         * Color of the line under the signature
         *
         * @designToken signaturepad.baseline.color
         */
        color?: string;
    }

    interface Placeholder {
        /**
         * Color of the text of the empty pad
         *
         * @designToken signaturepad.placeholder.color
         */
        color?: string;
        /**
         * Font size of the text of the empty pad
         *
         * @designToken signaturepad.placeholder.font.size
         */
        fontSize?: string;
    }

    interface TypedLabel {
        /**
         * Gap between the label and the typed signature input
         *
         * @designToken signaturepad.typed.label.gap
         */
        gap?: string;
        /**
         * Color of the label of the typed signature input
         *
         * @designToken signaturepad.typed.label.color
         */
        color?: string;
        /**
         * Font size of the label of the typed signature input
         *
         * @designToken signaturepad.typed.label.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the label of the typed signature input
         *
         * @designToken signaturepad.typed.label.font.weight
         */
        fontWeight?: string;
    }

    interface TypedInput {
        /**
         * Font size of the typed signature input
         *
         * @designToken signaturepad.typed.input.font.size
         */
        fontSize?: string;
    }

    interface Toolbar {
        /**
         * Gap between the toolbar buttons
         *
         * @designToken signaturepad.toolbar.gap
         */
        gap?: string;
    }

    interface Button {
        /**
         * Height and minimum width of a toolbar button
         *
         * @designToken signaturepad.button.size
         */
        size?: string;
        /**
         * Horizontal padding of a toolbar button
         *
         * @designToken signaturepad.button.padding
         */
        padding?: string;
        /**
         * Gap between the icon and the label of a toolbar button
         *
         * @designToken signaturepad.button.gap
         */
        gap?: string;
        /**
         * Border radius of a toolbar button
         *
         * @designToken signaturepad.button.border.radius
         */
        borderRadius?: string;
        /**
         * Color of a toolbar button
         *
         * @designToken signaturepad.button.color
         */
        color?: string;
        /**
         * Color of a toolbar button on hover
         *
         * @designToken signaturepad.button.hover.color
         */
        hoverColor?: string;
        /**
         * Background of a toolbar button on hover
         *
         * @designToken signaturepad.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Font size of a toolbar button
         *
         * @designToken signaturepad.button.font.size
         */
        fontSize?: string;
        /**
         * Font weight of a toolbar button
         *
         * @designToken signaturepad.button.font.weight
         */
        fontWeight?: string;
        /**
         * Size of the icon of a toolbar button
         *
         * @designToken signaturepad.button.icon.size
         */
        iconSize?: string;
        focusRing?: {
            /**
             * Focus ring width of a toolbar button
             *
             * @designToken signaturepad.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a toolbar button
             *
             * @designToken signaturepad.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a toolbar button
             *
             * @designToken signaturepad.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a toolbar button
             *
             * @designToken signaturepad.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a toolbar button
             *
             * @designToken signaturepad.button.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    /* Static Sections */
    type ColorScheme = CS<SignaturePadDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _SignaturePad Design Tokens_
 *
 * @group components
 * @module signaturepad
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface SignaturePadDesignTokens extends DesignTokens<SignaturePadDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: SignaturePadTokenSections.Root;
    /**
     * Used to pass tokens of the tab list section
     */
    tabList?: SignaturePadTokenSections.TabList;
    /**
     * Used to pass tokens of the tab section
     */
    tab?: SignaturePadTokenSections.Tab;
    /**
     * Used to pass tokens of the pad section
     */
    pad?: SignaturePadTokenSections.Pad;
    /**
     * Used to pass tokens of the baseline section
     */
    baseline?: SignaturePadTokenSections.Baseline;
    /**
     * Used to pass tokens of the placeholder section
     */
    placeholder?: SignaturePadTokenSections.Placeholder;
    /**
     * Used to pass tokens of the typed label section
     */
    typedLabel?: SignaturePadTokenSections.TypedLabel;
    /**
     * Used to pass tokens of the typed input section
     */
    typedInput?: SignaturePadTokenSections.TypedInput;
    /**
     * Used to pass tokens of the toolbar section
     */
    toolbar?: SignaturePadTokenSections.Toolbar;
    /**
     * Used to pass tokens of the button section
     */
    button?: SignaturePadTokenSections.Button;
}
