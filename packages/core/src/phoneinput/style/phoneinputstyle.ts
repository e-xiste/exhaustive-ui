import { Injectable } from '@angular/core';
import { style as phoneinput_style } from '@exhaustive-ui/styles/phoneinput';
import { BaseStyle } from '@exhaustive-ui/core/base';

const style = /*css*/ `
    ${phoneinput_style}

    /* For Exhaustive: the ng-invalid fallback applies only while [invalid] is not bound */
    .p-phoneinput.ng-invalid.ng-dirty:not([data-p-invalid]) .p-phoneinput-input,
    .p-phoneinput.ng-invalid.ng-dirty:not([data-p-invalid]) .p-phoneinput-country-select {
        border-color: dt('inputtext.invalid.border.color');
    }
`;

const classes = {
    root: ({ instance }) => [
        'p-phoneinput p-component p-inputwrapper',
        {
            'p-invalid': instance.$invalid(),
            'p-focus': instance.focused(),
            'p-inputwrapper-filled': instance.$filled() || !!instance.displayText(),
            'p-inputwrapper-focus': instance.focused() && !instance.$disabled(),
            'p-phoneinput-fluid': instance.hasFluid
        }
    ],
    pcCountrySelect: 'p-phoneinput-country-select',
    overlay: 'p-phoneinput-overlay',
    selectedCountry: 'p-phoneinput-selected-country',
    country: ({ lastPreferred }) => ['p-phoneinput-country', { 'p-phoneinput-country-last-preferred': lastPreferred }],
    flag: 'p-phoneinput-flag',
    countryName: 'p-phoneinput-country-name',
    dialCode: 'p-phoneinput-dial-code',
    input: 'p-phoneinput-input'
};

@Injectable()
export class PhoneInputStyle extends BaseStyle {
    name = 'phoneinput';

    style = style;

    classes = classes;
}

/**
 *
 * PhoneInput enters an international phone number: a searchable country Select and a number input formatted as you type.
 *
 * [Live Demo](https://exhaustive-ui.com/phoneinput/)
 *
 * @module phoneinputstyle
 *
 */
export enum PhoneInputClasses {
    /**
     * Class name of the root element
     */
    root = 'p-phoneinput',
    /**
     * Class name of the country Select
     */
    pcCountrySelect = 'p-phoneinput-country-select',
    /**
     * Class name of the overlay of the country Select
     */
    overlay = 'p-phoneinput-overlay',
    /**
     * Class name of the selected country
     */
    selectedCountry = 'p-phoneinput-selected-country',
    /**
     * Class name of a country in the list
     */
    country = 'p-phoneinput-country',
    /**
     * Class name of a flag
     */
    flag = 'p-phoneinput-flag',
    /**
     * Class name of the name of a country
     */
    countryName = 'p-phoneinput-country-name',
    /**
     * Class name of a dial code
     */
    dialCode = 'p-phoneinput-dial-code',
    /**
     * Class name of the number input
     */
    input = 'p-phoneinput-input'
}

export interface PhoneInputStyle extends BaseStyle {}
