import { mod } from './days';

/**
 * Options of a working calendar.
 * @group Interface
 */
export interface GanttWorkCalendarOptions {
    /**
     * Working days of the week: 0 for Sunday... 6 for Saturday. Monday to Friday by default.
     */
    workingDays?: readonly number[];
    /**
     * Days off, as day numbers (see `ganttDayNumber`). Holidays that fall on a day that is not worked anyway are ignored.
     */
    holidays?: readonly number[];
    /**
     * Counts every day of the calendar: weekends and holidays are worked.
     */
    calendarDays?: boolean;
}

/**
 * Working calendar of a Gantt chart: which days are worked, and counting of working days.
 *
 * Days are day numbers (days since 1970-01-01, see `ganttDayNumber`). Working days are numbered by their *boundary*: the number of working days
 * before them, counted from an origin, so that a task that starts on the working day of boundary `b` and lasts `d` working days ends before the
 * working day of boundary `b + d`. Every operation takes constant time, plus a binary search in the holidays: no loop over the days.
 * @group Components
 */
export class GanttWorkCalendar {
    /** Number of working days in a week. */
    readonly perWeek: number;

    /** Whether every day is worked. */
    readonly calendarDays: boolean;

    /** Working days of the week, 0 for Sunday... 6 for Saturday, sorted. */
    readonly workingDays: readonly number[];

    /** `prefix[k]`: number of working days of the week before the day of the week `k` (week from Sunday). */
    private readonly prefix = new Int32Array(8);

    /** Day of the week of the r-th working day of a week. */
    private readonly positions: number[] = [];

    /** Holidays that fall on working days of the week, sorted, without duplicates. */
    private readonly holidays: Int32Array;

    /** For each holiday: number of real working days before it (its weekday index minus the holidays before it), a non-decreasing sequence. */
    private readonly holidayRanks: Int32Array;

    constructor(options: GanttWorkCalendarOptions = {}) {
        const working = new Set((options.workingDays ?? [1, 2, 3, 4, 5]).map((day) => mod(Math.trunc(day), 7)));
        this.workingDays = [...working].sort((a, b) => a - b);
        this.calendarDays = !!options.calendarDays || working.size === 0 || working.size === 7;
        if (this.calendarDays) {
            this.perWeek = 7;
            for (let k = 0; k < 7; k++) {
                this.prefix[k + 1] = k + 1;
                this.positions.push(k);
            }
        } else {
            for (let k = 0; k < 7; k++) {
                this.prefix[k + 1] = this.prefix[k] + (working.has(k) ? 1 : 0);
                if (working.has(k)) this.positions.push(k);
            }
            this.perWeek = this.positions.length;
        }
        const holidays = this.calendarDays ? [] : [...new Set((options.holidays ?? []).filter((day) => Number.isFinite(day)).map((day) => Math.round(day)))].filter((day) => working.has(mod(day + 4, 7))).sort((a, b) => a - b);
        this.holidays = Int32Array.from(holidays);
        this.holidayRanks = Int32Array.from(holidays, (day, j) => this.weekdayIndex(day) - j);
    }

    /** Whether a day is worked. */
    isWorkingDay(day: number): boolean {
        if (this.calendarDays) return true;
        if (this.prefix[mod(day + 4, 7) + 1] === this.prefix[mod(day + 4, 7)]) return false;
        return !this.isHoliday(day);
    }

    /** Whether a day is a holiday that falls on a working day of the week. */
    isHoliday(day: number): boolean {
        const index = lowerBound(this.holidays, day);
        return index < this.holidays.length && this.holidays[index] === day;
    }

    /** Number of working days before a day, from the origin of the calendar: the boundary of the first working day on or after it. */
    boundary(day: number): number {
        if (this.calendarDays) return day;
        return this.weekdayIndex(day) - lowerBound(this.holidays, day);
    }

    /** The working day of a boundary: the working day with `boundary` working days before it. */
    dayAt(boundary: number): number {
        if (this.calendarDays) return boundary;
        return this.weekdayAt(boundary + upperBound(this.holidayRanks, boundary));
    }

    /** The day itself when it is worked, else the next working day. */
    nextWorkingDay(day: number): number {
        return this.dayAt(this.boundary(day));
    }

    /** The day itself when it is worked, else the previous working day. */
    previousWorkingDay(day: number): number {
        return this.dayAt(this.boundary(day + 1) - 1);
    }

    /** The working day `count` working days after a day (before it when negative), starting from the day itself or the next working day. */
    addWorkingDays(day: number, count: number): number {
        return this.dayAt(this.boundary(day) + Math.round(count));
    }

    /** Number of working days from `start` to `end`, both included; 0 when `end` is before `start`. */
    workingDaysBetween(start: number, end: number): number {
        return Math.max(0, this.boundary(end + 1) - this.boundary(start));
    }

    /** Number of days of the week before `day` that are worked, ignoring holidays. */
    private weekdayIndex(day: number): number {
        const shifted = day + 4; // day 0 (1970-01-01) is a Thursday: shifted days count weeks from Sunday
        const week = Math.floor(shifted / 7);
        return week * this.perWeek + this.prefix[shifted - week * 7];
    }

    /** The day whose weekday index is `index`, holidays ignored. */
    private weekdayAt(index: number): number {
        const week = Math.floor(index / this.perWeek);
        return week * 7 + this.positions[index - week * this.perWeek] - 4;
    }
}

/** Index of the first element that is not less than the value. */
function lowerBound(values: Int32Array, value: number): number {
    let low = 0;
    let high = values.length;
    while (low < high) {
        const middle = (low + high) >>> 1;
        if (values[middle] < value) low = middle + 1;
        else high = middle;
    }
    return low;
}

/** Index of the first element greater than the value: the number of elements less than or equal to it. */
function upperBound(values: Int32Array, value: number): number {
    let low = 0;
    let high = values.length;
    while (low < high) {
        const middle = (low + high) >>> 1;
        if (values[middle] <= value) low = middle + 1;
        else high = middle;
    }
    return low;
}

/** Regions whose weekend is Friday and Saturday (CLDR), for browsers without `Intl.Locale` week info. */
const FRIDAY_SATURDAY_REGIONS = 'AE BH DZ EG IL IQ JO KW LY OM QA SA SD SY YE';
/** Likely region of a language alone, for the languages whose weekend is not Saturday and Sunday. */
const LANGUAGE_REGIONS: Record<string, string> = { ar: 'EG', he: 'IL', fa: 'IR', ps: 'AF', dz: 'BT' };

/**
 * Days of the weekend of a locale, 0 for Sunday... 6 for Saturday: from `Intl.Locale` week info when the browser has it, else from CLDR data for
 * the regions whose weekend is not Saturday and Sunday.
 * @experimental `Intl.Locale.prototype.getWeekInfo` is not Baseline widely available: browsers without it use built-in data that covers the most
 * common cases only.
 * @param locale - A BCP 47 locale, such as `ar-EG`; the browser locale when undefined.
 * @group Functions
 */
export function ganttLocaleWeekend(locale?: string): number[] {
    let resolved: Intl.Locale;
    try {
        resolved = new Intl.Locale(locale || new Intl.DateTimeFormat().resolvedOptions().locale);
    } catch {
        return [6, 0];
    }
    const withWeek = resolved as Intl.Locale & { getWeekInfo?: () => { weekend?: number[] }; weekInfo?: { weekend?: number[] } };
    let weekend: number[] | undefined;
    try {
        weekend = withWeek.getWeekInfo?.().weekend ?? withWeek.weekInfo?.weekend;
    } catch {
        weekend = undefined;
    }
    if (Array.isArray(weekend) && weekend.length) {
        // Intl counts from 1 (Monday) to 7 (Sunday)
        return weekend.map((day) => day % 7);
    }
    const region = resolved.region ?? LANGUAGE_REGIONS[resolved.language];
    if (region === 'IR') return [5];
    if (region === 'AF') return [4, 5];
    if (region === 'IN' || region === 'UG') return [0];
    if (region && FRIDAY_SATURDAY_REGIONS.split(' ').includes(region)) return [5, 6];
    return [6, 0];
}

/**
 * Working days of the week of a locale (the days that are not in its weekend), 0 for Sunday... 6 for Saturday.
 * @experimental Relies on `ganttLocaleWeekend`.
 * @group Functions
 */
export function ganttLocaleWorkingDays(locale?: string): number[] {
    const weekend = new Set(ganttLocaleWeekend(locale));
    return [0, 1, 2, 3, 4, 5, 6].filter((day) => !weekend.has(day));
}
