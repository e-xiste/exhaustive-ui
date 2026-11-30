/**
 *
 * QRCode Design Tokens
 *
 * @module qrcode
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace QRCodeTokenSections {
    interface Root {
        /**
         * Color of the dark modules of root
         *
         * @designToken qrcode.foreground
         */
        foreground?: string;
        /**
         * Color of the light modules and the quiet zone of root
         *
         * @designToken qrcode.background
         */
        background?: string;
        /**
         * Border radius of root
         *
         * @designToken qrcode.border.radius
         */
        borderRadius?: string;
        /**
         * Transition duration of root
         *
         * @designToken qrcode.transition.duration
         */
        transitionDuration?: string;
    }

    interface Icon {
        /**
         * Border radius of icon
         *
         * @designToken qrcode.icon.border.radius
         */
        borderRadius?: string;
    }

    interface Overlay {
        /**
         * Background of overlay
         *
         * @designToken qrcode.overlay.background
         */
        background?: string;
        /**
         * Color of overlay
         *
         * @designToken qrcode.overlay.color
         */
        color?: string;
        /**
         * Gap of overlay
         *
         * @designToken qrcode.overlay.gap
         */
        gap?: string;
        /**
         * Padding of overlay
         *
         * @designToken qrcode.overlay.padding
         */
        padding?: string;
        /**
         * Font size of overlay
         *
         * @designToken qrcode.overlay.font.size
         */
        fontSize?: string;
        /**
         * Font weight of overlay
         *
         * @designToken qrcode.overlay.font.weight
         */
        fontWeight?: string;
    }

    interface StatusIcon {
        /**
         * Size of status icon
         *
         * @designToken qrcode.status.icon.size
         */
        size?: string;
        /**
         * Color of status icon
         *
         * @designToken qrcode.status.icon.color
         */
        color?: string;
        /**
         * Scanned color of status icon
         *
         * @designToken qrcode.status.icon.scanned.color
         */
        scannedColor?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<QRCodeDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _QRCode Design Tokens_
 *
 * @group components
 * @module qrcode
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface QRCodeDesignTokens extends DesignTokens<QRCodeDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: QRCodeTokenSections.Root;
    /**
     * Used to pass tokens of the icon section
     */
    icon?: QRCodeTokenSections.Icon;
    /**
     * Used to pass tokens of the overlay section
     */
    overlay?: QRCodeTokenSections.Overlay;
    /**
     * Used to pass tokens of the status icon section
     */
    statusIcon?: QRCodeTokenSections.StatusIcon;
}
