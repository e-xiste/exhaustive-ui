import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DateTime } from 'luxon';
import { FilterService } from './filterservice';

describe('FilterService', () => {
    it('dateAfter does not modify the row date (#373)', () => {
        const service = TestBed.inject(FilterService);
        const value = new Date(2026, 10, 20, 15, 30, 45);
        const filter = new Date(2026, 10, 19);

        expect(service.filters.dateAfter(value, filter)).toBe(true);
        expect(value.getHours()).toBe(15);
        expect(value.getMinutes()).toBe(30);
        expect(value.getSeconds()).toBe(45);
    });

    it('dateAfter still compares by day', () => {
        const service = TestBed.inject(FilterService);

        expect(service.filters.dateAfter(new Date(2026, 10, 20, 23, 0), new Date(2026, 10, 20))).toBe(false);
        expect(service.filters.dateAfter(new Date(2026, 10, 21, 0, 1), new Date(2026, 10, 20))).toBe(true);
    });

    it('startsWith and endsWith accept a non-string filter (optimus-ui#220)', () => {
        const service = TestBed.inject(FilterService);

        expect(() => service.filters.startsWith(123, 1)).not.toThrow();
        expect(service.filters.startsWith(123, 1)).toBe(true);
        expect(service.filters.startsWith(123, 2)).toBe(false);
        expect(service.filters.endsWith(123, 3)).toBe(true);
        expect(service.filters.endsWith(123, 1)).toBe(false);
        expect(service.filters.startsWith('abc', '  ')).toBe(true);
        expect(service.filters.endsWith('abc', '')).toBe(true);
    });

    it('notEquals ignores a blank filter (optimus-ui#316)', () => {
        const service = TestBed.inject(FilterService);

        expect(service.filters.notEquals('a', undefined)).toBe(true);
        expect(service.filters.notEquals('a', null)).toBe(true);
        expect(service.filters.notEquals('a', '')).toBe(true);
        expect(service.filters.notEquals('a', 'a')).toBe(false);
        expect(service.filters.notEquals('a', 'b')).toBe(true);
    });

    it('compares the date match modes by calendar day, with ISO texts and Luxon values', () => {
        const service = TestBed.inject(FilterService);
        const { dateIs, dateIsNot, dateBefore, dateAfter } = service.filters;

        expect(dateIs(new Date(2026, 11, 9, 18), '2026-12-09')).toBe(true);
        expect(dateIs('2026-12-09T18:00:00', new Date(2026, 11, 9))).toBe(true);
        expect(dateIsNot('2026-12-09', '2026-12-10')).toBe(true);
        expect(dateBefore(new Date(2026, 11, 9, 23, 59), new Date(2026, 11, 10, 12))).toBe(true);
        expect(dateBefore(new Date(2026, 11, 10, 8), new Date(2026, 11, 10, 12))).toBe(false);
        expect(dateAfter('2026-12-11', '2026-12-10')).toBe(true);
        expect(dateIs(DateTime.local(2026, 12, 9, 10), '2026-12-09')).toBe(true);
        expect(dateIs(new Date(2026, 11, 9).getTime(), new Date(2026, 11, 9, 20))).toBe(true);
        expect(dateIs('not a date', '2026-12-09')).toBe(false);
        expect(dateIsNot(null, '2026-12-09')).toBe(false);
        expect(dateBefore('2026-12-01', null)).toBe(true);
    });

    it('folds case and Latin accents with the case rules of the filter locale', () => {
        const service = TestBed.inject(FilterService);

        expect(service.filters.contains('Éléphant', 'ele', 'fr')).toBe(true);
        expect(service.filters.equals('ÉCOLE', 'ecole', 'fr')).toBe(true);
        // the Turkish İ and I stay findable in tr, and İ still reads i elsewhere
        expect(service.filters.startsWith('İzmir', 'iz', 'tr')).toBe(true);
        expect(service.filters.startsWith('Irmak', 'ır', 'tr')).toBe(true);
        expect(service.filters.contains('İzmir', 'izm', 'en')).toBe(true);
        expect(service.filter([{ city: 'İzmir' }, { city: 'Ankara' }], ['city'], 'izm', 'contains', 'tr')).toEqual([{ city: 'İzmir' }]);
    });
});
