/** Milliseconds in a day. */
const MS_PER_DAY = 86_400_000;

/**
 * Number of a calendar day: days since 1970-01-01, which is day 0. Time zones and clocks play no part: the scheduler works on whole days only.
 * @param year - Full year, such as 2026.
 * @param month - From 1 (January) to 12.
 * @param day - Day of the month; out of range days roll over, such as day 32 into the next month.
 * @group Functions
 */
export function ganttDayNumber(year: number, month: number, day: number): number {
    const date = new Date(Date.UTC(2000, 0, 1));
    date.setUTCFullYear(year, month - 1, day);
    return Math.round(date.getTime() / MS_PER_DAY);
}

/**
 * Year, month (1 to 12) and day of a day number.
 * @param dayNumber - Days since 1970-01-01.
 * @group Functions
 */
export function ganttDayParts(dayNumber: number): { year: number; month: number; day: number } {
    const date = new Date(dayNumber * MS_PER_DAY);
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

/**
 * Day of the week of a day number: 0 for Sunday... 6 for Saturday.
 * @param dayNumber - Days since 1970-01-01 (a Thursday).
 * @group Functions
 */
export function ganttWeekday(dayNumber: number): number {
    return mod(dayNumber + 4, 7);
}

/**
 * Day number of the local calendar date of a `Date` (its getFullYear, getMonth and getDate).
 * @group Functions
 */
export function ganttDayFromDate(date: Date): number {
    return ganttDayNumber(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

/**
 * A `Date` at local midnight of a day number.
 * @group Functions
 */
export function ganttDateFromDay(dayNumber: number): Date {
    const { year, month, day } = ganttDayParts(dayNumber);
    const date = new Date(2000, 0, 1);
    date.setFullYear(year, month - 1, day);
    return date;
}

export function mod(value: number, divisor: number): number {
    return ((value % divisor) + divisor) % divisor;
}
