import { TemplateRef } from '@angular/core';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { DatePickerPassThrough } from '@exhaustive-ui/core/types/datepicker';
import type { InputTextPassThrough } from '@exhaustive-ui/core/types/inputtext';
import type { OverlayPassThrough } from '@exhaustive-ui/core/types/overlay';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link DateRangePicker.pt}
 * @group Interface
 */
export interface DateRangePickerPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the InputText of the range.
     * @see {@link InputTextPassThrough}
     */
    pcInputText?: InputTextPassThrough;
    /**
     * Used to pass attributes to the clear button.
     */
    clearButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the button that opens the panel.
     */
    dropdown?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the icon of the button that opens the panel.
     */
    dropdownIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the Overlay component.
     * @see {@link OverlayPassThrough}
     */
    pcOverlay?: OverlayPassThrough;
    /**
     * Used to pass attributes to the panel's DOM element.
     */
    panel?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the container of the presets.
     */
    presets?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the list of the presets.
     */
    presetList?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to a preset of the list.
     */
    preset?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the container of the calendars.
     */
    calendars?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the DatePicker component of the calendars.
     * @see {@link DatePickerPassThrough}
     */
    pcDatePicker?: DatePickerPassThrough;
}

/**
 * Defines valid pass-through options in DateRangePicker component.
 * @see {@link DateRangePickerPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type DateRangePickerPassThrough<I = unknown> = PassThrough<I, DateRangePickerPassThroughOptions<I>>;

/**
 * A date range: the first and the last day, both included.
 * @group Types
 */
export type DateRange = [Date, Date];

/**
 * Keys of the built-in presets. The weeks start on the first day of the week of the locale, or on `firstDayOfWeek`.
 * - `today`, `yesterday`
 * - `last7Days`, `last30Days`, `last90Days`: the last days, today included.
 * - `thisWeek`, `lastWeek`: the whole week.
 * - `thisMonth`, `lastMonth`: the whole month.
 * - `thisYear`, `lastYear`: the whole year.
 * - `monthToDate`, `yearToDate`: from the first day of the month or of the year to today.
 * @group Types
 */
export type DateRangePresetKey = 'today' | 'yesterday' | 'last7Days' | 'last30Days' | 'last90Days' | 'thisWeek' | 'lastWeek' | 'thisMonth' | 'lastMonth' | 'thisYear' | 'lastYear' | 'monthToDate' | 'yearToDate';

/**
 * A custom preset.
 * @group Interface
 */
export interface DateRangePreset {
    /**
     * Unique key of the preset; the label is used when it is not set.
     */
    key?: string;
    /**
     * Text of the preset in the list.
     */
    label: string;
    /**
     * The range of the preset, or a function that computes it when the list opens and when it is picked.
     */
    range: DateRange | (() => DateRange);
    /**
     * Whether the preset cannot be picked.
     */
    disabled?: boolean;
}

/**
 * A preset as listed by the component, with its computed range.
 * @group Interface
 */
export interface DateRangePickerPresetOption {
    /**
     * Unique key of the preset: the built-in key, the key of a custom preset or its label, or `custom` for the custom range item.
     */
    key: string;
    /**
     * Text of the preset.
     */
    label: string;
    /**
     * Range of the preset, clamped to the minimum and maximum dates; null for the custom range item.
     */
    range: DateRange | null;
    /**
     * Whether the preset cannot be picked: disabled by its definition, or outside the minimum and maximum dates.
     */
    disabled: boolean;
    /**
     * Whether the item is the custom range item.
     */
    custom: boolean;
}

/**
 * Texts of DateRangePicker. `{0}` and `{1}` are replaced by the start and the end dates, `{2}` by the label of the preset.
 * @group Interface
 */
export interface DateRangePickerLabels {
    /**
     * Accessible name of the input when no label is associated with it.
     */
    inputLabel: string;
    /**
     * Accessible name of the panel and of the button that opens it.
     */
    chooseRangeLabel: string;
    /**
     * Accessible name of the list of presets.
     */
    presetsLabel: string;
    /**
     * Accessible name of the clear button.
     */
    clearLabel: string;
    /**
     * Text of the custom range item.
     */
    custom: string;
    /**
     * Text of the `today` preset.
     */
    today: string;
    /**
     * Text of the `yesterday` preset.
     */
    yesterday: string;
    /**
     * Text of the `last7Days` preset.
     */
    last7Days: string;
    /**
     * Text of the `last30Days` preset.
     */
    last30Days: string;
    /**
     * Text of the `last90Days` preset.
     */
    last90Days: string;
    /**
     * Text of the `thisWeek` preset.
     */
    thisWeek: string;
    /**
     * Text of the `lastWeek` preset.
     */
    lastWeek: string;
    /**
     * Text of the `thisMonth` preset.
     */
    thisMonth: string;
    /**
     * Text of the `lastMonth` preset.
     */
    lastMonth: string;
    /**
     * Text of the `thisYear` preset.
     */
    thisYear: string;
    /**
     * Text of the `lastYear` preset.
     */
    lastYear: string;
    /**
     * Text of the `monthToDate` preset.
     */
    monthToDate: string;
    /**
     * Text of the `yearToDate` preset.
     */
    yearToDate: string;
    /**
     * Announced when a range is selected.
     */
    rangeSelectedMessage: string;
    /**
     * Announced when a preset is picked.
     */
    presetSelectedMessage: string;
    /**
     * Announced when the start date is picked in the calendars.
     */
    startSelectedMessage: string;
    /**
     * Announced when the range is cleared.
     */
    clearedMessage: string;
}

/**
 * Custom select event.
 * @see {@link DateRangePicker.onRangeSelect}
 * @group Events
 */
export interface DateRangePickerSelectEvent {
    /**
     * Browser event.
     */
    originalEvent?: Event;
    /**
     * The selected range.
     */
    value: DateRange;
    /**
     * Where the range comes from.
     */
    source: 'preset' | 'calendar' | 'input';
    /**
     * The picked preset, when the range comes from one.
     */
    preset?: DateRangePickerPresetOption;
}

/**
 * Custom preset select event.
 * @see {@link DateRangePicker.onPresetSelect}
 * @group Events
 */
export interface DateRangePickerPresetSelectEvent {
    /**
     * Browser event.
     */
    originalEvent?: Event;
    /**
     * The picked preset; the custom range item has a null range.
     */
    preset: DateRangePickerPresetOption;
}

/**
 * Custom preset template context.
 * @group Interface
 */
export interface DateRangePickerPresetTemplateContext {
    /**
     * The preset.
     */
    $implicit: DateRangePickerPresetOption;
    /**
     * Whether the preset matches the current range.
     */
    active: boolean;
    /**
     * Whether the preset has the keyboard focus of the list.
     */
    focused: boolean;
}

/**
 * Defines valid templates in DateRangePicker.
 * @group Templates
 */
export interface DateRangePickerTemplates {
    /**
     * Custom template of a preset.
     * @param {Object} context - preset context.
     */
    preset(context: DateRangePickerPresetTemplateContext): TemplateRef<DateRangePickerPresetTemplateContext>;
    /**
     * Custom template of the top of the panel.
     */
    header(): TemplateRef<void>;
    /**
     * Custom template of the bottom of the panel.
     */
    footer(): TemplateRef<void>;
    /**
     * Custom icon of the button that opens the panel.
     */
    dropdownicon(): TemplateRef<void>;
}
