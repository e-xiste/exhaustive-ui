/**
 *
 * StampDesigner Design Tokens
 *
 * @module stampdesigner
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace StampDesignerTokenSections {
    interface Root {
        /**
         * Gap between the form and the preview
         *
         * @designToken stampdesigner.gap
         */
        gap?: string;
        /**
         * Text color of the component
         *
         * @designToken stampdesigner.color
         */
        color?: string;
        /**
         * Transition duration of the component
         *
         * @designToken stampdesigner.transition.duration
         */
        transitionDuration?: string;
        /**
         * Opacity of the disabled buttons and preview
         *
         * @designToken stampdesigner.disabled.opacity
         */
        disabledOpacity?: string;
    }

    interface Form {
        /**
         * Gap between the groups of fields
         *
         * @designToken stampdesigner.form.gap
         */
        gap?: string;
    }

    interface Section {
        /**
         * Gap between the fields of a group
         *
         * @designToken stampdesigner.section.gap
         */
        gap?: string;
    }

    interface Legend {
        /**
         * Text color of the legend of a group
         *
         * @designToken stampdesigner.legend.color
         */
        color?: string;
        /**
         * Font size of the legend of a group
         *
         * @designToken stampdesigner.legend.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the legend of a group
         *
         * @designToken stampdesigner.legend.font.weight
         */
        fontWeight?: string;
    }

    interface Field {
        /**
         * Gap between the label and the control of a field
         *
         * @designToken stampdesigner.field.gap
         */
        gap?: string;
        /**
         * Gap between the items of a row, like a switch and its label
         *
         * @designToken stampdesigner.field.inline.gap
         */
        inlineGap?: string;
    }

    interface Label {
        /**
         * Text color of a label
         *
         * @designToken stampdesigner.label.color
         */
        color?: string;
        /**
         * Font size of a label
         *
         * @designToken stampdesigner.label.font.size
         */
        fontSize?: string;
        /**
         * Font weight of a label
         *
         * @designToken stampdesigner.label.font.weight
         */
        fontWeight?: string;
    }

    interface Hint {
        /**
         * Text color of the hints, line numbers and slider values
         *
         * @designToken stampdesigner.hint.color
         */
        color?: string;
        /**
         * Font size of the hints, line numbers and slider values
         *
         * @designToken stampdesigner.hint.font.size
         */
        fontSize?: string;
    }

    interface Line {
        /**
         * Gap between the parts of a centre line
         *
         * @designToken stampdesigner.line.gap
         */
        gap?: string;
        /**
         * Minimum width of the name of a centre line
         *
         * @designToken stampdesigner.line.label.width
         */
        labelWidth?: string;
    }

    interface LineButton {
        /**
         * Size of the buttons of a centre line
         *
         * @designToken stampdesigner.line.button.size
         */
        size?: string;
        /**
         * Border radius of the buttons of a centre line
         *
         * @designToken stampdesigner.line.button.border.radius
         */
        borderRadius?: string;
        /**
         * Color of the buttons of a centre line
         *
         * @designToken stampdesigner.line.button.color
         */
        color?: string;
        /**
         * Color of the buttons of a centre line on hover
         *
         * @designToken stampdesigner.line.button.hover.color
         */
        hoverColor?: string;
        /**
         * Background of the buttons of a centre line on hover
         *
         * @designToken stampdesigner.line.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Icon size of the buttons of a centre line
         *
         * @designToken stampdesigner.line.button.icon.size
         */
        iconSize?: string;
        /**
         * Focus ring of the buttons of a centre line
         */
        focusRing?: {
            /**
             * Focus ring width of the buttons of a centre line
             *
             * @designToken stampdesigner.line.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the buttons of a centre line
             *
             * @designToken stampdesigner.line.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the buttons of a centre line
             *
             * @designToken stampdesigner.line.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the buttons of a centre line
             *
             * @designToken stampdesigner.line.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the buttons of a centre line
             *
             * @designToken stampdesigner.line.button.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Swatch {
        /**
         * Size of an ink color
         *
         * @designToken stampdesigner.swatch.size
         */
        size?: string;
        /**
         * Gap between the ink colors
         *
         * @designToken stampdesigner.swatch.gap
         */
        gap?: string;
        /**
         * Border color of an ink color
         *
         * @designToken stampdesigner.swatch.border.color
         */
        borderColor?: string;
        /**
         * Color of the gap between the selected ink color and its ring
         *
         * @designToken stampdesigner.swatch.checked.gap.color
         */
        checkedGapColor?: string;
        /**
         * Color of the ring of the selected ink color
         *
         * @designToken stampdesigner.swatch.checked.ring.color
         */
        checkedRingColor?: string;
        /**
         * Focus ring of an ink color
         */
        focusRing?: {
            /**
             * Focus ring width of an ink color
             *
             * @designToken stampdesigner.swatch.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of an ink color
             *
             * @designToken stampdesigner.swatch.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of an ink color
             *
             * @designToken stampdesigner.swatch.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of an ink color
             *
             * @designToken stampdesigner.swatch.focus.ring.offset
             */
            offset?: string;
        };
    }

    interface Aside {
        /**
         * Gap between the preview and the export buttons
         *
         * @designToken stampdesigner.aside.gap
         */
        gap?: string;
        /**
         * Distance from the top of the viewport of the sticky preview on wide screens
         *
         * @designToken stampdesigner.aside.top
         */
        top?: string;
    }

    interface Preview {
        /**
         * Padding of the preview
         *
         * @designToken stampdesigner.preview.padding
         */
        padding?: string;
        /**
         * Minimum height of the preview
         *
         * @designToken stampdesigner.preview.min.height
         */
        minHeight?: string;
        /**
         * Background color of the paper of the preview
         *
         * @designToken stampdesigner.preview.background
         */
        background?: string;
        /**
         * Color of the grain of the paper of the preview
         *
         * @designToken stampdesigner.preview.grain.color
         */
        grainColor?: string;
        /**
         * Border color of the preview
         *
         * @designToken stampdesigner.preview.border.color
         */
        borderColor?: string;
        /**
         * Border color of the preview when the component is invalid
         *
         * @designToken stampdesigner.preview.invalid.border.color
         */
        invalidBorderColor?: string;
        /**
         * Border radius of the preview
         *
         * @designToken stampdesigner.preview.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of the preview
         *
         * @designToken stampdesigner.preview.shadow
         */
        shadow?: string;
        /**
         * Maximum width of the stamp in the preview
         *
         * @designToken stampdesigner.preview.stamp.max.width
         */
        stampMaxWidth?: string;
    }

    interface Stamp {
        /**
         * Default width of a Stamp component
         *
         * @designToken stampdesigner.stamp.width
         */
        width?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<StampDesignerDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _StampDesigner Design Tokens_
 *
 * @group components
 * @module stampdesigner
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface StampDesignerDesignTokens extends DesignTokens<StampDesignerDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: StampDesignerTokenSections.Root;
    /**
     * Used to pass tokens of the form section
     */
    form?: StampDesignerTokenSections.Form;
    /**
     * Used to pass tokens of the section section
     */
    section?: StampDesignerTokenSections.Section;
    /**
     * Used to pass tokens of the legend section
     */
    legend?: StampDesignerTokenSections.Legend;
    /**
     * Used to pass tokens of the field section
     */
    field?: StampDesignerTokenSections.Field;
    /**
     * Used to pass tokens of the label section
     */
    label?: StampDesignerTokenSections.Label;
    /**
     * Used to pass tokens of the hint section
     */
    hint?: StampDesignerTokenSections.Hint;
    /**
     * Used to pass tokens of the line section
     */
    line?: StampDesignerTokenSections.Line;
    /**
     * Used to pass tokens of the line button section
     */
    lineButton?: StampDesignerTokenSections.LineButton;
    /**
     * Used to pass tokens of the swatch section
     */
    swatch?: StampDesignerTokenSections.Swatch;
    /**
     * Used to pass tokens of the aside section
     */
    aside?: StampDesignerTokenSections.Aside;
    /**
     * Used to pass tokens of the preview section
     */
    preview?: StampDesignerTokenSections.Preview;
    /**
     * Used to pass tokens of the stamp section
     */
    stamp?: StampDesignerTokenSections.Stamp;
}
