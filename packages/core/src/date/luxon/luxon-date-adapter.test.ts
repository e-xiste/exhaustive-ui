import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DateAdapter } from '@exhaustive-ui/core/date';
import { DateTime } from 'luxon';
import { LuxonDateAdapter, provideLuxonDateAdapter } from './luxon-date-adapter';

describe('LuxonDateAdapter', () => {
    it('is provided with provideLuxonDateAdapter', () => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideLuxonDateAdapter({ zone: 'Europe/Paris' })] });
        const adapter = TestBed.inject(DateAdapter);
        expect(adapter).toBeInstanceOf(LuxonDateAdapter);
        expect(adapter.zone).toBe('Europe/Paris');
    });

    it('refuses a zone Luxon does not know', () => {
        expect(() => new LuxonDateAdapter({ zone: 'Mars/Olympus' })).toThrowError(/Mars\/Olympus/);
    });

    describe('dates stored in UTC, shown in Paris', () => {
        const adapter = new LuxonDateAdapter({ zone: 'Europe/Paris' });

        it('shows a UTC instant on the wall clock of Paris, on the next day', () => {
            const value = adapter.deserialize('2026-12-09T23:00:00.000Z')!;
            expect(adapter.toParts(value)).toEqual({ year: 2026, month: 12, day: 10, hour: 0, minute: 0, second: 0, millisecond: 0 });
            expect(adapter.toIsoDate(value)).toBe('2026-12-10');
        });

        it('writes back an ISO instant in UTC by default', () => {
            const picked = adapter.fromParts({ year: 2026, month: 12, day: 10 });
            expect(adapter.serialize(picked)).toBe('2026-12-09T23:00:00.000Z');
            const summer = adapter.fromParts({ year: 2026, month: 7, day: 14, hour: 9, minute: 30 });
            expect(adapter.serialize(summer)).toBe('2026-07-14T07:30:00.000Z');
        });

        it('reads a text without offset in the display zone', () => {
            expect(adapter.serialize(adapter.deserialize('2026-12-10T08:00')!)).toBe('2026-12-10T07:00:00.000Z');
            expect(adapter.serialize(adapter.deserialize('2026-12-10')!)).toBe('2026-12-09T23:00:00.000Z');
        });

        it('reads Date objects, timestamps and DateTime objects of another zone', () => {
            const instant = Date.UTC(2026, 11, 9, 23);
            expect(adapter.toIsoDate(adapter.deserialize(new Date(instant))!)).toBe('2026-12-10');
            expect(adapter.toIsoDate(adapter.deserialize(instant)!)).toBe('2026-12-10');
            const inTokyo = DateTime.fromMillis(instant, { zone: 'Asia/Tokyo' });
            expect(adapter.toParts(adapter.deserialize(inTokyo)!).hour).toBe(0);
        });

        it('returns null for empty or invalid values', () => {
            expect(adapter.deserialize(null)).toBeNull();
            expect(adapter.deserialize('')).toBeNull();
            expect(adapter.deserialize('2026-02-30')).toBeNull();
            expect(adapter.deserialize('tomorrow')).toBeNull();
            expect(adapter.deserialize(DateTime.invalid('test'))).toBeNull();
            expect(adapter.deserialize(new Date(NaN))).toBeNull();
        });

        it('moves a time that does not exist when the clocks go forward', () => {
            // 2026-03-29: 02:00 to 03:00 does not exist in Paris
            const value = adapter.fromParts({ year: 2026, month: 3, day: 29, hour: 2, minute: 30 });
            expect(adapter.toParts(value).hour).toBe(3);
            expect(adapter.serialize(value)).toBe('2026-03-29T01:30:00.000Z');
        });

        it('keeps the time of day across the change of hour', () => {
            const before = adapter.fromParts({ year: 2026, month: 3, day: 28, hour: 12 });
            const after = adapter.add(before, { days: 1 });
            expect(adapter.toParts(after).hour).toBe(12);
            expect(adapter.toTimestamp(after) - adapter.toTimestamp(before)).toBe(23 * 3600 * 1000);
        });

        it('rolls over out of range parts', () => {
            expect(adapter.toIsoDate(adapter.fromParts({ year: 2026, month: 12, day: 32 }))).toBe('2027-01-01');
        });

        it('formats in the display zone', () => {
            const value = adapter.deserialize('2026-12-09T23:30:00Z')!;
            expect(adapter.format(value, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, 'fr-FR')).toBe('00:30');
        });
    });

    describe('zones with an offset that is not a whole hour', () => {
        it('handles Kathmandu (+05:45)', () => {
            const adapter = new LuxonDateAdapter({ zone: 'Asia/Kathmandu' });
            const value = adapter.deserialize('2026-12-09T18:15:00Z')!;
            expect(adapter.toIsoDate(value)).toBe('2026-12-10');
            expect(adapter.toParts(value).hour).toBe(0);
            expect(adapter.serialize(adapter.fromParts({ year: 2026, month: 12, day: 10 }))).toBe('2026-12-09T18:15:00.000Z');
        });

        it('handles Darwin (+09:30)', () => {
            const adapter = new LuxonDateAdapter({ zone: 'Australia/Darwin' });
            expect(adapter.serialize(adapter.fromParts({ year: 2026, month: 1, day: 1 }))).toBe('2025-12-31T14:30:00.000Z');
        });
    });

    describe('value types', () => {
        const value = DateTime.fromISO('2026-12-09T23:00:00Z', { zone: 'utc' });

        it('writes the type chosen', () => {
            expect(new LuxonDateAdapter({ zone: 'Europe/Paris', valueType: 'isoDate' }).serialize(value)).toBe('2026-12-10');
            const asDateTime = new LuxonDateAdapter({ zone: 'Europe/Paris', valueType: 'datetime' }).serialize(value) as DateTime;
            expect(DateTime.isDateTime(asDateTime)).toBe(true);
            expect(asDateTime.zoneName).toBe('Europe/Paris');
            expect((new LuxonDateAdapter({ valueType: 'date' }).serialize(value) as Date).getTime()).toBe(value.toMillis());
        });
    });

    describe('names and weeks', () => {
        const adapter = new LuxonDateAdapter({ zone: 'utc' });

        it('names the months and the days from Sunday', () => {
            expect(adapter.monthNames('long', 'fr')[0]).toBe('janvier');
            expect(adapter.dayNames('long', 'fr')[0]).toBe('dimanche');
            expect(adapter.dayNames('short', 'en')[1]).toBe('Mon');
        });

        it('names the Gregorian months for locales with another default calendar', () => {
            expect(adapter.monthNames('long', 'fa-IR')[0]).toBe(new Intl.DateTimeFormat('fa-IR', { month: 'long', calendar: 'gregory', timeZone: 'UTC' }).format(Date.UTC(2021, 0, 15)));
        });

        it('finds the first day of the week', () => {
            expect(adapter.firstDayOfWeek('en-US')).toBe(0);
            expect(adapter.firstDayOfWeek('fr-FR')).toBe(1);
        });

        it('gives ISO week numbers in the display zone', () => {
            const paris = new LuxonDateAdapter({ zone: 'Europe/Paris' });
            // 2021-01-03T23:30Z is Monday January 4 in Paris: week 1, while it is still week 53 in UTC
            const instant = '2021-01-03T23:30:00Z';
            expect(paris.isoWeek(paris.deserialize(instant)!)).toBe(1);
            expect(adapter.isoWeek(adapter.deserialize(instant)!)).toBe(53);
        });
    });
});
