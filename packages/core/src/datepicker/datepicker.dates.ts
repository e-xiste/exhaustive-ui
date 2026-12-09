import { inject, Provider } from '@angular/core';
import { DateAdapter, NativeDateAdapter } from '@exhaustive-ui/core/date';

/**
 * Reads and writes the dates of a date component through the DateAdapter. The component keeps its calendar logic on `Date` objects that carry the wall
 * clock of the display zone, and calls this at its edges: the values of the model and the inputs in, the picked dates out, and the current day.
 * @group Utils
 */
export class DatePickerDates {
    /** Whether the adapter is the default one: `Date` values in the zone of the device, which are kept as they are. */
    readonly native: boolean;

    constructor(readonly adapter: DateAdapter<any>) {
        this.native = adapter instanceof NativeDateAdapter && adapter.zone === 'local' && adapter.valueType === 'date';
    }

    /**
     * A value of the model or of an input (a `Date`, an ISO 8601 text, a timestamp or a value of the adapter) as a wall clock `Date` of the display zone.
     * @returns The date, or null when the value is empty or not a date.
     */
    read(value: unknown): Date | null {
        if (value === null || value === undefined || value === '') return null;
        if (this.native && value instanceof Date) return value;
        const read = this.adapter.deserialize(value);
        if (read !== null) return this.adapter.toWallClockDate(read);
        if (this.native && typeof value === 'string') {
            // Texts that are not ISO 8601 keep the reading of the Date constructor, as before the adapter
            const date = new Date(value);
            return isNaN(date.getTime()) ? null : date;
        }
        return null;
    }

    /** Each date of a list read with `read`, the values that are not dates kept as they are. */
    readAll<T>(values: readonly T[]): (Date | T)[] {
        return values.map((value) => (value === null || value === undefined ? value : (this.read(value) ?? value)));
    }

    /** A wall clock `Date` picked by the user as the value written to the model; other values (null, an invalid text) are kept as they are. */
    write(date: unknown): any {
        if (this.native || !(date instanceof Date) || isNaN(date.getTime())) return date;
        return this.adapter.serialize(this.adapter.fromWallClockDate(date));
    }

    /** `write` for a date or a list of dates. */
    writeValue(value: unknown): any {
        return Array.isArray(value) ? value.map((date) => this.write(date)) : this.write(value);
    }

    /** The current date and time on the wall clock of the display zone. */
    now(): Date {
        return this.adapter.toWallClockDate(this.adapter.now());
    }
}

/**
 * The adapter of a calendar embedded in another date component, which gives it wall clock dates: the values are `Date` objects kept as they are, and the
 * current day is the one of the display zone of the outer adapter.
 * @group Components
 */
export class WallClockDateAdapter extends NativeDateAdapter {
    constructor(readonly source: DateAdapter<any>) {
        super();
    }

    override now(): Date {
        return this.source.toWallClockDate(this.source.now());
    }
}

/**
 * Provides a `WallClockDateAdapter` over the adapter of the parent injector, for the view of a component that embeds a DatePicker.
 * @group Functions
 */
export function provideWallClockDateAdapter(): Provider {
    return { provide: DateAdapter, useFactory: () => new WallClockDateAdapter(inject(DateAdapter, { skipSelf: true })) };
}
