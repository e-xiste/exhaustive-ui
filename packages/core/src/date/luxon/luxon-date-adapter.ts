import { Provider } from '@angular/core';
import { DateAdapter, DateNameStyle, DateParts } from '@exhaustive-ui/core/date';
import { DateTime, Info } from 'luxon';

/**
 * Type of the values that the Luxon adapter writes to the model:
 * - `iso`: an ISO 8601 instant in UTC, such as `2026-12-09T23:00:00.000Z`, ready to be stored as is;
 * - `isoDate`: the calendar date in the display zone, such as `2026-12-10`, for fields without time;
 * - `datetime`: a Luxon `DateTime` in the display zone;
 * - `date`: a `Date` object.
 * @group Types
 */
export type LuxonDateValueType = 'iso' | 'isoDate' | 'datetime' | 'date';

/**
 * Options of the Luxon adapter.
 * @group Interface
 */
export interface LuxonDateAdapterOptions {
    /**
     * Zone the dates are shown and typed in: `local` for the zone of the device, `utc`, or an IANA name such as `Europe/Paris`.
     * @defaultValue 'local'
     */
    zone?: string;
    /**
     * Type of the values written to the model. The adapter reads all of them, whatever this option.
     * @defaultValue 'iso'
     */
    valueType?: LuxonDateValueType;
}

/**
 * Adapter for Luxon: shows and types the dates in any IANA zone, and writes ISO instants in UTC (or Luxon `DateTime` objects) to the model.
 * Needs the `luxon` package (and `@types/luxon` for TypeScript).
 *
 * A typical setup for dates stored in UTC: `provideLuxonDateAdapter({ zone: 'Europe/Paris' })`. The components read `2026-12-09T23:00:00Z`
 * from the model, show December 10 at 00:00, and write back an ISO instant in UTC.
 * @group Components
 */
export class LuxonDateAdapter extends DateAdapter<DateTime> {
    readonly zone: string;

    readonly valueType: LuxonDateValueType;

    constructor(options: LuxonDateAdapterOptions = {}) {
        super();
        this.zone = options.zone ?? 'local';
        this.valueType = options.valueType ?? 'iso';
        const probe = DateTime.now().setZone(this.zone);
        if (!probe.isValid) {
            throw new Error(`LuxonDateAdapter: "${this.zone}" is not a zone Luxon knows (${probe.invalidExplanation ?? probe.invalidReason}).`);
        }
    }

    deserialize(value: unknown): DateTime | null {
        if (value === null || value === undefined || value === '') {
            return null;
        }
        let read: DateTime | null = null;
        if (DateTime.isDateTime(value)) {
            read = value.setZone(this.zone);
        } else if (value instanceof Date) {
            read = DateTime.fromJSDate(value, { zone: this.zone });
        } else if (typeof value === 'number') {
            read = Number.isFinite(value) ? DateTime.fromMillis(value, { zone: this.zone }) : null;
        } else if (typeof value === 'string') {
            // Without an offset, the text is read in the display zone; with one, the instant is moved to the display zone
            read = DateTime.fromISO(value.trim(), { zone: this.zone });
        }
        return read?.isValid ? read : null;
    }

    serialize(value: DateTime): string | DateTime | Date | null {
        switch (this.valueType) {
            case 'datetime':
                return value.setZone(this.zone);
            case 'date':
                return value.toJSDate();
            case 'isoDate':
                return value.setZone(this.zone).toISODate();
            default:
                return value.toUTC().toISO();
        }
    }

    isValid(value: unknown): value is DateTime {
        return DateTime.isDateTime(value) && value.isValid;
    }

    toParts(value: DateTime): DateParts {
        const { year, month, day, hour, minute, second, millisecond } = value.setZone(this.zone);
        return { year, month, day, hour, minute, second, millisecond };
    }

    fromParts(parts: Partial<DateParts> & Pick<DateParts, 'year' | 'month' | 'day'>): DateTime {
        // Luxon refuses out of range parts: roll them over first, as the native adapter does
        const normalized = new Date(Date.UTC(2000, 0, 1, parts.hour ?? 0, parts.minute ?? 0, parts.second ?? 0, parts.millisecond ?? 0));
        normalized.setUTCFullYear(parts.year, parts.month - 1, parts.day);
        return DateTime.fromObject(
            {
                year: normalized.getUTCFullYear(),
                month: normalized.getUTCMonth() + 1,
                day: normalized.getUTCDate(),
                hour: normalized.getUTCHours(),
                minute: normalized.getUTCMinutes(),
                second: normalized.getUTCSeconds(),
                millisecond: normalized.getUTCMilliseconds()
            },
            { zone: this.zone }
        );
    }

    toTimestamp(value: DateTime): number {
        return value.toMillis();
    }

    now(): DateTime {
        return DateTime.now().setZone(this.zone);
    }

    override monthNames(style: DateNameStyle = 'long', locale?: string): string[] {
        return Info.months(style, { locale, outputCalendar: 'gregory' });
    }

    override dayNames(style: DateNameStyle = 'long', locale?: string): string[] {
        // Luxon lists the days from Monday
        const names = Info.weekdays(style, { locale });
        return [names[6], ...names.slice(0, 6)];
    }

    override firstDayOfWeek(locale?: string): number {
        const withWeeks = Info as typeof Info & { getStartOfWeek?: (options: { locale?: string }) => number };
        const start = withWeeks.getStartOfWeek?.({ locale });
        // Luxon counts from 1 (Monday) to 7 (Sunday)
        return typeof start === 'number' ? start % 7 : super.firstDayOfWeek(locale);
    }
}

/**
 * Provides the Luxon adapter, such as `provideLuxonDateAdapter({ zone: 'Europe/Paris' })` or `provideLuxonDateAdapter({ zone: 'utc', valueType: 'datetime' })`.
 * @group Functions
 */
export function provideLuxonDateAdapter(options: LuxonDateAdapterOptions = {}): Provider {
    return { provide: DateAdapter, useFactory: () => new LuxonDateAdapter(options) };
}
