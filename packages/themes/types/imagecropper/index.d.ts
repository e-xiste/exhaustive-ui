/**
 *
 * ImageCropper Design Tokens
 *
 * @module imagecropper
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace ImageCropperTokenSections {
    interface Root {
        /**
         * Background of the area around the image
         *
         * @designToken imagecropper.background
         */
        background?: string;
        /**
         * Height of the component
         *
         * @designToken imagecropper.height
         */
        height?: string;
        /**
         * Border radius of the component
         *
         * @designToken imagecropper.border.radius
         */
        borderRadius?: string;
        /**
         * Duration of the zoom and rotation transitions of the keyboard and the methods
         *
         * @designToken imagecropper.transition.duration
         */
        transitionDuration?: string;
    }

    interface Overlay {
        /**
         * Background that dims the image around the crop area
         *
         * @designToken imagecropper.overlay.background
         */
        background?: string;
    }

    interface CropArea {
        /**
         * Border width of the crop area
         *
         * @designToken imagecropper.crop.area.border.width
         */
        borderWidth?: string;
        /**
         * Border color of the crop area
         *
         * @designToken imagecropper.crop.area.border.color
         */
        borderColor?: string;
        focusRing?: {
            /**
             * Focus ring width of the crop area
             *
             * @designToken imagecropper.crop.area.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the crop area
             *
             * @designToken imagecropper.crop.area.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the crop area
             *
             * @designToken imagecropper.crop.area.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the crop area
             *
             * @designToken imagecropper.crop.area.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the crop area
             *
             * @designToken imagecropper.crop.area.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Grid {
        /**
         * Color of the grid lines
         *
         * @designToken imagecropper.grid.color
         */
        color?: string;
        /**
         * Width of the grid lines
         *
         * @designToken imagecropper.grid.width
         */
        width?: string;
    }

    interface Handle {
        /**
         * Size of a resize handle
         *
         * @designToken imagecropper.handle.size
         */
        size?: string;
        /**
         * Background of a resize handle
         *
         * @designToken imagecropper.handle.background
         */
        background?: string;
        /**
         * Border color of a resize handle
         *
         * @designToken imagecropper.handle.border.color
         */
        borderColor?: string;
        /**
         * Border radius of a resize handle
         *
         * @designToken imagecropper.handle.border.radius
         */
        borderRadius?: string;
    }

    interface Message {
        /**
         * Gap between the icon and the text of the loading, error and empty messages
         *
         * @designToken imagecropper.message.gap
         */
        gap?: string;
        /**
         * Padding of the messages
         *
         * @designToken imagecropper.message.padding
         */
        padding?: string;
        /**
         * Text color of the messages
         *
         * @designToken imagecropper.message.color
         */
        color?: string;
        /**
         * Font size of the messages
         *
         * @designToken imagecropper.message.font.size
         */
        fontSize?: string;
    }

    interface ErrorIcon {
        /**
         * Color of the error icon
         *
         * @designToken imagecropper.error.icon.color
         */
        color?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<ImageCropperDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _ImageCropper Design Tokens_
 *
 * @group components
 * @module imagecropper
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface ImageCropperDesignTokens extends DesignTokens<ImageCropperDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: ImageCropperTokenSections.Root;
    /**
     * Used to pass tokens of the overlay section
     */
    overlay?: ImageCropperTokenSections.Overlay;
    /**
     * Used to pass tokens of the crop area section
     */
    cropArea?: ImageCropperTokenSections.CropArea;
    /**
     * Used to pass tokens of the grid section
     */
    grid?: ImageCropperTokenSections.Grid;
    /**
     * Used to pass tokens of the handle section
     */
    handle?: ImageCropperTokenSections.Handle;
    /**
     * Used to pass tokens of the message section
     */
    message?: ImageCropperTokenSections.Message;
    /**
     * Used to pass tokens of the error icon section
     */
    errorIcon?: ImageCropperTokenSections.ErrorIcon;
}
