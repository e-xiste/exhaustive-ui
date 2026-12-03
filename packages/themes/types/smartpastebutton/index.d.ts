/**
 *
 * SmartPasteButton Design Tokens
 *
 * @module smartpastebutton
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace SmartPasteButtonTokenSections {
    interface Root {
        /**
         * Gap of root
         *
         * @designToken smartpastebutton.gap
         */
        gap?: string;
        /**
         * Transition duration of root
         *
         * @designToken smartpastebutton.transition.duration
         */
        transitionDuration?: string;
    }

    interface Icon {
        /**
         * Size of the icon
         *
         * @designToken smartpastebutton.icon.size
         */
        size?: string;
    }

    interface Error {
        /**
         * Color of the error message
         *
         * @designToken smartpastebutton.error.color
         */
        color?: string;
    }

    interface Dialog {
        /**
         * Width of the dialog
         *
         * @designToken smartpastebutton.dialog.width
         */
        width?: string;
        /**
         * Padding of the dialog
         *
         * @designToken smartpastebutton.dialog.padding
         */
        padding?: string;
        /**
         * Gap of the dialog
         *
         * @designToken smartpastebutton.dialog.gap
         */
        gap?: string;
        /**
         * Background of the dialog
         *
         * @designToken smartpastebutton.dialog.background
         */
        background?: string;
        /**
         * Border color of the dialog
         *
         * @designToken smartpastebutton.dialog.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the dialog
         *
         * @designToken smartpastebutton.dialog.border.radius
         */
        borderRadius?: string;
        /**
         * Color of the dialog
         *
         * @designToken smartpastebutton.dialog.color
         */
        color?: string;
        /**
         * Shadow of the dialog
         *
         * @designToken smartpastebutton.dialog.shadow
         */
        shadow?: string;
        /**
         * Backdrop of the dialog
         *
         * @designToken smartpastebutton.dialog.backdrop
         */
        backdrop?: string;
        /**
         * Title font size of the dialog
         *
         * @designToken smartpastebutton.dialog.title.font.size
         */
        titleFontSize?: string;
        /**
         * Title font weight of the dialog
         *
         * @designToken smartpastebutton.dialog.title.font.weight
         */
        titleFontWeight?: string;
        /**
         * Description color of the dialog
         *
         * @designToken smartpastebutton.dialog.description.color
         */
        descriptionColor?: string;
    }

    interface PasteInput {
        /**
         * Padding of the textarea where the text is pasted
         *
         * @designToken smartpastebutton.paste.input.padding
         */
        padding?: string;
        /**
         * Background of the textarea where the text is pasted
         *
         * @designToken smartpastebutton.paste.input.background
         */
        background?: string;
        /**
         * Border color of the textarea where the text is pasted
         *
         * @designToken smartpastebutton.paste.input.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the textarea where the text is pasted
         *
         * @designToken smartpastebutton.paste.input.border.radius
         */
        borderRadius?: string;
        /**
         * Color of the textarea where the text is pasted
         *
         * @designToken smartpastebutton.paste.input.color
         */
        color?: string;
        /**
         * Focus border color of the textarea where the text is pasted
         *
         * @designToken smartpastebutton.paste.input.focus.border.color
         */
        focusBorderColor?: string;
        /**
         * Focus ring of the textarea where the text is pasted
         */
        focusRing?: {
            /**
             * Focus ring width of the textarea where the text is pasted
             *
             * @designToken smartpastebutton.paste.input.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the textarea where the text is pasted
             *
             * @designToken smartpastebutton.paste.input.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the textarea where the text is pasted
             *
             * @designToken smartpastebutton.paste.input.focus.ring.color
             */
            color?: string;
        };
    }

    interface Preview {
        /**
         * Gap of the list of values to check
         *
         * @designToken smartpastebutton.preview.gap
         */
        gap?: string;
        /**
         * Check color of the list of values to check
         *
         * @designToken smartpastebutton.preview.check.color
         */
        checkColor?: string;
        /**
         * Label font weight of the list of values to check
         *
         * @designToken smartpastebutton.preview.label.font.weight
         */
        labelFontWeight?: string;
        /**
         * Value color of the list of values to check
         *
         * @designToken smartpastebutton.preview.value.color
         */
        valueColor?: string;
    }

    interface Filled {
        /**
         * Ring width of the filled fields
         *
         * @designToken smartpastebutton.filled.ring.width
         */
        ringWidth?: string;
        /**
         * Ring color of the filled fields
         *
         * @designToken smartpastebutton.filled.ring.color
         */
        ringColor?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<SmartPasteButtonDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _SmartPasteButton Design Tokens_
 *
 * @group components
 * @module smartpastebutton
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface SmartPasteButtonDesignTokens extends DesignTokens<SmartPasteButtonDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: SmartPasteButtonTokenSections.Root;
    /**
     * Used to pass tokens of the icon section
     */
    icon?: SmartPasteButtonTokenSections.Icon;
    /**
     * Used to pass tokens of the error section
     */
    error?: SmartPasteButtonTokenSections.Error;
    /**
     * Used to pass tokens of the dialog section
     */
    dialog?: SmartPasteButtonTokenSections.Dialog;
    /**
     * Used to pass tokens of the paste input section
     */
    pasteInput?: SmartPasteButtonTokenSections.PasteInput;
    /**
     * Used to pass tokens of the preview section
     */
    preview?: SmartPasteButtonTokenSections.Preview;
    /**
     * Used to pass tokens of the filled section
     */
    filled?: SmartPasteButtonTokenSections.Filled;
}
