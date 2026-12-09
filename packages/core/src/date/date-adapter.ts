import { Injectable, Provider } from '@angular/core';

/**
 * A date and time read on a wall clock of the display zone. `month` goes from 1 to 12.
 * @group Interface
 */
export interface DateParts {
    year: number;
    /** From 1 (January) to 12 (December). */
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
    millisecond: number;
}

/**
 * Width of the names of the months and the days.
 * @group Types
 */
export type DateNameStyle = 'long' | 'short' | 'narrow';

/**
 * Zone the dates are shown and typed in: `local` for the zone of the device, `utc`, or an IANA name such as `Europe/Paris` (IANA names need an adapter
 * that supports them, such as the Luxon adapter).
 * @group Types
 */
export type DateZone = 'local' | 'utc' | (string & {});

/**
 * Reads and writes the dates of the components, so that the application chooses the type of its values (a `Date`, an ISO text, a Luxon `DateTime`...)
 * and the zone the dates are shown in.
 *
 * The components keep their own calendar logic and call the adapter at their edges only:
 * - `deserialize` reads a value of the model (the type of the adapter, a `Date`, an ISO text or a timestamp);
 * - `toParts` gives its date and time on the wall clock of the display zone, which the component shows;
 * - `fromParts` turns the date and time picked by the user in the display zone back into a value, and `serialize` into the value written to the model.
 *
 * The default adapter is `NativeDateAdapter` (values are `Date` objects, in the zone of the device). Provide another one with `provideNativeDateAdapter`
 * or, from `@exhaustive-ui/core/date/luxon`, `provideLuxonDateAdapter`.
 * @group Components
 */
@Injectable({ providedIn: 'root', useFactory: () => new NativeDateAdapter() })
export abstract class DateAdapter<D = unknown> {
    /** Zone the dates are shown and typed in. */
    abstract readonly zone: DateZone;

    /**
     * Reads a value of the model: a value of the adapter, a `Date`, an ISO 8601 text or a timestamp in milliseconds. An ISO text with an offset or `Z` is
     * an instant; without one, it is read on the wall clock of the display zone, and a date alone (`2026-12-09`) is midnight in that zone.
     * @returns The value, or null when it is empty or not a valid date.
     */
    abstract deserialize(value: unknown): D | null;

    /** Turns a value into the value written to the model, such as a `Date` or an ISO text, as chosen when the adapter is provided. */
    abstract serialize(value: D): unknown;

    /** Whether the value is a valid date of the adapter. */
    abstract isValid(value: unknown): value is D;

    /** Date and time of the value on the wall clock of the display zone. */
    abstract toParts(value: D): DateParts;

    /** The value at this date and time on the wall clock of the display zone. Out of range parts roll over, such as day 32 into the next month. */
    abstract fromParts(parts: Partial<DateParts> & Pick<DateParts, 'year' | 'month' | 'day'>): D;

    /** Milliseconds since 1970-01-01T00:00:00Z. */
    abstract toTimestamp(value: D): number;

    /** The current instant. */
    abstract now(): D;

    /** Today, at midnight in the display zone. */
    today(): D {
        const { year, month, day } = this.toParts(this.now());
        return this.fromParts({ year, month, day });
    }

    /** The value as an ISO 8601 instant in UTC, such as `2026-12-09T23:00:00.000Z`. */
    toIsoString(value: D): string {
        return new Date(this.toTimestamp(value)).toISOString();
    }

    /** The calendar date of the value in the display zone, as `yyyy-MM-dd`. */
    toIsoDate(value: D): string {
        const { year, month, day } = this.toParts(value);
        return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
    }

    /**
     * A `Date` whose local fields (getFullYear, getHours...) show the wall clock of the display zone: lets a component keep its calendar logic on `Date`
     * objects whatever the zone. Its instant is only the right one when the display zone is the zone of the device.
     */
    toWallClockDate(value: D): Date {
        const { year, month, day, hour, minute, second, millisecond } = this.toParts(value);
        const date = new Date(2000, 0, 1, hour, minute, second, millisecond);
        date.setFullYear(year, month - 1, day);
        return date;
    }

    /** The value whose wall clock in the display zone is the local fields of the `Date`: the reverse of `toWallClockDate`. */
    fromWallClockDate(date: Date): D {
        return this.fromParts({
            year: date.getFullYear(),
            month: date.getMonth() + 1,
            day: date.getDate(),
            hour: date.getHours(),
            minute: date.getMinutes(),
            second: date.getSeconds(),
            millisecond: date.getMilliseconds()
        });
    }

    /** Formats the value with `Intl.DateTimeFormat`, in the display zone and the Gregorian calendar (the calendar of the components) unless `options.calendar` says otherwise. */
    format(value: D, options: Intl.DateTimeFormatOptions, locale?: string): string {
        return dateTimeFormat(locale, { calendar: 'gregory', ...options, timeZone: options.timeZone ?? this.intlTimeZone() }).format(this.toTimestamp(value));
    }

    /** Names of the months of the Gregorian calendar, from January, even for a locale whose default calendar is another one (`fa-IR`, `ar-SA`). */
    monthNames(style: DateNameStyle = 'long', locale?: string): string[] {
        const format = dateTimeFormat(locale, { month: style, timeZone: 'UTC', calendar: 'gregory' });
        return Array.from({ length: 12 }, (_, month) => format.format(Date.UTC(2021, month, 15)));
    }

    /** Names of the days of the week, from Sunday. */
    dayNames(style: DateNameStyle = 'long', locale?: string): string[] {
        const format = dateTimeFormat(locale, { weekday: style, timeZone: 'UTC', calendar: 'gregory' });
        // 2021-01-03 is a Sunday
        return Array.from({ length: 7 }, (_, day) => format.format(Date.UTC(2021, 0, 3 + day)));
    }

    /** First day of the week in the locale: 0 for Sunday, 1 for Monday... 6 for Saturday. */
    firstDayOfWeek(locale?: string): number {
        return localeFirstDayOfWeek(locale);
    }

    /** Day of the week of the value in the display zone: 0 for Sunday... 6 for Saturday. */
    dayOfWeek(value: D): number {
        const { year, month, day } = this.toParts(value);
        return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    }

    /** Adds days, months or years to the date in the display zone, keeping the time of day; the day is clamped to the end of a shorter month. */
    add(value: D, amount: { days?: number; months?: number; years?: number }): D {
        const parts = this.toParts(value);
        const totalMonths = parts.year * 12 + (parts.month - 1) + (amount.months ?? 0) + (amount.years ?? 0) * 12;
        const year = Math.floor(totalMonths / 12);
        const month = (totalMonths % 12) + 1;
        const day = Math.min(parts.day, daysInMonth(year, month));
        return this.fromParts({ ...parts, year, month, day: day + (amount.days ?? 0) });
    }

    /** Whether the two values fall on the same calendar day in the display zone. */
    isSameDay(first: D, second: D): boolean {
        return this.toIsoDate(first) === this.toIsoDate(second);
    }

    /** Compares the instants: negative when the first is earlier, 0 when they are equal, positive otherwise. */
    compare(first: D, second: D): number {
        return this.toTimestamp(first) - this.toTimestamp(second);
    }

    /** ISO 8601 week number of the date in the display zone (weeks start on Monday, week 1 holds the first Thursday). */
    isoWeek(value: D): number {
        const { year, month, day } = this.toParts(value);
        const date = new Date(Date.UTC(year, month - 1, day));
        const weekday = date.getUTCDay() || 7;
        date.setUTCDate(date.getUTCDate() + 4 - weekday);
        const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);
        return Math.ceil(((date.getTime() - yearStart) / 86400000 + 1) / 7);
    }

    /** The `timeZone` option of Intl for the display zone. */
    protected intlTimeZone(): string | undefined {
        if (this.zone === 'local') {
            return undefined;
        }
        return this.zone === 'utc' ? 'UTC' : this.zone;
    }
}

/** Number of days of a month, from 1 to 12. */
export function daysInMonth(year: number, month: number): number {
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function pad(value: number, length: number): string {
    const text = String(Math.abs(value)).padStart(length, '0');
    return value < 0 ? `-${text}` : text;
}

const formatCache = new Map<string, Intl.DateTimeFormat>();

/** Cached `Intl.DateTimeFormat`, with English for a locale the browser does not know. */
export function dateTimeFormat(locale: string | undefined, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    const key = `${locale ?? ''}|${JSON.stringify(options)}`;
    let format = formatCache.get(key);
    if (!format) {
        try {
            format = new Intl.DateTimeFormat(locale, options);
        } catch {
            format = new Intl.DateTimeFormat('en', options);
        }
        formatCache.set(key, format);
    }
    return format;
}

/** Regions whose week starts on Sunday or Saturday (CLDR), for browsers without `Intl.Locale` week info. The others start on Monday. */
const SUNDAY_REGIONS = 'AG AS BD BR BS BT BW BZ CA CN CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW';
const SATURDAY_REGIONS = 'AE AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY';
/** Likely region of a language alone, for the languages whose week does not start on Monday. */
const LANGUAGE_REGIONS: Record<string, string> = { en: 'US', ja: 'JP', ko: 'KR', zh: 'CN', he: 'IL', hi: 'IN', th: 'TH', pt: 'BR', ar: 'EG', fa: 'IR', id: 'ID', ms: 'MY' };

/** First day of the week in a locale (0 for Sunday... 6 for Saturday), from `Intl.Locale` week info or CLDR data. */
export function localeFirstDayOfWeek(locale?: string): number {
    let resolved: Intl.Locale | undefined;
    try {
        resolved = new Intl.Locale(locale ?? new Intl.DateTimeFormat().resolvedOptions().locale);
    } catch {
        return 0;
    }
    const withWeek = resolved as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const firstDay = withWeek.getWeekInfo?.().firstDay ?? withWeek.weekInfo?.firstDay;
    if (typeof firstDay === 'number') {
        // Intl counts from 1 (Monday) to 7 (Sunday)
        return firstDay % 7;
    }
    const region = resolved.region ?? LANGUAGE_REGIONS[resolved.language];
    if (!region) {
        return 1;
    }
    if (SUNDAY_REGIONS.split(' ').includes(region)) {
        return 0;
    }
    return SATURDAY_REGIONS.split(' ').includes(region) ? 6 : 1;
}

/**
 * Type of the values that the native adapter writes to the model:
 * - `date`: a `Date` object;
 * - `iso`: an ISO 8601 instant in UTC, such as `2026-12-09T23:00:00.000Z`;
 * - `isoDate`: the calendar date in the display zone, such as `2026-12-10`, for fields without time.
 * @group Types
 */
export type NativeDateValueType = 'date' | 'iso' | 'isoDate';

/**
 * Options of the native adapter.
 * @group Interface
 */
export interface NativeDateAdapterOptions {
    /**
     * Zone the dates are shown and typed in: the zone of the device, or UTC. Use the Luxon adapter for another zone.
     * @defaultValue 'local'
     */
    zone?: 'local' | 'utc';
    /**
     * Type of the values written to the model. The adapter reads all of them, whatever this option.
     * @defaultValue 'date'
     */
    valueType?: NativeDateValueType;
}

const ISO_DATE = /^([+-]?\d{4,6})-(\d{2})-(\d{2})$/;
const ISO_LOCAL_DATE_TIME = /^([+-]?\d{4,6})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:[.,](\d{1,9}))?)?$/;
const ISO_INSTANT = /^[+-]?\d{4,6}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:[.,]\d{1,9})?)?(?:Z|[+-]\d{2}(?::?\d{2})?)$/i;

/**
 * Reads an ISO 8601 text: the date and time on the wall clock when it has no offset, or the instant when it has one.
 * @returns The parts, the timestamp, or null when the text is not ISO 8601.
 */
export function parseIso(text: string): { parts: Pick<DateParts, 'year' | 'month' | 'day'> & Partial<DateParts> } | { timestamp: number } | null {
    const value = text.trim();
    let match = ISO_DATE.exec(value);
    if (match) {
        return { parts: { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) } };
    }
    match = ISO_LOCAL_DATE_TIME.exec(value);
    if (match) {
        return {
            parts: {
                year: Number(match[1]),
                month: Number(match[2]),
                day: Number(match[3]),
                hour: Number(match[4]),
                minute: Number(match[5]),
                second: Number(match[6] ?? 0),
                millisecond: match[7] ? Number(match[7].slice(0, 3).padEnd(3, '0')) : 0
            }
        };
    }
    if (ISO_INSTANT.test(value)) {
        const timestamp = Date.parse(value.replace(' ', 'T').replace(',', '.'));
        return Number.isNaN(timestamp) ? null : { timestamp };
    }
    return null;
}

/** Whether the parts are a real date and time, such as not February 30 or 25:00. */
export function arePartsValid(parts: Partial<DateParts> & Pick<DateParts, 'year' | 'month' | 'day'>): boolean {
    const { year, month, day, hour = 0, minute = 0, second = 0, millisecond = 0 } = parts;
    return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month) && hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59 && second >= 0 && second <= 59 && millisecond >= 0 && millisecond <= 999;
}

/**
 * The default adapter: values are `Date` objects, shown in the zone of the device. With `zone: 'utc'`, the dates are shown and typed in UTC,
 * and with `valueType`, the model gets ISO texts instead of `Date` objects.
 * @group Components
 */
export class NativeDateAdapter extends DateAdapter<Date> {
    readonly zone: 'local' | 'utc';

    readonly valueType: NativeDateValueType;

    constructor(options: NativeDateAdapterOptions = {}) {
        super();
        this.zone = options.zone ?? 'local';
        this.valueType = options.valueType ?? 'date';
    }

    deserialize(value: unknown): Date | null {
        if (value === null || value === undefined || value === '') {
            return null;
        }
        if (value instanceof Date) {
            return this.isValid(value) ? new Date(value.getTime()) : null;
        }
        if (typeof value === 'number') {
            return Number.isFinite(value) ? new Date(value) : null;
        }
        if (typeof value === 'string') {
            const parsed = parseIso(value);
            if (!parsed) {
                return null;
            }
            if ('timestamp' in parsed) {
                return new Date(parsed.timestamp);
            }
            return arePartsValid(parsed.parts) ? this.fromParts(parsed.parts) : null;
        }
        return null;
    }

    serialize(value: Date): Date | string {
        if (this.valueType === 'iso') {
            return this.toIsoString(value);
        }
        return this.valueType === 'isoDate' ? this.toIsoDate(value) : new Date(value.getTime());
    }

    isValid(value: unknown): value is Date {
        return value instanceof Date && !Number.isNaN(value.getTime());
    }

    toParts(value: Date): DateParts {
        if (this.zone === 'utc') {
            return {
                year: value.getUTCFullYear(),
                month: value.getUTCMonth() + 1,
                day: value.getUTCDate(),
                hour: value.getUTCHours(),
                minute: value.getUTCMinutes(),
                second: value.getUTCSeconds(),
                millisecond: value.getUTCMilliseconds()
            };
        }
        return {
            year: value.getFullYear(),
            month: value.getMonth() + 1,
            day: value.getDate(),
            hour: value.getHours(),
            minute: value.getMinutes(),
            second: value.getSeconds(),
            millisecond: value.getMilliseconds()
        };
    }

    fromParts(parts: Partial<DateParts> & Pick<DateParts, 'year' | 'month' | 'day'>): Date {
        const { year, month, day, hour = 0, minute = 0, second = 0, millisecond = 0 } = parts;
        if (this.zone === 'utc') {
            const date = new Date(Date.UTC(2000, 0, 1, hour, minute, second, millisecond));
            date.setUTCFullYear(year, month - 1, day);
            return date;
        }
        // setFullYear keeps the years below 100, which the Date constructor maps to 19xx
        const date = new Date(2000, 0, 1, hour, minute, second, millisecond);
        date.setFullYear(year, month - 1, day);
        return date;
    }

    toTimestamp(value: Date): number {
        return value.getTime();
    }

    now(): Date {
        return new Date();
    }
}

/**
 * Provides the native adapter with options, such as `provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })`.
 * @group Functions
 */
export function provideNativeDateAdapter(options: NativeDateAdapterOptions = {}): Provider {
    return { provide: DateAdapter, useFactory: () => new NativeDateAdapter(options) };
}
