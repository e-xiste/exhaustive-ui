import { inject, Injectable, InjectionToken, signal, WritableSignal } from '@angular/core';
import { createTextMatcher, TextMatcher } from '@exhaustive-ui/core/utils';
import { equals, removeAccents, resolveFieldData } from '@exhaustive-ui/utils';

/**
 * Whether the text filters ignore accents, as a signal shared by `FilterService` and the configuration: set it with `provideExhaustive({ filterIgnoreAccents: true })`.
 * @group Types
 */
export const FILTER_IGNORE_ACCENTS = new InjectionToken<WritableSignal<boolean>>('FILTER_IGNORE_ACCENTS', { providedIn: 'root', factory: () => signal(false) });

/**
 * The historical folding of the text match modes: lower case for the locale, then the accents of the Latin-1 and Latin Extended-A letters removed.
 * Lowering the case first keeps the Turkish `İ` and `I` findable in `tr`, and the dot that `İ` keeps in lower case elsewhere is dropped.
 * @param value - The text.
 * @param locale - The locale of the case rules.
 * @group Functions
 */
export function foldLatin(value: unknown, locale?: string): string {
    return removeAccents(String(value).toLocaleLowerCase(locale)).replace(/\u0307/g, '');
}

@Injectable({ providedIn: 'root' })
export class FilterService {
    /**
     * Whether the text match modes ignore accents with the full Unicode folding of {@link createTextMatcher} (`e` finds `é`, `ễ` or `ę`) and the case rules of the filter locale.
     * When false, the default, they keep their historical behaviour: case ignored and the accents of the Latin-1 and Latin Extended-A letters removed.
     * Set with `provideExhaustive({ filterIgnoreAccents: true })`.
     */
    readonly ignoreAccents = inject(FILTER_IGNORE_ACCENTS);

    /**
     * The matcher of the text match modes when {@link ignoreAccents} is set.
     */
    private matcher(filterLocale: string | undefined): TextMatcher {
        return createTextMatcher(filterLocale, { sensitivity: 'base' });
    }

    filter(value: any[], fields: any[], filterValue: any, filterMatchMode: string, filterLocale?: string) {
        let filteredItems: any[] = [];

        if (value) {
            for (let item of value) {
                for (let field of fields) {
                    let fieldValue = resolveFieldData(item, field);

                    if (this.filters[filterMatchMode](fieldValue, filterValue, filterLocale)) {
                        filteredItems.push(item);
                        break;
                    }
                }
            }
        }

        return filteredItems;
    }

    public filters: { [rule: string]: Function } = {
        startsWith: (value: any, filter: any, filterLocale?: any): boolean => {
            if (filter === undefined || filter === null || (typeof filter === 'string' && filter.trim() === '')) {
                return true;
            }

            if (value === undefined || value === null) {
                return false;
            }

            if (this.ignoreAccents()) {
                return this.matcher(filterLocale).startsWith(value, filter);
            }

            let filterValue = foldLatin(filter, filterLocale);
            let stringValue = foldLatin(value, filterLocale);

            return stringValue.slice(0, filterValue.length) === filterValue;
        },

        contains: (value: any, filter: any, filterLocale?: any): boolean => {
            if (filter === undefined || filter === null || (typeof filter === 'string' && filter.trim() === '')) {
                return true;
            }

            if (value === undefined || value === null) {
                return false;
            }

            if (this.ignoreAccents()) {
                return this.matcher(filterLocale).contains(value, filter);
            }

            let filterValue = foldLatin(filter, filterLocale);
            let stringValue = foldLatin(value, filterLocale);

            return stringValue.indexOf(filterValue) !== -1;
        },

        notContains: (value: any, filter: any, filterLocale?: any): boolean => {
            if (filter === undefined || filter === null || (typeof filter === 'string' && filter.trim() === '')) {
                return true;
            }

            if (value === undefined || value === null) {
                return false;
            }

            if (this.ignoreAccents()) {
                return !this.matcher(filterLocale).contains(value, filter);
            }

            let filterValue = foldLatin(filter, filterLocale);
            let stringValue = foldLatin(value, filterLocale);

            return stringValue.indexOf(filterValue) === -1;
        },

        endsWith: (value: any, filter: any, filterLocale?: any): boolean => {
            if (filter === undefined || filter === null || (typeof filter === 'string' && filter.trim() === '')) {
                return true;
            }

            if (value === undefined || value === null) {
                return false;
            }

            if (this.ignoreAccents()) {
                return this.matcher(filterLocale).endsWith(value, filter);
            }

            let filterValue = foldLatin(filter, filterLocale);
            let stringValue = foldLatin(value, filterLocale);

            return stringValue.indexOf(filterValue, stringValue.length - filterValue.length) !== -1;
        },

        equals: (value: any, filter: any, filterLocale?: any): boolean => {
            if (filter === undefined || filter === null || (typeof filter === 'string' && filter.trim() === '')) {
                return true;
            }

            if (value === undefined || value === null) {
                return false;
            }

            if (value.getTime && filter.getTime) return value.getTime() === filter.getTime();
            else if (value == filter) return true;
            else if (this.ignoreAccents()) return this.matcher(filterLocale).equals(value, filter);
            else return foldLatin(value, filterLocale) == foldLatin(filter, filterLocale);
        },

        notEquals: (value: any, filter: any, filterLocale?: any): boolean => {
            if (filter === undefined || filter === null || (typeof filter === 'string' && filter.trim() === '')) {
                return true;
            }

            if (value === undefined || value === null) {
                return true;
            }

            if (value.getTime && filter.getTime) return value.getTime() !== filter.getTime();
            else if (value == filter) return false;
            else if (this.ignoreAccents()) return !this.matcher(filterLocale).equals(value, filter);
            else return foldLatin(value, filterLocale) != foldLatin(filter, filterLocale);
        },

        in: (value: any, filter: any[]): boolean => {
            if (filter === undefined || filter === null || filter.length === 0) {
                return true;
            }

            for (let i = 0; i < filter.length; i++) {
                if (equals(value, filter[i])) {
                    return true;
                }
            }

            return false;
        },

        between: (value: any, filter: any[]): boolean => {
            if (filter == null || filter[0] == null || filter[1] == null) {
                return true;
            }

            if (value === undefined || value === null) {
                return false;
            }

            if (value.getTime) return filter[0].getTime() <= value.getTime() && value.getTime() <= filter[1].getTime();
            else return filter[0] <= value && value <= filter[1];
        },

        lt: (value: any, filter: any, filterLocale?: any): boolean => {
            if (filter === undefined || filter === null) {
                return true;
            }

            if (value === undefined || value === null) {
                return false;
            }

            if (value.getTime && filter.getTime) return value.getTime() < filter.getTime();
            else return value < filter;
        },

        lte: (value: any, filter: any, filterLocale?: any): boolean => {
            if (filter === undefined || filter === null) {
                return true;
            }

            if (value === undefined || value === null) {
                return false;
            }

            if (value.getTime && filter.getTime) return value.getTime() <= filter.getTime();
            else return value <= filter;
        },

        gt: (value: any, filter: any, filterLocale?: any): boolean => {
            if (filter === undefined || filter === null) {
                return true;
            }

            if (value === undefined || value === null) {
                return false;
            }

            if (value.getTime && filter.getTime) return value.getTime() > filter.getTime();
            else return value > filter;
        },

        gte: (value: any, filter: any, filterLocale?: any): boolean => {
            if (filter === undefined || filter === null) {
                return true;
            }

            if (value === undefined || value === null) {
                return false;
            }

            if (value.getTime && filter.getTime) return value.getTime() >= filter.getTime();
            else return value >= filter;
        },

        is: (value: any, filter: any, filterLocale?: any): boolean => {
            return this.filters.equals(value, filter, filterLocale);
        },

        isNot: (value: any, filter: any, filterLocale?: any): boolean => {
            return this.filters.notEquals(value, filter, filterLocale);
        },

        before: (value: any, filter: any, filterLocale?: any): boolean => {
            return this.filters.lt(value, filter, filterLocale);
        },

        after: (value: any, filter: any, filterLocale?: any): boolean => {
            return this.filters.gt(value, filter, filterLocale);
        },

        dateIs: (value: any, filter: any): boolean => {
            if (filter === undefined || filter === null) {
                return true;
            }

            const day = dayOf(value);
            const wanted = dayOf(filter);
            return day !== undefined && wanted !== undefined && day === wanted;
        },

        dateIsNot: (value: any, filter: any): boolean => {
            if (filter === undefined || filter === null) {
                return true;
            }

            const day = dayOf(value);
            const wanted = dayOf(filter);
            return day !== undefined && wanted !== undefined && day !== wanted;
        },

        dateBefore: (value: any, filter: any): boolean => {
            if (filter === undefined || filter === null) {
                return true;
            }

            const day = dayOf(value);
            const wanted = dayOf(filter);
            return day !== undefined && wanted !== undefined && day < wanted;
        },

        dateAfter: (value: any, filter: any): boolean => {
            if (filter === undefined || filter === null) {
                return true;
            }

            // The row's own Date is only read: filtering must not modify it.
            const day = dayOf(value);
            const wanted = dayOf(filter);
            return day !== undefined && wanted !== undefined && day > wanted;
        }
    };

    register(rule: string, fn: Function) {
        this.filters[rule] = fn;
    }
}

/**
 * A Date from a filter or field value: a `Date`, an ISO 8601 text (a date alone, such as `2026-12-09`, is midnight in local time), a timestamp, or an object
 * with `toJSDate()` (a Luxon `DateTime`) or `toDate()`.
 */
function toDate(value: any): Date | null {
    if (value === undefined || value === null || value === '') {
        return null;
    }
    let date: Date | null = null;
    if (value instanceof Date) {
        date = value;
    } else if (typeof value === 'number') {
        date = new Date(value);
    } else if (typeof value === 'string') {
        const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
        date = day ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])) : new Date(value);
    } else if (typeof value.toJSDate === 'function') {
        date = value.toJSDate();
    } else if (typeof value.toDate === 'function') {
        date = value.toDate();
    }
    return date instanceof Date && !isNaN(date.getTime()) ? date : null;
}

/** The calendar day of a value in local time, as a number such as 20261209. */
function dayOf(value: any): number | undefined {
    const date = toDate(value);
    return date ? date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate() : undefined;
}
