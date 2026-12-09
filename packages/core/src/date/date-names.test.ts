import { LOCALE_ID, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import { injectDateNames } from '@exhaustive-ui/core/date';

describe('injectDateNames', () => {
    function names(providers: unknown[] = [], own?: () => string | undefined) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
        return TestBed.runInInjectionContext(() => injectDateNames(own));
    }

    it('keeps the English texts and Sunday for en-US', () => {
        const value = names()();
        expect(value.dayNamesMin).toEqual(['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']);
        expect(value.monthNamesShort[0]).toBe('Jan');
        expect(value.firstDayOfWeek).toBe(0);
    });

    it('takes the first day of the week of an English locale from Intl', () => {
        expect(names([{ provide: LOCALE_ID, useValue: 'en-GB' }])().firstDayOfWeek).toBe(1);
    });

    it('takes the names and the first day from the locale when the translation does not set them', () => {
        const value = names([provideExhaustive({ locale: 'fr-FR' })])();
        expect(value.monthNames[0]).toBe('janvier');
        expect(value.dayNames[0]).toBe('dimanche');
        expect(value.dayNamesMin[1]).toBe('L');
        expect(value.firstDayOfWeek).toBe(1);
    });

    it('prefers the own locale', () => {
        expect(names([provideExhaustive({ locale: 'fr-FR' })], () => 'de-DE')().monthNames[2]).toBe('März');
    });

    it('uses the names and the first day the application set, and follows changes', () => {
        const value = names([provideExhaustive({ locale: 'fr-FR' })]);
        TestBed.inject(Exhaustive).setTranslation({ dayNamesMin: ['Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa'], firstDayOfWeek: 0 });
        expect(value().dayNamesMin[1]).toBe('Lu');
        expect(value().firstDayOfWeek).toBe(0);
        expect(value().monthNames[0]).toBe('janvier');
    });
});
