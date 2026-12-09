import type { DatePresetsTranslation } from '@exhaustive-ui/core/api';
import type { DatePickerPresetOption, DateRange, DateRangePreset, DateRangePresetKey } from '@exhaustive-ui/core/types/datepicker';

/**
 * Keys of every built-in preset, in the order of the list.
 * @group Constants
 */
export const DATE_RANGE_PRESET_KEYS: readonly DateRangePresetKey[] = ['today', 'yesterday', 'last7Days', 'last30Days', 'last90Days', 'thisWeek', 'lastWeek', 'monthToDate', 'thisMonth', 'lastMonth', 'yearToDate', 'thisYear', 'lastYear'];

/**
 * Presets listed by DateRangePicker when its presets input is not set.
 * @group Constants
 */
export const DATE_RANGE_DEFAULT_PRESETS: readonly DateRangePresetKey[] = ['today', 'last7Days', 'thisWeek', 'thisMonth', 'lastMonth', 'thisYear'];

/**
 * English texts of the presets, used for the keys that the `datePresets` translation does not set.
 * @group Constants
 */
export const DATE_PRESETS_DEFAULT_TRANSLATION: Required<DatePresetsTranslation> = {
    presetsLabel: 'Presets',
    custom: 'Custom range',
    today: 'Today',
    yesterday: 'Yesterday',
    last7Days: 'Last 7 days',
    last30Days: 'Last 30 days',
    last90Days: 'Last 90 days',
    thisWeek: 'This week',
    lastWeek: 'Last week',
    thisMonth: 'This month',
    lastMonth: 'Last month',
    thisYear: 'This year',
    lastYear: 'Last year',
    monthToDate: 'Month to date',
    yearToDate: 'Year to date',
    presetSelectedMessage: '{2}: {0} to {1}'
};

/**
 * The day of a date, at midnight.
 * @group Utils
 */
export function dateRangeStartOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Whether two dates fall on the same day.
 * @group Utils
 */
export function dateRangeSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
    return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/**
 * Whether two ranges cover the same days.
 * @group Utils
 */
export function dateRangeEquals(a: readonly (Date | null)[] | null | undefined, b: readonly (Date | null)[] | null | undefined): boolean {
    return !!a && !!b && dateRangeSameDay(a[0], b[0]) && dateRangeSameDay(a[1], b[1]);
}

const day = (date: Date, offset: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);

/**
 * The range of a built-in preset, relative to a day.
 * @param key - built-in preset.
 * @param today - the current day.
 * @param firstDayOfWeek - first day of the week, 0 for Sunday to 6 for Saturday.
 * @group Utils
 */
export function dateRangePresetRange(key: DateRangePresetKey, today: Date = new Date(), firstDayOfWeek: number = 0): DateRange {
    const t = dateRangeStartOfDay(today);
    const y = t.getFullYear();
    const m = t.getMonth();
    const weekStart = day(t, -((t.getDay() - (((firstDayOfWeek % 7) + 7) % 7) + 7) % 7));
    switch (key) {
        case 'today':
            return [t, new Date(t)];
        case 'yesterday':
            return [day(t, -1), day(t, -1)];
        case 'last7Days':
            return [day(t, -6), t];
        case 'last30Days':
            return [day(t, -29), t];
        case 'last90Days':
            return [day(t, -89), t];
        case 'thisWeek':
            return [weekStart, day(weekStart, 6)];
        case 'lastWeek':
            return [day(weekStart, -7), day(weekStart, -1)];
        case 'monthToDate':
            return [new Date(y, m, 1), t];
        case 'thisMonth':
            return [new Date(y, m, 1), new Date(y, m + 1, 0)];
        case 'lastMonth':
            return [new Date(y, m - 1, 1), new Date(y, m, 0)];
        case 'yearToDate':
            return [new Date(y, 0, 1), t];
        case 'thisYear':
            return [new Date(y, 0, 1), new Date(y, 11, 31)];
        case 'lastYear':
            return [new Date(y - 1, 0, 1), new Date(y - 1, 11, 31)];
    }
}

const toDate = (value: unknown): Date | null => {
    if (value === null || value === undefined || value === '') return null;
    const date = value instanceof Date ? value : new Date(value as string | number);
    return isNaN(date.getTime()) ? null : date;
};

/**
 * A range from any value: two valid dates, put in order; null otherwise.
 * @param value - the range, two dates or values that the Date constructor reads.
 * @param read - reads each date, such as a DateAdapter that turns the values of the model into wall clock dates of the display zone.
 * @group Utils
 */
export function dateRangeFrom(value: unknown, read: (value: unknown) => Date | null = toDate): DateRange | null {
    if (!Array.isArray(value) || value.length < 2) return null;
    const start = read(value[0]);
    const end = read(value[1]);
    if (!start || !end) return null;
    return start.getTime() <= end.getTime() ? [start, end] : [end, start];
}

/**
 * Cuts a range to the minimum and maximum dates; null when nothing is left.
 * @group Utils
 */
export function dateRangeClamp(range: DateRange, minDate?: Date | null, maxDate?: Date | null): DateRange | null {
    const min = minDate ? dateRangeStartOfDay(minDate) : null;
    const max = maxDate ? dateRangeStartOfDay(maxDate) : null;
    const start = min && range[0].getTime() < min.getTime() ? min : range[0];
    const end = max && dateRangeStartOfDay(range[1]).getTime() > max.getTime() ? max : range[1];
    return dateRangeStartOfDay(start).getTime() <= dateRangeStartOfDay(end).getTime() ? [start, end] : null;
}

/**
 * Options of {@link datePresetOptions}.
 * @group Interface
 */
export interface DatePresetOptionsContext {
    /** Texts of the built-in presets. */
    labels: Partial<Record<DateRangePresetKey, string>>;
    /** The current day. */
    today: Date;
    /** First day of the week, 0 for Sunday to 6 for Saturday. */
    firstDayOfWeek: number;
    /** The first day that can be selected. */
    minDate?: Date | null;
    /** The last day that can be selected. */
    maxDate?: Date | null;
    /** Reads the dates of the custom presets; the Date constructor by default. */
    readDate?: (value: unknown) => Date | null;
}

/**
 * The presets of a list with their ranges: built-in keys are computed for the day and the first day of the week, custom presets are read, unknown keys and duplicates are left out, and the ranges are cut to the minimum and maximum dates.
 * @group Utils
 */
export function datePresetOptions(presets: readonly (DateRangePresetKey | DateRangePreset)[] | null | undefined, context: DatePresetOptionsContext): DatePickerPresetOption[] {
    const options: DatePickerPresetOption[] = [];
    const keys = new Set<string>(['custom']);
    for (const preset of presets ?? []) {
        let key: string;
        let label: string;
        let range: DateRange | null;
        let disabled = false;
        if (typeof preset === 'string') {
            if (!DATE_RANGE_PRESET_KEYS.includes(preset)) continue;
            key = preset;
            label = context.labels[preset] ?? DATE_PRESETS_DEFAULT_TRANSLATION[preset];
            range = dateRangePresetRange(preset, context.today, context.firstDayOfWeek);
        } else if (preset && typeof preset === 'object') {
            key = preset.key || preset.label;
            label = preset.label;
            range = dateRangeFrom(typeof preset.range === 'function' ? preset.range() : preset.range, context.readDate);
            disabled = !!preset.disabled;
        } else {
            continue;
        }
        if (!key || keys.has(key)) continue;
        keys.add(key);
        range = range ? dateRangeClamp(range, context.minDate, context.maxDate) : null;
        options.push({ key, label, range, disabled: disabled || !range, custom: false });
    }
    return options;
}

/**
 * Splits the text of a range on its separator: the given one, an en dash, an em dash, a hyphen between spaces or `to`.
 * @group Utils
 */
export function dateRangeSplit(text: string, separator: string = ' – '): string[] {
    const trimmed = separator.trim();
    const candidates = [separator, trimmed && ` ${trimmed} `, trimmed && trimmed !== '-' ? trimmed : '', ' – ', ' — ', ' - ', '–', '—', ' to '].filter((candidate, i, list) => !!candidate && list.indexOf(candidate) === i);
    for (const candidate of candidates) {
        const at = text.indexOf(candidate);
        if (at > 0) {
            return [text.slice(0, at).trim(), text.slice(at + candidate.length).trim()];
        }
    }
    return [text.trim()];
}
