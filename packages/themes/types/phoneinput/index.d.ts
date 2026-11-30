/**
 *
 * PhoneInput Design Tokens
 *
 * @module phoneinput
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace PhoneInputTokenSections {
    interface SelectedCountry {
        /**
         * Gap between the flag and the dial code of selected country
         *
         * @designToken phoneinput.selected.country.gap
         */
        gap?: string;
    }

    interface Flag {
        /**
         * Font size of flag
         *
         * @designToken phoneinput.flag.font.size
         */
        fontSize?: string;
    }

    interface Overlay {
        /**
         * Min width of overlay
         *
         * @designToken phoneinput.overlay.min.width
         */
        minWidth?: string;
    }

    interface Option {
        /**
         * Gap of option
         *
         * @designToken phoneinput.option.gap
         */
        gap?: string;
        /**
         * Dial code color of option
         *
         * @designToken phoneinput.option.dial.code.color
         */
        dialCodeColor?: string;
    }

    interface Separator {
        /**
         * Color of the separator after the preferred countries
         *
         * @designToken phoneinput.separator.color
         */
        color?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<PhoneInputDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _PhoneInput Design Tokens_
 *
 * @group components
 * @module phoneinput
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface PhoneInputDesignTokens extends DesignTokens<PhoneInputDesignTokens> {
    /**
     * Used to pass tokens of the selected country section
     */
    selectedCountry?: PhoneInputTokenSections.SelectedCountry;
    /**
     * Used to pass tokens of the flag section
     */
    flag?: PhoneInputTokenSections.Flag;
    /**
     * Used to pass tokens of the overlay section
     */
    overlay?: PhoneInputTokenSections.Overlay;
    /**
     * Used to pass tokens of the option section
     */
    option?: PhoneInputTokenSections.Option;
    /**
     * Used to pass tokens of the separator section
     */
    separator?: PhoneInputTokenSections.Separator;
}
