import { computed, inject, Signal } from '@angular/core';
import { Exhaustive, injectLocale } from '@exhaustive-ui/core/config';
import { DateAdapter } from './date-adapter';

/**
 * Names of the months and the days, and the first day of the week, as the date components show them.
 * @group Interface
 */
export interface DateNames {
    /** From January. */
    monthNames: string[];
    monthNamesShort: string[];
    /** From Sunday. */
    dayNames: string[];
    dayNamesShort: string[];
    dayNamesMin: string[];
    /** 0 for Sunday... 6 for Saturday. */
    firstDayOfWeek: number;
}

/**
 * The names of the months and the days and the first day of the week, as a signal. Each one comes from the translation when the application set it
 * (with a locale file, `provideExhaustive` or `setTranslation`), otherwise from the locale through the DateAdapter (`Intl`). English locales keep the
 * texts and the first day of the week of the translation (Sunday unless set), so English applications see no change; set `firstDayOfWeek: 1` for en-GB.
 * Must be called in an injection context.
 * @param own - The component's own locale, usually its `locale` input.
 * @group Functions
 */
export function injectDateNames(own?: () => string | null | undefined): Signal<DateNames> {
    const config = inject(Exhaustive);
    const adapter = inject(DateAdapter);
    const locale = injectLocale(own);

    return computed(() => {
        const translation = config.translations();
        const provided = config.providedTranslationKeys();
        const resolved = locale();
        const english = languageOf(resolved) === 'en';
        const pick = (key: 'monthNames' | 'monthNamesShort' | 'dayNames' | 'dayNamesShort' | 'dayNamesMin', fromLocale: () => string[]): string[] => {
            const fromTranslation = translation[key];
            return provided.has(key) || english || !fromTranslation ? (fromTranslation ?? fromLocale()) : fromLocale();
        };
        return {
            monthNames: pick('monthNames', () => adapter.monthNames('long', resolved)),
            monthNamesShort: pick('monthNamesShort', () => adapter.monthNames('short', resolved)),
            dayNames: pick('dayNames', () => adapter.dayNames('long', resolved)),
            dayNamesShort: pick('dayNamesShort', () => adapter.dayNames('short', resolved)),
            dayNamesMin: pick('dayNamesMin', () => adapter.dayNames('narrow', resolved)),
            firstDayOfWeek: (provided.has('firstDayOfWeek') || english) && typeof translation.firstDayOfWeek === 'number' ? translation.firstDayOfWeek : adapter.firstDayOfWeek(resolved)
        };
    });
}

function languageOf(locale: string): string {
    try {
        return new Intl.Locale(locale).language;
    } catch {
        return locale.split(/[-_]/)[0].toLowerCase();
    }
}
