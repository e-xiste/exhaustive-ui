import { Injectable } from '@angular/core';
import { style as daterangepicker_style } from '@exhaustive-ui/styles/daterangepicker';
import { BaseStyle } from '@exhaustive-ui/core/base';

const style = /*css*/ `
    ${daterangepicker_style}

    /* For Exhaustive: the ng-invalid fallback applies only while [invalid] is not bound */
    .p-daterangepicker.ng-invalid.ng-dirty:not([data-p-invalid]) .p-daterangepicker-input {
        border-color: dt('inputtext.invalid.border.color');
    }
`;

const classes = {
    root: ({ instance }) => [
        'p-daterangepicker p-component p-inputwrapper',
        {
            'p-invalid': instance.$invalid(),
            'p-focus': instance.focused(),
            'p-disabled': instance.$disabled(),
            'p-inputwrapper-filled': instance.hasValue(),
            'p-inputwrapper-focus': (instance.focused() || instance.overlayVisible()) && !instance.$disabled(),
            'p-daterangepicker-fluid': instance.hasFluid,
            'p-daterangepicker-inline': instance.inline(),
            'p-daterangepicker-sm': instance.size() === 'small',
            'p-daterangepicker-lg': instance.size() === 'large'
        }
    ],
    pcInputText: 'p-daterangepicker-input',
    clearButton: 'p-daterangepicker-clear-button',
    dropdown: 'p-daterangepicker-dropdown',
    panel: ({ instance }) => ['p-daterangepicker-panel p-component', { 'p-daterangepicker-panel-inline': instance.inline(), 'p-disabled': instance.$disabled() }],
    header: 'p-daterangepicker-header',
    content: 'p-daterangepicker-content',
    presets: 'p-daterangepicker-presets',
    presetList: 'p-daterangepicker-preset-list',
    preset: ({ preset, active, focused }) => [
        'p-daterangepicker-preset',
        {
            'p-daterangepicker-preset-active': active,
            'p-daterangepicker-preset-focused': focused,
            'p-daterangepicker-preset-custom': preset.custom,
            'p-disabled': preset.disabled
        }
    ],
    calendars: 'p-daterangepicker-calendars',
    pcDatePicker: 'p-daterangepicker-datepicker',
    footer: 'p-daterangepicker-footer'
};

@Injectable()
export class DateRangePickerStyle extends BaseStyle {
    name = 'daterangepicker';

    style = style;

    classes = classes;
}

/**
 *
 * DateRangePicker selects a range of dates with two months side by side and a list of presets.
 *
 * [Live Demo](https://exhaustive-ui.com/daterangepicker/)
 *
 * @module daterangepickerstyle
 * @deprecated since 22.15.0, use DatePicker with selectionMode="range" and presets; removed in 23.
 *
 */
export enum DateRangePickerClasses {
    /**
     * Class name of the root element
     */
    root = 'p-daterangepicker',
    /**
     * Class name of the input element
     */
    pcInputText = 'p-daterangepicker-input',
    /**
     * Class name of the clear button
     */
    clearButton = 'p-daterangepicker-clear-button',
    /**
     * Class name of the button that opens the panel
     */
    dropdown = 'p-daterangepicker-dropdown',
    /**
     * Class name of the panel
     */
    panel = 'p-daterangepicker-panel',
    /**
     * Class name of the header of the panel
     */
    header = 'p-daterangepicker-header',
    /**
     * Class name of the content of the panel
     */
    content = 'p-daterangepicker-content',
    /**
     * Class name of the container of the presets
     */
    presets = 'p-daterangepicker-presets',
    /**
     * Class name of the list of the presets
     */
    presetList = 'p-daterangepicker-preset-list',
    /**
     * Class name of a preset
     */
    preset = 'p-daterangepicker-preset',
    /**
     * Class name of the container of the calendars
     */
    calendars = 'p-daterangepicker-calendars',
    /**
     * Class name of the DatePicker of the calendars
     */
    pcDatePicker = 'p-daterangepicker-datepicker',
    /**
     * Class name of the footer of the panel
     */
    footer = 'p-daterangepicker-footer'
}

export interface DateRangePickerStyle extends BaseStyle {}
