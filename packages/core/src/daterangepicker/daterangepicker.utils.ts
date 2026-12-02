import { dateRangeStartOfDay } from '@exhaustive-ui/core/datepicker';

// The range and preset helpers moved to DatePicker, which shares them with DateRangePicker.
export { DATE_RANGE_DEFAULT_PRESETS, DATE_RANGE_PRESET_KEYS, dateRangeEquals, dateRangePresetRange, dateRangeSameDay, dateRangeSplit, dateRangeStartOfDay } from '@exhaustive-ui/core/datepicker';

/**
 * Day and month names used to format and parse dates, as given by the locale of the configuration.
 * @group Interface
 */
export interface DateRangePickerNames {
    dayNames: string[];
    dayNamesShort: string[];
    monthNames: string[];
    monthNamesShort: string[];
}

/**
 * Formats a date with a DatePicker date format: `d`, `dd`, `o`, `oo`, `D`, `DD`, `m`, `mm`, `M`, `MM`, `y`, `yy` and quoted literals.
 * @group Utils
 */
export function dateRangeFormatDate(date: Date | null | undefined, format: string, names: DateRangePickerNames): string {
    if (!date || isNaN(date.getTime())) return '';
    let index = 0;
    const lookAhead = (match: string) => {
        const matches = index + 1 < format.length && format.charAt(index + 1) === match;
        if (matches) index++;
        return matches;
    };
    const number = (match: string, value: number, length: number) => {
        let text = String(value);
        if (lookAhead(match)) {
            while (text.length < length) text = '0' + text;
        }
        return text;
    };
    let output = '';
    let literal = false;
    for (index = 0; index < format.length; index++) {
        const char = format.charAt(index);
        if (literal) {
            if (char === "'" && !lookAhead("'")) literal = false;
            else output += char;
            continue;
        }
        switch (char) {
            case 'd':
                output += number('d', date.getDate(), 2);
                break;
            case 'D':
                output += lookAhead('D') ? names.dayNames[date.getDay()] : names.dayNamesShort[date.getDay()];
                break;
            case 'o':
                output += number('o', Math.round((dateRangeStartOfDay(date).getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000), 3);
                break;
            case 'm':
                output += number('m', date.getMonth() + 1, 2);
                break;
            case 'M':
                output += lookAhead('M') ? names.monthNames[date.getMonth()] : names.monthNamesShort[date.getMonth()];
                break;
            case 'y':
                output += lookAhead('y') ? date.getFullYear() : (date.getFullYear() % 100 < 10 ? '0' : '') + (date.getFullYear() % 100);
                break;
            case "'":
                if (lookAhead("'")) output += "'";
                else literal = true;
                break;
            default:
                output += char;
        }
    }
    return output;
}

/**
 * Parses a date written with a DatePicker date format. Returns null when the text does not match the format or is not a real date.
 * @group Utils
 */
export function dateRangeParseDate(text: string | null | undefined, format: string, names: DateRangePickerNames): Date | null {
    const value = (text ?? '').trim();
    if (!value) return null;
    let index = 0;
    let position = 0;
    let year = -1;
    let month = -1;
    let dayOfMonth = -1;
    let dayOfYear = -1;
    const lookAhead = (match: string) => {
        const matches = index + 1 < format.length && format.charAt(index + 1) === match;
        if (matches) index++;
        return matches;
    };
    const number = (match: string): number | null => {
        const doubled = lookAhead(match);
        const size = match === 'o' ? 3 : match === 'y' ? (doubled ? 4 : 2) : 2;
        const min = match === 'y' ? size : 1;
        const digits = new RegExp(`^\\d{${min},${size}}`).exec(value.substring(position));
        if (!digits) return null;
        position += digits[0].length;
        return parseInt(digits[0], 10);
    };
    const name = (match: string, shortNames: string[], longNames: string[]): number | null => {
        const list = (lookAhead(match) ? longNames : shortNames).map((label, i) => ({ label, i })).sort((a, b) => b.label.length - a.label.length);
        const rest = value.substring(position).toLowerCase();
        for (const { label, i } of list) {
            if (label && rest.startsWith(label.toLowerCase())) {
                position += label.length;
                return i;
            }
        }
        return null;
    };
    let literal = false;
    for (index = 0; index < format.length; index++) {
        const char = format.charAt(index);
        if (literal) {
            if (char === "'" && !lookAhead("'")) literal = false;
            else if (value.charAt(position++) !== char) return null;
            continue;
        }
        let parsed: number | null = 0;
        switch (char) {
            case 'd':
                parsed = dayOfMonth = number('d') ?? -1;
                break;
            case 'D':
                parsed = name('D', names.dayNamesShort, names.dayNames);
                break;
            case 'o':
                parsed = dayOfYear = number('o') ?? -1;
                break;
            case 'm':
                parsed = month = number('m') ?? -1;
                break;
            case 'M':
                parsed = name('M', names.monthNamesShort, names.monthNames);
                month = parsed === null ? -1 : parsed + 1;
                break;
            case 'y':
                parsed = year = number('y') ?? -1;
                break;
            case "'":
                if (lookAhead("'")) {
                    if (value.charAt(position++) !== "'") return null;
                } else literal = true;
                break;
            default:
                if (value.charAt(position++) !== char) return null;
        }
        if (parsed === null || parsed === -1) return null;
    }
    if (position < value.length) return null;
    if (year === -1) year = new Date().getFullYear();
    else if (year < 100) {
        // Two-digit years: up to ten years ahead in this century, otherwise the previous one.
        const current = new Date().getFullYear();
        const cutoff = (current % 100) + 10;
        year += Math.floor(current / 100) * 100 - (year <= cutoff ? 0 : 100);
    }
    if (dayOfYear > -1) {
        const date = new Date(year, 0, dayOfYear);
        if (date.getFullYear() !== year) return null;
        month = date.getMonth() + 1;
        dayOfMonth = date.getDate();
    }
    if (month < 1 || dayOfMonth < 1) return null;
    const date = new Date(year, month - 1, dayOfMonth);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== dayOfMonth) return null;
    return date;
}

/**
 * Formats the time of a date, such as `14:05` or `02:05 PM`.
 * @group Utils
 */
export function dateRangeFormatTime(date: Date, hourFormat: '12' | '24' = '24'): string {
    const pad = (value: number) => (value < 10 ? '0' : '') + value;
    const hours = date.getHours();
    if (hourFormat === '12') {
        return `${pad(hours % 12 === 0 ? 12 : hours % 12)}:${pad(date.getMinutes())} ${hours > 11 ? 'PM' : 'AM'}`;
    }
    return `${pad(hours)}:${pad(date.getMinutes())}`;
}

/**
 * Parses a time such as `14:05`, `14:05:30` or `2:05 PM`. Returns null when the text is not a time.
 * @group Utils
 */
export function dateRangeParseTime(text: string, hourFormat: '12' | '24' = '24'): { hours: number; minutes: number; seconds: number } | null {
    const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?$/.exec(text.trim());
    if (!match) return null;
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const seconds = match[3] ? parseInt(match[3], 10) : 0;
    const meridiem = match[4]?.toUpperCase();
    if (hourFormat === '12') {
        if (!meridiem || hours < 1 || hours > 12) return null;
        hours = (hours % 12) + (meridiem === 'PM' ? 12 : 0);
    } else if (meridiem || hours > 23) {
        return null;
    }
    if (minutes > 59 || seconds > 59) return null;
    return { hours, minutes, seconds };
}
