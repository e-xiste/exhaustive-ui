import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { arePartsValid, DateAdapter, localeFirstDayOfWeek, NativeDateAdapter, parseIso, provideNativeDateAdapter } from '@exhaustive-ui/core/date';

describe('DateAdapter', () => {
    describe('injection', () => {
        it('injects the native adapter, in the zone of the device, by default', () => {
            TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
            const adapter = TestBed.inject(DateAdapter);
            expect(adapter).toBeInstanceOf(NativeDateAdapter);
            expect(adapter.zone).toBe('local');
        });

        it('takes the options of provideNativeDateAdapter', () => {
            TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })] });
            const adapter = TestBed.inject(DateAdapter) as NativeDateAdapter;
            expect(adapter.zone).toBe('utc');
            expect(adapter.serialize(new Date(Date.UTC(2026, 11, 9, 23)))).toBe('2026-12-09T23:00:00.000Z');
        });
    });

    describe('parseIso', () => {
        it('reads dates, wall clock times and instants', () => {
            expect(parseIso('2026-12-09')).toEqual({ parts: { year: 2026, month: 12, day: 9 } });
            expect(parseIso('2026-12-09T08:30')).toEqual({ parts: { year: 2026, month: 12, day: 9, hour: 8, minute: 30, second: 0, millisecond: 0 } });
            expect(parseIso('2026-12-09 08:30:15.1234')).toEqual({ parts: { year: 2026, month: 12, day: 9, hour: 8, minute: 30, second: 15, millisecond: 123 } });
            expect(parseIso('2026-12-09T23:00:00.000Z')).toEqual({ timestamp: Date.UTC(2026, 11, 9, 23) });
            expect(parseIso('2026-12-10T00:00:00+01:00')).toEqual({ timestamp: Date.UTC(2026, 11, 9, 23) });
            expect(parseIso('2026-12-10T05:45:00+0545')).toEqual({ timestamp: Date.UTC(2026, 11, 10) });
        });

        it('rejects texts that are not ISO 8601', () => {
            expect(parseIso('12/09/2026')).toBeNull();
            expect(parseIso('next monday')).toBeNull();
            expect(parseIso('')).toBeNull();
        });

        it('checks the parts', () => {
            expect(arePartsValid({ year: 2024, month: 2, day: 29 })).toBe(true);
            expect(arePartsValid({ year: 2026, month: 2, day: 29 })).toBe(false);
            expect(arePartsValid({ year: 2026, month: 13, day: 1 })).toBe(false);
            expect(arePartsValid({ year: 2026, month: 1, day: 1, hour: 24 })).toBe(false);
        });
    });

    describe('NativeDateAdapter in UTC', () => {
        const adapter = new NativeDateAdapter({ zone: 'utc' });

        it('reads the values of the model', () => {
            const instant = Date.UTC(2026, 11, 9, 23);
            expect(adapter.deserialize(new Date(instant))?.getTime()).toBe(instant);
            expect(adapter.deserialize(instant)?.getTime()).toBe(instant);
            expect(adapter.deserialize('2026-12-09T23:00:00Z')?.getTime()).toBe(instant);
            expect(adapter.deserialize('2026-12-09T23:00')?.getTime()).toBe(instant);
            expect(adapter.deserialize('2026-12-09')?.getTime()).toBe(Date.UTC(2026, 11, 9));
        });

        it('returns null for empty or invalid values', () => {
            expect(adapter.deserialize(null)).toBeNull();
            expect(adapter.deserialize(undefined)).toBeNull();
            expect(adapter.deserialize('')).toBeNull();
            expect(adapter.deserialize(new Date(NaN))).toBeNull();
            expect(adapter.deserialize('2026-02-30')).toBeNull();
            expect(adapter.deserialize('soon')).toBeNull();
            expect(adapter.deserialize({})).toBeNull();
        });

        it('does not share the Date it was given', () => {
            const date = new Date(Date.UTC(2026, 0, 1));
            const read = adapter.deserialize(date);
            expect(read).not.toBe(date);
        });

        it('goes from a value to its parts and back', () => {
            const value = adapter.fromParts({ year: 2026, month: 12, day: 9, hour: 23, minute: 5, second: 6, millisecond: 7 });
            expect(value.toISOString()).toBe('2026-12-09T23:05:06.007Z');
            expect(adapter.toParts(value)).toEqual({ year: 2026, month: 12, day: 9, hour: 23, minute: 5, second: 6, millisecond: 7 });
        });

        it('keeps the years below 100', () => {
            expect(adapter.toParts(adapter.fromParts({ year: 42, month: 3, day: 1 })).year).toBe(42);
        });

        it('rolls over out of range parts', () => {
            expect(adapter.toIsoDate(adapter.fromParts({ year: 2026, month: 1, day: 32 }))).toBe('2026-02-01');
            expect(adapter.toIsoDate(adapter.fromParts({ year: 2026, month: 3, day: 0 }))).toBe('2026-02-28');
        });

        it('writes the type of value chosen', () => {
            const value = adapter.fromParts({ year: 2026, month: 12, day: 9, hour: 23 });
            expect(new NativeDateAdapter({ zone: 'utc' }).serialize(value)).toEqual(value);
            expect(new NativeDateAdapter({ zone: 'utc', valueType: 'iso' }).serialize(value)).toBe('2026-12-09T23:00:00.000Z');
            expect(new NativeDateAdapter({ zone: 'utc', valueType: 'isoDate' }).serialize(value)).toBe('2026-12-09');
        });

        it('adds days, months and years and clamps the day', () => {
            const value = adapter.fromParts({ year: 2024, month: 1, day: 31, hour: 10 });
            expect(adapter.toIsoString(adapter.add(value, { months: 1 }))).toBe('2024-02-29T10:00:00.000Z');
            expect(adapter.toIsoString(adapter.add(value, { years: 1, months: 1 }))).toBe('2025-02-28T10:00:00.000Z');
            expect(adapter.toIsoString(adapter.add(value, { days: 1 }))).toBe('2024-02-01T10:00:00.000Z');
            expect(adapter.toIsoString(adapter.add(value, { months: -2 }))).toBe('2023-11-30T10:00:00.000Z');
        });

        it('compares days and instants', () => {
            const morning = adapter.fromParts({ year: 2026, month: 12, day: 9, hour: 1 });
            const evening = adapter.fromParts({ year: 2026, month: 12, day: 9, hour: 23 });
            expect(adapter.isSameDay(morning, evening)).toBe(true);
            expect(adapter.compare(morning, evening)).toBeLessThan(0);
            expect(adapter.dayOfWeek(morning)).toBe(3);
        });

        it('gives ISO week numbers', () => {
            expect(adapter.isoWeek(adapter.fromParts({ year: 2021, month: 1, day: 3 }))).toBe(53);
            expect(adapter.isoWeek(adapter.fromParts({ year: 2021, month: 1, day: 4 }))).toBe(1);
            expect(adapter.isoWeek(adapter.fromParts({ year: 2026, month: 12, day: 31 }))).toBe(53);
        });

        it('formats in UTC', () => {
            const value = adapter.fromParts({ year: 2026, month: 12, day: 9, hour: 23, minute: 30 });
            expect(adapter.format(value, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, 'fr-FR')).toBe('23:30');
            expect(adapter.format(value, { day: 'numeric', month: 'long', year: 'numeric' }, 'fr-FR')).toBe('9 décembre 2026');
        });

        it('bridges to wall clock dates and back', () => {
            const value = adapter.fromParts({ year: 2026, month: 12, day: 9, hour: 23, minute: 30 });
            const wallClock = adapter.toWallClockDate(value);
            expect([wallClock.getFullYear(), wallClock.getMonth(), wallClock.getDate(), wallClock.getHours(), wallClock.getMinutes()]).toEqual([2026, 11, 9, 23, 30]);
            expect(adapter.fromWallClockDate(wallClock).getTime()).toBe(value.getTime());
        });
    });

    describe('NativeDateAdapter in the zone of the device', () => {
        const adapter = new NativeDateAdapter();

        it('reads a text without offset on the local wall clock', () => {
            const value = adapter.deserialize('2026-03-29T02:30')!;
            const expected = new Date(2026, 2, 29, 2, 30);
            expect(value.getTime()).toBe(expected.getTime());
            expect(adapter.deserialize('2026-12-09')!.getHours()).toBe(0);
        });

        it('keeps the local wall clock through the bridge', () => {
            const value = new Date(2026, 6, 14, 22, 15);
            expect(adapter.fromWallClockDate(adapter.toWallClockDate(value)).getTime()).toBe(value.getTime());
            expect(adapter.toParts(value)).toEqual({ year: 2026, month: 7, day: 14, hour: 22, minute: 15, second: 0, millisecond: 0 });
        });

        it('gives today at midnight', () => {
            const today = adapter.today();
            const now = new Date();
            expect([today.getFullYear(), today.getMonth(), today.getDate(), today.getHours(), today.getMinutes()]).toEqual([now.getFullYear(), now.getMonth(), now.getDate(), 0, 0]);
        });
    });

    describe('names and weeks', () => {
        const adapter = new NativeDateAdapter();

        it('names the months and the days in the locale', () => {
            expect(adapter.monthNames('long', 'fr')[0]).toBe('janvier');
            expect(adapter.monthNames('short', 'en')[11]).toBe('Dec');
            expect(adapter.dayNames('long', 'de')[0]).toBe('Sonntag');
            expect(adapter.dayNames('narrow', 'en')).toEqual(['S', 'M', 'T', 'W', 'T', 'F', 'S']);
        });

        it('names the Gregorian months for locales with another default calendar', () => {
            const gregorianJanuary = new Intl.DateTimeFormat('fa-IR', { month: 'long', calendar: 'gregory', timeZone: 'UTC' }).format(Date.UTC(2021, 0, 15));
            expect(adapter.monthNames('long', 'fa-IR')[0]).toBe(gregorianJanuary);
            expect(adapter.format(new Date(Date.UTC(2026, 0, 15, 12)), { month: 'long' }, 'fa-IR')).toBe(gregorianJanuary);
            expect(adapter.monthNames('long', 'ar-SA')[0]).toBe(new Intl.DateTimeFormat('ar-SA', { month: 'long', calendar: 'gregory', timeZone: 'UTC' }).format(Date.UTC(2021, 0, 15)));
        });

        it('finds the first day of the week', () => {
            expect(localeFirstDayOfWeek('en-US')).toBe(0);
            expect(localeFirstDayOfWeek('fr-FR')).toBe(1);
            expect(localeFirstDayOfWeek('de')).toBe(1);
            expect(localeFirstDayOfWeek('ar-EG')).toBe(6);
            expect(localeFirstDayOfWeek('pt-BR')).toBe(0);
            expect(adapter.firstDayOfWeek('en-GB')).toBe(1);
        });
    });
});
