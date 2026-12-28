import type { PivotAxisField, PivotDateGroup, PivotDateMember, PivotField, PivotFieldType } from '@exhaustive-ui/core/types/pivotgrid';

/**
 * Key of the empty members (`null`, `undefined`, `NaN`) of a field, in member paths and filters.
 * @group Constants
 */
export const PIVOT_EMPTY_KEY = '\u0000';

/**
 * Parts of a calendar day.
 * @group Interface
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export interface PivotDayParts {
    year: number;
    month: number;
    day: number;
}

/**
 * A level of an axis: a field placed in the rows or the columns, with its type and its grouping resolved.
 * @group Interface
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export interface PivotLevel {
    /** Key of the level: the name of the field, followed by `:` and the grouping for a date field (`orderDate:quarter`). */
    key: string;
    /** Name of the field. */
    field: string;
    /** Type of the values. */
    type: PivotFieldType;
    /** Grouping of a date field. */
    dateGroup?: PivotDateGroup;
    /** The field, when it is in the `fields` list. */
    definition?: PivotField;
    /** Text of the level given in the layout. */
    header?: string;
}

const DATE_GROUPS: PivotDateGroup[] = ['year', 'quarter', 'month', 'week', 'day'];

/**
 * Whether a text is one of the date groups.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function isPivotDateGroup(value: unknown): value is PivotDateGroup {
    return typeof value === 'string' && (DATE_GROUPS as string[]).includes(value);
}

/**
 * Type of a field read from its values that are not empty, among the first 64 records: the type they all share, `string` when they mix types
 * (numbers and texts, for instance) or when there is none.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function inferFieldType(data: readonly any[], field: string): PivotFieldType {
    const n = Math.min(data.length, 64);
    let found: PivotFieldType | null = null;
    for (let i = 0; i < n; i++) {
        const value = data[i]?.[field];
        if (value === null || value === undefined) continue;
        const type: PivotFieldType = typeof value === 'number' ? 'number' : typeof value === 'boolean' ? 'boolean' : value instanceof Date ? 'date' : 'string';
        if (found && found !== type) return 'string';
        found = type;
    }
    return found ?? 'string';
}

/**
 * The level of a field of the layout.
 * @param axisField - The field placed in the rows or columns, or its name.
 * @param fields - The fields of the pivot.
 * @param data - The records, to infer the type of a field that does not give it.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function resolvePivotLevel(axisField: PivotAxisField | string, fields: readonly PivotField[] | undefined, data: readonly any[]): PivotLevel {
    const spec: PivotAxisField = typeof axisField === 'string' ? { field: axisField } : axisField;
    const definition = fields?.find((f) => f.name === spec.field);
    const type: PivotFieldType = definition?.type ?? (spec.dateGroup ? 'date' : inferFieldType(data, spec.field));
    if (type === 'date') {
        const dateGroup = isPivotDateGroup(spec.dateGroup) ? spec.dateGroup : isPivotDateGroup(definition?.dateGroup) ? definition!.dateGroup : 'year';
        return { key: `${spec.field}:${dateGroup}`, field: spec.field, type, dateGroup, definition, header: spec.header };
    }
    return { key: spec.field, field: spec.field, type, definition, header: spec.header };
}

/**
 * Parts of a day read with the clock of the device: `Date` objects and timestamps in local time, ISO dates as written.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function defaultDayParts(value: unknown): PivotDayParts | null {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'string') {
        const match = /^(\d{4})-(\d{2})-(\d{2})(?![\d:T ])/.exec(value.trim());
        if (match) return { year: +match[1], month: +match[2], day: +match[3] };
    }
    const date = value instanceof Date ? value : typeof value === 'number' || typeof value === 'string' ? new Date(value) : null;
    if (!date || Number.isNaN(date.getTime())) return null;
    return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

/**
 * Days since 1970-01-01 of a calendar day, without time zones.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function pivotDayNumber(year: number, month: number, day: number): number {
    return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

function partsOfDay(dayNumber: number): PivotDayParts {
    const date = new Date(dayNumber * 86_400_000);
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

/**
 * Week of a day: ISO 8601 weeks when the week starts on Monday, otherwise the week that holds the 1st of January is the first week of the year.
 * @param firstDayOfWeek - First day of the week, 0 for Sunday.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function pivotWeek(year: number, month: number, day: number, firstDayOfWeek: number): { year: number; week: number } {
    const n = pivotDayNumber(year, month, day);
    // 1970-01-01 was a Thursday (4)
    const weekday = (((n + 4) % 7) + 7) % 7;
    if (firstDayOfWeek === 1) {
        const thursday = n - ((weekday + 6) % 7) + 3;
        const weekYear = partsOfDay(thursday).year;
        return { year: weekYear, week: Math.floor((thursday - pivotDayNumber(weekYear, 1, 1)) / 7) + 1 };
    }
    const start = n - ((weekday - firstDayOfWeek + 7) % 7);
    const weekYear = partsOfDay(start + 6).year;
    const jan1 = pivotDayNumber(weekYear, 1, 1);
    const jan1Weekday = (((jan1 + 4) % 7) + 7) % 7;
    const firstStart = jan1 - ((jan1Weekday - firstDayOfWeek + 7) % 7);
    return { year: weekYear, week: Math.floor((start - firstStart) / 7) + 1 };
}

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

/**
 * The date member of a day in a group, with its key and its rank in the natural order.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function pivotDateMember(parts: PivotDayParts, group: PivotDateGroup, firstDayOfWeek: number): { key: string; rank: number; member: PivotDateMember } {
    const { year, month, day } = parts;
    switch (group) {
        case 'year':
            return { key: String(year), rank: year, member: { group, year } };
        case 'quarter': {
            const quarter = Math.floor((month - 1) / 3) + 1;
            return { key: `${year}-Q${quarter}`, rank: year * 10 + quarter, member: { group, year, quarter } };
        }
        case 'month':
            return { key: `${year}-${pad(month)}`, rank: year * 100 + month, member: { group, year, month } };
        case 'week': {
            const week = pivotWeek(year, month, day, firstDayOfWeek);
            return { key: `${week.year}-W${pad(week.week)}`, rank: week.year * 100 + week.week, member: { group, year: week.year, week: week.week } };
        }
        default:
            return { key: `${year}-${pad(month)}-${pad(day)}`, rank: year * 10_000 + month * 100 + day, member: { group: 'day', year, month, day } };
    }
}

/**
 * Escapes a member key for a path: `%` and `/`.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function escapePivotKey(key: string): string {
    return key.indexOf('%') < 0 && key.indexOf('/') < 0 ? key : key.replace(/%/g, '%25').replace(/\//g, '%2F');
}

/**
 * Path key of a group, as `collapsed` stores it: the member keys joined with `/`.
 * @group Method
 */
export function pivotPathKey(path: readonly string[]): string {
    return path.map(escapePivotKey).join('/');
}

/** The member keys of a path key. */
export function parsePivotPathKey(key: string): string[] {
    if (key === '') return [];
    return key.split('/').map((part) => (part.indexOf('%') < 0 ? part : part.replace(/%2F/gi, '/').replace(/%25/g, '%')));
}

/**
 * Key of a value as a member of a level that is not a date: text of the value, or the empty key.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function plainMemberKey(value: unknown): string {
    if (value === null || value === undefined) return PIVOT_EMPTY_KEY;
    switch (typeof value) {
        case 'string':
            return value;
        case 'number':
            return Number.isNaN(value) ? PIVOT_EMPTY_KEY : String(value);
        case 'boolean':
            return value ? 'true' : 'false';
        default:
            if (value instanceof Date) return Number.isNaN(value.getTime()) ? PIVOT_EMPTY_KEY : value.toISOString();
            return String(value);
    }
}

/**
 * Member key of a member given in a filter (`include` or `exclude`): a text is taken as a key as it is (the keys of the date groups are texts),
 * any other value gives the key it has in the records.
 * @group Method
 */
export function pivotFilterMemberKey(value: unknown): string {
    return typeof value === 'string' ? value : plainMemberKey(value);
}

/**
 * Reads the member of a level in the records: its key, and the value and rank of a key.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export interface PivotKeyReader {
    /** Key of the member of a record. */
    read(record: any): string;
    /** Value of a member (the first value met, or the date member), for the labels. */
    value(key: string): unknown;
    /** Rank of a date member in the natural order. */
    rank(key: string): number;
}

/**
 * The reader of the members of a level.
 * @param level - The level.
 * @param dayParts - Reads the day of a date value.
 * @param firstDayOfWeek - First day of the week of the weeks, 0 for Sunday.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function createKeyReader(level: PivotLevel, dayParts: (value: unknown) => PivotDayParts | null, firstDayOfWeek: number): PivotKeyReader {
    const field = level.field;
    if (level.type !== 'date') {
        const values = new Map<string, unknown>();
        return {
            read(record: any): string {
                const raw = record == null ? undefined : record[field];
                const key = plainMemberKey(raw);
                if (!values.has(key)) values.set(key, raw === undefined || (typeof raw === 'number' && Number.isNaN(raw)) ? null : raw);
                return key;
            },
            value: (key) => values.get(key) ?? (key === PIVOT_EMPTY_KEY ? null : key),
            rank: () => 0
        };
    }
    const group = level.dateGroup ?? 'year';
    const cache = new Map<unknown, string>();
    const members = new Map<string, { rank: number; member: PivotDateMember }>();
    const read = (raw: unknown): string => {
        if (raw === null || raw === undefined) return PIVOT_EMPTY_KEY;
        const cacheKey = raw instanceof Date ? raw.getTime() : typeof raw === 'object' ? undefined : raw;
        if (cacheKey !== undefined) {
            const hit = cache.get(cacheKey);
            if (hit !== undefined) return hit;
        }
        const parts = dayParts(raw);
        let key = PIVOT_EMPTY_KEY;
        if (parts && Number.isFinite(parts.year) && Number.isFinite(parts.month) && Number.isFinite(parts.day)) {
            const result = pivotDateMember(parts, group, firstDayOfWeek);
            key = result.key;
            if (!members.has(key)) members.set(key, { rank: result.rank, member: result.member });
        }
        if (cacheKey !== undefined && cache.size < 200_000) cache.set(cacheKey, key);
        return key;
    };
    return {
        read: (record: any) => read(record == null ? undefined : record[field]),
        value: (key) => members.get(key)?.member ?? null,
        rank: (key) => members.get(key)?.rank ?? Number.POSITIVE_INFINITY
    };
}
