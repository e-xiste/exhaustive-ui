/**
 *
 * FormField Design Tokens
 *
 * @module formfield
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace FormFieldTokenSections {
    interface Root {
        /**
         * Gap of root, between the label and the control
         *
         * @designToken formfield.gap
         */
        gap?: string;
    }

    interface Horizontal {
        /**
         * Gap of horizontal, between the label and the control
         *
         * @designToken formfield.horizontal.gap
         */
        gap?: string;
        /**
         * Label width of horizontal
         *
         * @designToken formfield.horizontal.label.width
         */
        labelWidth?: string;
        /**
         * Label padding top of horizontal, to align the label with the text of the control
         *
         * @designToken formfield.horizontal.label.padding.top
         */
        labelPaddingTop?: string;
    }

    interface Label {
        /**
         * Color of label
         *
         * @designToken formfield.label.color
         */
        color?: string;
        /**
         * Disabled color of label and hint
         *
         * @designToken formfield.label.disabled.color
         */
        disabledColor?: string;
        /**
         * Font weight of label
         *
         * @designToken formfield.label.font.weight
         */
        fontWeight?: string;
        /**
         * Font size of label
         *
         * @designToken formfield.label.font.size
         */
        fontSize?: string;
        /**
         * Font size of label in a small field
         *
         * @designToken formfield.label.sm.font.size
         */
        smFontSize?: string;
        /**
         * Font size of label in a large field
         *
         * @designToken formfield.label.lg.font.size
         */
        lgFontSize?: string;
    }

    interface Required {
        /**
         * Color of the required asterisk
         *
         * @designToken formfield.required.color
         */
        color?: string;
    }

    interface Optional {
        /**
         * Color of the optional text
         *
         * @designToken formfield.optional.color
         */
        color?: string;
        /**
         * Font weight of the optional text
         *
         * @designToken formfield.optional.font.weight
         */
        fontWeight?: string;
    }

    interface Message {
        /**
         * Gap of message, between the control and the hint or the errors
         *
         * @designToken formfield.message.gap
         */
        gap?: string;
        /**
         * Font size of hint, errors and counter in a small field
         *
         * @designToken formfield.message.sm.font.size
         */
        smFontSize?: string;
        /**
         * Font size of hint, errors and counter in a large field
         *
         * @designToken formfield.message.lg.font.size
         */
        lgFontSize?: string;
    }

    interface Hint {
        /**
         * Color of hint
         *
         * @designToken formfield.hint.color
         */
        color?: string;
        /**
         * Font size of hint
         *
         * @designToken formfield.hint.font.size
         */
        fontSize?: string;
    }

    interface Error {
        /**
         * Color of error
         *
         * @designToken formfield.error.color
         */
        color?: string;
        /**
         * Font size of error
         *
         * @designToken formfield.error.font.size
         */
        fontSize?: string;
        /**
         * Icon size of error
         *
         * @designToken formfield.error.icon.size
         */
        iconSize?: string;
    }

    interface Counter {
        /**
         * Color of counter
         *
         * @designToken formfield.counter.color
         */
        color?: string;
        /**
         * Font size of counter
         *
         * @designToken formfield.counter.font.size
         */
        fontSize?: string;
    }

    interface Group {
        /**
         * Gap of group, between the checkboxes or radio buttons of a group
         *
         * @designToken formfield.group.gap
         */
        gap?: string;
    }

    interface Invalid {
        /**
         * Border color of the controls while an error is shown
         *
         * @designToken formfield.invalid.border.color
         */
        borderColor?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<FormFieldDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _FormField Design Tokens_
 *
 * @group components
 * @module formfield
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface FormFieldDesignTokens extends DesignTokens<FormFieldDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: FormFieldTokenSections.Root;
    /**
     * Used to pass tokens of the horizontal section
     */
    horizontal?: FormFieldTokenSections.Horizontal;
    /**
     * Used to pass tokens of the label section
     */
    label?: FormFieldTokenSections.Label;
    /**
     * Used to pass tokens of the required section
     */
    required?: FormFieldTokenSections.Required;
    /**
     * Used to pass tokens of the optional section
     */
    optional?: FormFieldTokenSections.Optional;
    /**
     * Used to pass tokens of the message section
     */
    message?: FormFieldTokenSections.Message;
    /**
     * Used to pass tokens of the hint section
     */
    hint?: FormFieldTokenSections.Hint;
    /**
     * Used to pass tokens of the error section
     */
    error?: FormFieldTokenSections.Error;
    /**
     * Used to pass tokens of the counter section
     */
    counter?: FormFieldTokenSections.Counter;
    /**
     * Used to pass tokens of the group section
     */
    group?: FormFieldTokenSections.Group;
    /**
     * Used to pass tokens of the invalid section
     */
    invalid?: FormFieldTokenSections.Invalid;
}
