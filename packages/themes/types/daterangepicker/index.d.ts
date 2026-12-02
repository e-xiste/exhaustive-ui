/**
 *
 * DateRangePicker Design Tokens
 *
 * @module daterangepicker
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace DateRangePickerTokenSections {
    interface Root {
        /**
         * Transition duration of root
         *
         * @designToken daterangepicker.transition.duration
         */
        transitionDuration?: string;
    }

    interface Dropdown {
        /**
         * Width of dropdown
         *
         * @designToken daterangepicker.dropdown.width
         */
        width?: string;
        sm?: {
            /**
             * Sm width of dropdown
             *
             * @designToken daterangepicker.dropdown.sm.width
             */
            width?: string;
        };
        lg?: {
            /**
             * Lg width of dropdown
             *
             * @designToken daterangepicker.dropdown.lg.width
             */
            width?: string;
        };
        /**
         * Border color of dropdown
         *
         * @designToken daterangepicker.dropdown.border.color
         */
        borderColor?: string;
        /**
         * Hover border color of dropdown
         *
         * @designToken daterangepicker.dropdown.hover.border.color
         */
        hoverBorderColor?: string;
        /**
         * Active border color of dropdown
         *
         * @designToken daterangepicker.dropdown.active.border.color
         */
        activeBorderColor?: string;
        /**
         * Border radius of dropdown
         *
         * @designToken daterangepicker.dropdown.border.radius
         */
        borderRadius?: string;
        focusRing?: {
            /**
             * Focus ring width of dropdown
             *
             * @designToken daterangepicker.dropdown.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of dropdown
             *
             * @designToken daterangepicker.dropdown.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of dropdown
             *
             * @designToken daterangepicker.dropdown.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of dropdown
             *
             * @designToken daterangepicker.dropdown.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of dropdown
             *
             * @designToken daterangepicker.dropdown.focus.ring.shadow
             */
            shadow?: string;
        };
        /**
         * Background of dropdown
         *
         * @designToken daterangepicker.dropdown.background
         */
        background?: string;
        /**
         * Hover background of dropdown
         *
         * @designToken daterangepicker.dropdown.hover.background
         */
        hoverBackground?: string;
        /**
         * Active background of dropdown
         *
         * @designToken daterangepicker.dropdown.active.background
         */
        activeBackground?: string;
        /**
         * Color of dropdown
         *
         * @designToken daterangepicker.dropdown.color
         */
        color?: string;
        /**
         * Hover color of dropdown
         *
         * @designToken daterangepicker.dropdown.hover.color
         */
        hoverColor?: string;
        /**
         * Active color of dropdown
         *
         * @designToken daterangepicker.dropdown.active.color
         */
        activeColor?: string;
    }

    interface ClearButton {
        /**
         * Color of clear button
         *
         * @designToken daterangepicker.clear.button.color
         */
        color?: string;
        /**
         * Hover color of clear button
         *
         * @designToken daterangepicker.clear.button.hover.color
         */
        hoverColor?: string;
        /**
         * Border radius of clear button
         *
         * @designToken daterangepicker.clear.button.border.radius
         */
        borderRadius?: string;
    }

    interface Panel {
        /**
         * Background of panel
         *
         * @designToken daterangepicker.panel.background
         */
        background?: string;
        /**
         * Border color of panel
         *
         * @designToken daterangepicker.panel.border.color
         */
        borderColor?: string;
        /**
         * Color of panel
         *
         * @designToken daterangepicker.panel.color
         */
        color?: string;
        /**
         * Border radius of panel
         *
         * @designToken daterangepicker.panel.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of panel
         *
         * @designToken daterangepicker.panel.shadow
         */
        shadow?: string;
        /**
         * Padding of panel
         *
         * @designToken daterangepicker.panel.padding
         */
        padding?: string;
        /**
         * Gap between the presets and the calendars
         *
         * @designToken daterangepicker.panel.gap
         */
        gap?: string;
    }

    interface Presets {
        /**
         * Min width of presets
         *
         * @designToken daterangepicker.presets.min.width
         */
        minWidth?: string;
        /**
         * Padding of presets
         *
         * @designToken daterangepicker.presets.padding
         */
        padding?: string;
        /**
         * Gap of presets
         *
         * @designToken daterangepicker.presets.gap
         */
        gap?: string;
        /**
         * Border color between the presets and the calendars
         *
         * @designToken daterangepicker.presets.border.color
         */
        borderColor?: string;
    }

    interface Preset {
        /**
         * Padding of preset
         *
         * @designToken daterangepicker.preset.padding
         */
        padding?: string;
        /**
         * Border radius of preset
         *
         * @designToken daterangepicker.preset.border.radius
         */
        borderRadius?: string;
        /**
         * Color of preset
         *
         * @designToken daterangepicker.preset.color
         */
        color?: string;
        /**
         * Focus background of preset
         *
         * @designToken daterangepicker.preset.focus.background
         */
        focusBackground?: string;
        /**
         * Focus color of preset
         *
         * @designToken daterangepicker.preset.focus.color
         */
        focusColor?: string;
        /**
         * Selected background of preset
         *
         * @designToken daterangepicker.preset.selected.background
         */
        selectedBackground?: string;
        /**
         * Selected color of preset
         *
         * @designToken daterangepicker.preset.selected.color
         */
        selectedColor?: string;
        /**
         * Selected focus background of preset
         *
         * @designToken daterangepicker.preset.selected.focus.background
         */
        selectedFocusBackground?: string;
        /**
         * Selected focus color of preset
         *
         * @designToken daterangepicker.preset.selected.focus.color
         */
        selectedFocusColor?: string;
        focusRing?: {
            /**
             * Focus ring width of preset
             *
             * @designToken daterangepicker.preset.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of preset
             *
             * @designToken daterangepicker.preset.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of preset
             *
             * @designToken daterangepicker.preset.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of preset
             *
             * @designToken daterangepicker.preset.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of preset
             *
             * @designToken daterangepicker.preset.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    /* Static Sections */
    type ColorScheme = CS<DateRangePickerDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _DateRangePicker Design Tokens_
 *
 * @group components
 * @module daterangepicker
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface DateRangePickerDesignTokens extends DesignTokens<DateRangePickerDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: DateRangePickerTokenSections.Root;
    /**
     * Used to pass tokens of the dropdown section
     */
    dropdown?: DateRangePickerTokenSections.Dropdown;
    /**
     * Used to pass tokens of the clear button section
     */
    clearButton?: DateRangePickerTokenSections.ClearButton;
    /**
     * Used to pass tokens of the panel section
     */
    panel?: DateRangePickerTokenSections.Panel;
    /**
     * Used to pass tokens of the presets section
     */
    presets?: DateRangePickerTokenSections.Presets;
    /**
     * Used to pass tokens of the preset section
     */
    preset?: DateRangePickerTokenSections.Preset;
}
