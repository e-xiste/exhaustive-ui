/**
 *
 * Barcode Design Tokens
 *
 * @module barcode
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace BarcodeTokenSections {
    interface Root {
        /**
         * Color of the bars and the text of root
         *
         * @designToken barcode.foreground
         */
        foreground?: string;
        /**
         * Color of the background and the quiet zones of root
         *
         * @designToken barcode.background
         */
        background?: string;
        /**
         * Border radius of root
         *
         * @designToken barcode.border.radius
         */
        borderRadius?: string;
    }

    interface Text {
        /**
         * Font family of text
         *
         * @designToken barcode.text.font.family
         */
        fontFamily?: string;
        /**
         * Font weight of text
         *
         * @designToken barcode.text.font.weight
         */
        fontWeight?: string;
    }

    interface Error {
        /**
         * Background of error
         *
         * @designToken barcode.error.background
         */
        background?: string;
        /**
         * Border color of error
         *
         * @designToken barcode.error.border.color
         */
        borderColor?: string;
        /**
         * Color of error
         *
         * @designToken barcode.error.color
         */
        color?: string;
        /**
         * Gap of error
         *
         * @designToken barcode.error.gap
         */
        gap?: string;
        /**
         * Min width of error
         *
         * @designToken barcode.error.min.width
         */
        minWidth?: string;
        /**
         * Padding of error
         *
         * @designToken barcode.error.padding
         */
        padding?: string;
        /**
         * Font size of error
         *
         * @designToken barcode.error.font.size
         */
        fontSize?: string;
    }

    interface ErrorIcon {
        /**
         * Size of error icon
         *
         * @designToken barcode.error.icon.size
         */
        size?: string;
        /**
         * Color of error icon
         *
         * @designToken barcode.error.icon.color
         */
        color?: string;
    }

    interface ErrorTitle {
        /**
         * Font weight of error title
         *
         * @designToken barcode.error.title.font.weight
         */
        fontWeight?: string;
        /**
         * Color of error title
         *
         * @designToken barcode.error.title.color
         */
        color?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<BarcodeDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _Barcode Design Tokens_
 *
 * @group components
 * @module barcode
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface BarcodeDesignTokens extends DesignTokens<BarcodeDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: BarcodeTokenSections.Root;
    /**
     * Used to pass tokens of the text section
     */
    text?: BarcodeTokenSections.Text;
    /**
     * Used to pass tokens of the error section
     */
    error?: BarcodeTokenSections.Error;
    /**
     * Used to pass tokens of the error icon section
     */
    errorIcon?: BarcodeTokenSections.ErrorIcon;
    /**
     * Used to pass tokens of the error title section
     */
    errorTitle?: BarcodeTokenSections.ErrorTitle;
}
