/**
 * Excel serial dates of the 1900 date system: day 1 is 1900-01-01, and day 60 is the 29 February 1900 that Excel keeps for compatibility with Lotus 1-2-3.
 * The time is the fraction of the day. The engine never uses `Date`: the parts are a wall clock, read and written by the DateAdapter at the edges.
 */
import type { SpreadsheetDateParts } from '@exhaustive-ui/core/types/spreadsheet';

/** Days from 1970-01-01 to a date of the proleptic Gregorian calendar (algorithm of Howard Hinnant). */
function daysFromCivil(year: number, month: number, day: number): number {
    const y = month <= 2 ? year - 1 : year;
    const era = Math.floor(y / 400);
    const yoe = y - era * 400;
    const mp = (month + 9) % 12;
    const doy = Math.floor((153 * mp + 2) / 5) + day - 1;
    const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
    return era * 146097 + doe - 719468;
}

/** Date from days since 1970-01-01. */
function civilFromDays(days: number): { year: number; month: number; day: number } {
    const z = days + 719468;
    const era = Math.floor(z / 146097);
    const doe = z - era * 146097;
    const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
    const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
    const mp = Math.floor((5 * doy + 2) / 153);
    const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
    const month = mp < 10 ? mp + 3 : mp - 9;
    return { year: yoe + era * 400 + (month <= 2 ? 1 : 0), month, day };
}

/** Days between 1899-12-30 and 1970-01-01. */
const EPOCH_OFFSET = 25569;

/**
 * Serial number of a date and time. Months and days out of range roll over, as with `DATE(2026, 14, 1)`.
 * @group Functions
 */
export function toSerialDate(parts: SpreadsheetDateParts): number {
    const months = parts.year * 12 + (parts.month - 1);
    const year = Math.floor(months / 12);
    const month = months - year * 12 + 1;
    // Excel counts the 29 February 1900 that does not exist: its months before March 1900 start one day earlier, and the days roll over from there,
    // so that DATE(1900,2,29) and DATE(1900,3,0) are both 60
    let start = daysFromCivil(year, month, 1) + EPOCH_OFFSET;
    if (start < 61) start -= 1;
    const serial = start + (parts.day - 1);
    const time = ((parts.hour ?? 0) * 3600000 + (parts.minute ?? 0) * 60000 + (parts.second ?? 0) * 1000 + (parts.millisecond ?? 0)) / 86400000;
    return serial + time;
}

/**
 * Date and time of a serial number.
 * @group Functions
 */
export function fromSerialDate(serial: number): Required<SpreadsheetDateParts> {
    let days = Math.floor(serial);
    let milliseconds = Math.round((serial - days) * 86400000);
    if (milliseconds >= 86400000) {
        days += 1;
        milliseconds -= 86400000;
    }
    let date: { year: number; month: number; day: number };
    if (days === 60) {
        date = { year: 1900, month: 2, day: 29 };
    } else if (days === 0) {
        // the day 0 of Excel is the 0 January 1900
        date = { year: 1900, month: 1, day: 0 };
    } else {
        date = civilFromDays((days < 60 ? days + 1 : days) - EPOCH_OFFSET);
    }
    const hour = Math.floor(milliseconds / 3600000);
    const minute = Math.floor((milliseconds % 3600000) / 60000);
    const second = Math.floor((milliseconds % 60000) / 1000);
    return { ...date, hour, minute, second, millisecond: milliseconds % 1000 };
}

/** The local wall clock of a `Date`, used when no DateAdapter is given. */
export function localDateParts(date: Date): SpreadsheetDateParts {
    return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate(),
        hour: date.getHours(),
        minute: date.getMinutes(),
        second: date.getSeconds(),
        millisecond: date.getMilliseconds()
    };
}
