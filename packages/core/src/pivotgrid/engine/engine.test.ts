import type { PivotField, PivotLayout } from '@exhaustive-ui/core/types/pivotgrid';
import { describe, expect, it } from 'vitest';
import { aggregatePivotValues, computePivot, pivotShownValue } from './compute';
import { defaultDayParts, inferFieldType, parsePivotPathKey, PIVOT_EMPTY_KEY, pivotDateMember, pivotPathKey, pivotWeek, resolvePivotLevel } from './members';
import { compareNumbers, pivotColumnLayout, pivotLeafRange, pivotNodeOf, pivotPath, pivotPathLabels, pivotVisibleRows, sortPivotAxis } from './view';

interface Sale {
    region: string;
    country: string;
    category: string;
    quarter: number;
    channel: string;
    revenue: number;
    units: number;
}

/** The sales of the mockup: 3 regions of 3 countries, 3 categories, 4 quarters, 2 channels. */
function sales(): Sale[] {
    const regions = [
        { id: 'EU', countries: ['FR', 'DE', 'ES'] },
        { id: 'AM', countries: ['US', 'CA', 'BR'] },
        { id: 'AP', countries: ['JP', 'AU', 'IN'] }
    ];
    const out: Sale[] = [];
    let seed = 7;
    const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
    for (const r of regions)
        r.countries.forEach((c, ci) =>
            ['HW', 'SW', 'SV'].forEach((k, ki) =>
                [1, 2, 3, 4].forEach((q) =>
                    ['ON', 'PA'].forEach((h, hi) => {
                        const base = [90, 60, 40][ki] * 1000 * (1 + ci * 0.15) * (1 + q * 0.06) * (hi ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + rnd() * 0.5)) / 100) * 100;
                        out.push({ region: r.id, country: c, category: k, quarter: q, channel: h, revenue, units: Math.round(revenue / [1200, 300, 800][ki]) });
                    })
                )
            )
        );
    return out;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region' },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'quarter', header: 'Quarter', type: 'number' },
    { name: 'channel', header: 'Channel' },
    { name: 'revenue', header: 'Revenue', type: 'number' },
    { name: 'units', header: 'Units', type: 'number' }
];

const sum = (records: Sale[], field: keyof Sale) => records.reduce((s, r) => s + (r[field] as number), 0);

describe('computePivot', () => {
    const data = sales();
    const layout: PivotLayout = { rows: ['region', 'country'], columns: ['quarter'], values: [{ field: 'revenue', aggregate: 'sum' }] };

    it('builds the trees of the rows and of the columns', () => {
        const result = computePivot(data, FIELDS, layout);
        expect(result.rows.levels.map((l) => l.key)).toEqual(['region', 'country']);
        expect(result.rows.size).toBe(1 + 3 + 9);
        expect(result.columns.size).toBe(1 + 4);
        expect(result.recordCount).toBe(data.length);
        const eu = pivotNodeOf(result.rows, ['EU']);
        const fr = pivotNodeOf(result.rows, ['EU', 'FR']);
        expect(result.rows.parent[fr]).toBe(eu);
        expect(result.rows.depth[fr]).toBe(2);
        expect(pivotPath(result.rows, fr)).toEqual(['EU', 'FR']);
        expect(result.rows.pathKey[fr]).toBe('EU/FR');
        expect(result.rows.nodeOf.get('EU/FR')).toBe(fr);
    });

    it('aggregates every row prefix by every column prefix, totals included', () => {
        const result = computePivot(data, FIELDS, layout);
        const fr = pivotNodeOf(result.rows, ['EU', 'FR']);
        const eu = pivotNodeOf(result.rows, ['EU']);
        const q2 = pivotNodeOf(result.columns, ['2']);
        expect(result.value(fr, q2, 0)).toBe(
            sum(
                data.filter((r) => r.country === 'FR' && r.quarter === 2),
                'revenue'
            )
        );
        expect(result.value(eu, q2, 0)).toBe(
            sum(
                data.filter((r) => r.region === 'EU' && r.quarter === 2),
                'revenue'
            )
        );
        expect(result.value(eu, 0, 0)).toBe(
            sum(
                data.filter((r) => r.region === 'EU'),
                'revenue'
            )
        );
        expect(result.value(0, q2, 0)).toBe(
            sum(
                data.filter((r) => r.quarter === 2),
                'revenue'
            )
        );
        expect(result.value(0, 0, 0)).toBe(sum(data, 'revenue'));
        expect(result.count(fr, q2)).toBe(6);
        expect(result.count(0, 0)).toBe(data.length);
    });

    it('matches a brute force aggregation on random data for every aggregation', () => {
        let seed = 42;
        const rnd = () => {
            seed = (seed * 48271) % 2147483647;
            return seed / 2147483647;
        };
        const records = Array.from({ length: 1500 }, () => ({
            a: ['x', 'y', 'z', null][Math.floor(rnd() * 4)],
            b: Math.floor(rnd() * 5),
            c: ['p', 'q'][Math.floor(rnd() * 2)],
            d: rnd() < 0.5 ? 'u' : 'v',
            n: rnd() < 0.1 ? null : rnd() < 0.05 ? Number.NaN : Math.round(rnd() * 2000 - 500) / 10,
            k: Math.floor(rnd() * 7)
        }));
        const aggregates = ['sum', 'avg', 'count', 'distinctCount', 'min', 'max'] as const;
        const result = computePivot(records, undefined, { rows: ['a', 'b'], columns: ['c', 'd'], values: [...aggregates.map((aggregate) => ({ field: 'n', aggregate })), { field: 'k', aggregate: 'distinctCount' }] });
        const key = (v: unknown) => (v === null ? PIVOT_EMPTY_KEY : String(v));
        for (let r = 0; r < result.rows.size; r++) {
            const rp = pivotPath(result.rows, r);
            for (let c = 0; c < result.columns.size; c++) {
                const cp = pivotPath(result.columns, c);
                const cell = records.filter((x) => (rp.length < 1 || key(x.a) === rp[0]) && (rp.length < 2 || key(x.b) === rp[1]) && (cp.length < 1 || x.c === cp[0]) && (cp.length < 2 || x.d === cp[1]));
                expect(result.count(r, c)).toBe(cell.length);
                aggregates.forEach((aggregate, v) => {
                    const expected = cell.length
                        ? aggregatePivotValues(
                              cell.map((x) => x.n),
                              cell,
                              aggregate
                          )
                        : null;
                    const actual = result.value(r, c, v);
                    if (expected === null) expect(actual).toBeNull();
                    else expect(actual).toBeCloseTo(expected, 9);
                });
                expect(result.value(r, c, 6)).toBe(cell.length ? new Set(cell.map((x) => x.k)).size : null);
                expect(result.records(r, c).length).toBe(cell.length);
            }
        }
    });

    it('sums without drifting', () => {
        const records = Array.from({ length: 10_000 }, (_, i) => ({ g: 'a', x: i === 0 ? 1e16 : 1 }));
        records.push({ g: 'a', x: -1e16 });
        const result = computePivot(records, undefined, { rows: ['g'], columns: [], values: [{ field: 'x' }, { field: 'x', aggregate: 'avg' }] });
        expect(result.value(0, 0, 0)).toBe(9_999);
        expect(result.value(0, 0, 1)).toBeCloseTo(9_999 / 10_001, 12);
    });

    it('skips empty and non numeric values, and counts the values that are not empty', () => {
        const records = [
            { g: 'a', x: 2 },
            { g: 'a', x: null },
            { g: 'a', x: undefined },
            { g: 'a', x: Number.NaN },
            { g: 'a', x: '7' },
            { g: 'b', x: null }
        ];
        const result = computePivot(records, undefined, {
            rows: ['g'],
            columns: [],
            values: [
                { field: 'x', aggregate: 'sum' },
                { field: 'x', aggregate: 'count' },
                { field: 'x', aggregate: 'avg' },
                { field: 'x', aggregate: 'distinctCount' }
            ]
        });
        const a = pivotNodeOf(result.rows, ['a']);
        const b = pivotNodeOf(result.rows, ['b']);
        expect(result.value(a, 0, 0)).toBe(2);
        expect(result.value(a, 0, 1)).toBe(2);
        expect(result.value(a, 0, 2)).toBe(2);
        expect(result.value(a, 0, 3)).toBe(2);
        expect(result.value(b, 0, 0)).toBeNull();
        expect(result.value(b, 0, 1)).toBe(0);
        expect(result.count(b, 0)).toBe(1);
    });

    it('calls a custom aggregation with the values and the records of the cell', () => {
        const median = (values: number[]) => {
            const s = [...values].sort((a, b) => a - b);
            return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
        };
        const records = [
            { g: 'a', x: 1 },
            { g: 'a', x: 9 },
            { g: 'a', x: 4 },
            { g: 'b', x: 2 },
            { g: 'b', x: null }
        ];
        let seen: unknown[] = [];
        const result = computePivot(records, undefined, {
            rows: ['g'],
            columns: [],
            values: [
                { field: 'x', aggregate: median },
                {
                    field: 'x',
                    aggregate: (values, cellRecords) => {
                        seen = cellRecords;
                        return values.length;
                    }
                }
            ]
        });
        expect(result.value(pivotNodeOf(result.rows, ['a']), 0, 0)).toBe(4);
        expect(result.value(0, 0, 0)).toBe(3);
        expect(result.value(pivotNodeOf(result.rows, ['b']), 0, 1)).toBe(1);
        // the record of b without a value is left out with its value
        expect(seen.length).toBe(1);
    });

    it('puts the empty values in a blank member', () => {
        const result = computePivot(
            [
                { g: null, x: 1 },
                { g: undefined, x: 2 },
                { g: 'a', x: 3 }
            ],
            undefined,
            { rows: ['g'], columns: [], values: [{ field: 'x' }] }
        );
        const blank = pivotNodeOf(result.rows, [PIVOT_EMPTY_KEY]);
        expect(result.value(blank, 0, 0)).toBe(3);
        expect(result.rows.label[blank]).toBe('(blank)');
    });

    it('handles no data, no rows, no columns and no values', () => {
        const empty = computePivot([], FIELDS, layout);
        expect(empty.rows.size).toBe(1);
        expect(empty.value(0, 0, 0)).toBeNull();
        expect(computePivot(null, null, { rows: [], columns: [], values: [] }).recordCount).toBe(0);
        const flat = computePivot(data, FIELDS, { rows: [], columns: [], values: [{ field: 'units' }] });
        expect(flat.value(0, 0, 0)).toBe(sum(data, 'units'));
        expect(flat.value(0, 0, 3)).toBeNull();
        expect(flat.value(5, 0, 0)).toBeNull();
    });

    it('uses a sparse store for very wide pivots', () => {
        const records = Array.from({ length: 4000 }, (_, i) => ({ r: `r${i % 997}`, c: `c${i % 991}`, x: 1 }));
        const result = computePivot(records, undefined, { rows: ['r'], columns: ['c'], values: [{ field: 'x' }] });
        expect(result.rows.size * result.columns.size).toBeGreaterThan(262_144);
        expect(result.value(0, 0, 0)).toBe(4000);
        const r0 = pivotNodeOf(result.rows, ['r0']);
        expect(result.value(r0, 0, 0)).toBe(records.filter((x) => x.r === 'r0').length);
        expect(result.value(r0, pivotNodeOf(result.columns, ['c5']), 0)).toBeNull();
        expect(result.value(r0, pivotNodeOf(result.columns, ['c0']), 0)).toBe(1);
    });

    it('computes 100,000 records by 3 row levels and 2 column levels quickly', () => {
        const big = Array.from({ length: 100_000 }, (_, i) => ({
            region: `R${i % 7}`,
            country: `C${i % 53}`,
            city: `T${i % 211}`,
            year: 2020 + (i % 5),
            product: `P${i % 12}`,
            amount: (i % 1000) / 10
        }));
        const start = performance.now();
        const result = computePivot(big, undefined, { rows: ['region', 'country', 'city'], columns: ['year', 'product'], values: [{ field: 'amount' }] });
        const elapsed = performance.now() - start;
        expect(result.recordCount).toBe(100_000);
        expect(result.value(0, 0, 0)).toBeCloseTo(
            big.reduce((s, r) => s + r.amount, 0),
            6
        );
        // the budget is 300 ms on a developer machine; CI machines get a generous bound
        expect(elapsed).toBeLessThan(1500);
    });
});

describe('filters', () => {
    const data = sales();
    const base = { rows: ['region'], columns: [], values: [{ field: 'revenue' }] } as PivotLayout;

    it('keeps or leaves out members, totals included', () => {
        const included = computePivot(data, FIELDS, { ...base, filters: { region: { include: ['EU', 'AP'] } } });
        expect(included.rows.size).toBe(3);
        expect(included.value(0, 0, 0)).toBe(
            sum(
                data.filter((r) => r.region !== 'AM'),
                'revenue'
            )
        );
        const excluded = computePivot(data, FIELDS, { ...base, filters: { country: { exclude: ['FR'] } } });
        expect(excluded.value(pivotNodeOf(excluded.rows, ['EU']), 0, 0)).toBe(
            sum(
                data.filter((r) => r.region === 'EU' && r.country !== 'FR'),
                'revenue'
            )
        );
        const numbers = computePivot(data, FIELDS, { ...base, filters: { quarter: { include: [1] } } });
        expect(numbers.recordCount).toBe(data.length / 4);
    });

    it('filters by label, without case', () => {
        const label = (_level: unknown, value: unknown) => ({ EU: 'Europe', AM: 'Americas', AP: 'Asia-Pacific' })[value as string] ?? String(value);
        const result = computePivot(data, FIELDS, { ...base, filters: { region: { label: { operator: 'contains', value: 'PA' } } } }, { label });
        expect(result.rows.size).toBe(2);
        expect(result.rows.label[1]).toBe('Asia-Pacific');
        const not = computePivot(data, FIELDS, { ...base, filters: { region: { label: { operator: 'notContains', value: 'A' } } } }, { label });
        expect(pivotPath(not.rows, not.rows.childList[0])).toEqual(['EU']);
        expect(not.rows.size).toBe(2);
    });

    it('filters by the totals of the members and keeps the first ones', () => {
        const totals = new Map<string, number>();
        for (const r of data) totals.set(r.country, (totals.get(r.country) ?? 0) + r.revenue);
        const sorted = [...totals].sort((a, b) => b[1] - a[1]);
        const threshold = sorted[4][1];
        const above = computePivot(data, FIELDS, { rows: ['country'], columns: [], values: [{ field: 'revenue' }], filters: { country: { value: { operator: 'greaterThanOrEqual', value: threshold } } } });
        expect(above.rows.size - 1).toBe(5);
        const top = computePivot(data, FIELDS, { rows: ['country'], columns: [], values: [{ field: 'revenue' }], filters: { country: { top: { count: 3 } } } });
        expect(
            Array.from(top.rows.childList)
                .map((n) => top.rows.key[n])
                .sort()
        ).toEqual(
            sorted
                .slice(0, 3)
                .map(([c]) => c)
                .sort()
        );
        const bottom = computePivot(data, FIELDS, { rows: ['country'], columns: [], values: [{ field: 'revenue' }], filters: { country: { top: { count: 1, direction: 'bottom' } } } });
        expect(bottom.rows.key[bottom.rows.childList[0]]).toBe(sorted[sorted.length - 1][0]);
        const between = computePivot(data, FIELDS, { rows: ['region'], columns: [], values: [{ field: 'revenue' }], filters: { region: { value: { operator: 'between', value: 0, value2: 1 } } } });
        expect(between.recordCount).toBe(0);
    });
});

describe('dates', () => {
    const orders = [
        { day: new Date(2025, 11, 30), amount: 1 },
        { day: new Date(2026, 0, 2), amount: 2 },
        { day: '2026-02-14', amount: 4 },
        { day: '2026-04-01T10:00:00', amount: 8 },
        { day: null, amount: 16 }
    ];

    it('groups the days by year, quarter, month, week and day', () => {
        const fields: PivotField[] = [{ name: 'day', type: 'date' }];
        const result = computePivot(orders, fields, {
            rows: [
                { field: 'day', dateGroup: 'year' },
                { field: 'day', dateGroup: 'quarter' }
            ],
            columns: [],
            values: [{ field: 'amount' }]
        });
        expect(result.rows.levels.map((l) => l.key)).toEqual(['day:year', 'day:quarter']);
        expect(result.value(pivotNodeOf(result.rows, ['2026']), 0, 0)).toBe(14);
        expect(result.value(pivotNodeOf(result.rows, ['2026', '2026-Q1']), 0, 0)).toBe(6);
        expect(result.value(pivotNodeOf(result.rows, ['2026', '2026-Q2']), 0, 0)).toBe(8);
        expect(result.value(pivotNodeOf(result.rows, [PIVOT_EMPTY_KEY]), 0, 0)).toBe(16);
        const months = computePivot(orders, fields, { rows: [{ field: 'day', dateGroup: 'month' }], columns: [], values: [{ field: 'amount' }] });
        expect(months.rows.value[pivotNodeOf(months.rows, ['2026-02'])]).toEqual({ group: 'month', year: 2026, month: 2 });
        const sorted = sortPivotAxis(months.rows);
        expect(Array.from(sorted.childList).map((n) => sorted.key[n])).toEqual(['2025-12', '2026-01', '2026-02', '2026-04', PIVOT_EMPTY_KEY]);
    });

    it('uses the grouping of the field and reads the days through the given function', () => {
        const fields: PivotField[] = [{ name: 'day', type: 'date', dateGroup: 'month' }];
        const level = resolvePivotLevel('day', fields, orders);
        expect(level.key).toBe('day:month');
        const utc = computePivot(
            [{ day: Date.UTC(2026, 0, 31, 23), amount: 1 }],
            fields,
            { rows: ['day'], columns: [], values: [{ field: 'amount' }] },
            {
                dayParts: (value) => {
                    const d = new Date(value as number);
                    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
                }
            }
        );
        expect(utc.rows.key[1]).toBe('2026-01');
    });

    it('numbers the weeks the ISO way from Monday and from the 1st of January otherwise', () => {
        expect(pivotWeek(2026, 1, 1, 1)).toEqual({ year: 2026, week: 1 });
        expect(pivotWeek(2027, 1, 1, 1)).toEqual({ year: 2026, week: 53 });
        expect(pivotWeek(2024, 12, 30, 1)).toEqual({ year: 2025, week: 1 });
        expect(pivotWeek(2026, 1, 1, 0)).toEqual({ year: 2026, week: 1 });
        expect(pivotWeek(2025, 12, 28, 0)).toEqual({ year: 2026, week: 1 });
        expect(pivotWeek(2026, 1, 4, 0)).toEqual({ year: 2026, week: 2 });
        expect(pivotWeek(2026, 1, 3, 6)).toEqual({ year: 2026, week: 2 });
        expect(pivotDateMember({ year: 2026, month: 3, day: 2 }, 'week', 1).key).toBe('2026-W10');
        expect(pivotDateMember({ year: 2026, month: 3, day: 2 }, 'day', 1).key).toBe('2026-03-02');
        expect(defaultDayParts('2026-03-02')).toEqual({ year: 2026, month: 3, day: 2 });
        expect(defaultDayParts('nope')).toBeNull();
        expect(defaultDayParts(null)).toBeNull();
    });

    it('filters date groups by their keys', () => {
        const fields: PivotField[] = [{ name: 'day', type: 'date' }];
        const result = computePivot(orders, fields, { rows: [], columns: [], values: [{ field: 'amount' }], filters: { 'day:quarter': { include: ['2026-Q1'] } } });
        expect(result.value(0, 0, 0)).toBe(6);
    });
});

describe('sorting', () => {
    const data = sales();
    const labels: Record<string, string> = { EU: 'Europe', AM: 'Americas', AP: 'Asia-Pacific' };
    const label = (level: { field: string }, value: unknown) => (level.field === 'region' ? labels[value as string] : String(value));

    it('orders the texts by their labels in the locale, numbers numerically, both ways', () => {
        const result = computePivot(data, FIELDS, { rows: ['region', 'quarter'], columns: [], values: [{ field: 'revenue' }] }, { label });
        const rows = sortPivotAxis(result.rows, { locale: 'en' });
        const top = Array.from(rows.childList.subarray(rows.childStart[0], rows.childStart[1])).map((n) => rows.label[n]);
        expect(top).toEqual(['Americas', 'Asia-Pacific', 'Europe']);
        const desc = sortPivotAxis(result.rows, { directions: { region: 'desc', quarter: 'desc' } });
        const eu = pivotNodeOf(desc, ['EU']);
        expect(desc.childList[desc.childStart[0]]).toBe(eu);
        expect(Array.from(desc.childList.subarray(desc.childStart[eu], desc.childStart[eu + 1])).map((n) => desc.key[n])).toEqual(['4', '3', '2', '1']);
        expect(desc.posinset[eu]).toBe(1);
        expect(desc.setsize[eu]).toBe(3);
    });

    it('orders texts with numbers in their numeric order', () => {
        const result = computePivot([{ g: 'Item 10' }, { g: 'Item 9' }, { g: 'item 1' }], undefined, { rows: ['g'], columns: [], values: [] });
        const rows = sortPivotAxis(result.rows, { locale: 'en' });
        expect(Array.from(rows.childList).map((n) => rows.key[n])).toEqual(['item 1', 'Item 9', 'Item 10']);
    });

    it('uses the comparer of the field and keeps blanks last', () => {
        const order = ['EU', 'AM', 'AP'];
        const fields: PivotField[] = [{ name: 'region', sort: (a, b) => order.indexOf(a) - order.indexOf(b) }];
        const result = computePivot([...data, { region: null, revenue: 5 } as any], fields, { rows: ['region'], columns: [], values: [{ field: 'revenue' }] });
        for (const direction of ['asc', 'desc'] as const) {
            const rows = sortPivotAxis(result.rows, { directions: { region: direction } });
            const keys = Array.from(rows.childList).map((n) => rows.key[n]);
            expect(keys).toEqual(direction === 'asc' ? ['EU', 'AM', 'AP', PIVOT_EMPTY_KEY] : ['AP', 'AM', 'EU', PIVOT_EMPTY_KEY]);
        }
    });

    it('orders every level by the values of a column', () => {
        const result = computePivot(data, FIELDS, { rows: ['region', 'country'], columns: ['quarter'], values: [{ field: 'revenue' }] });
        const q1 = pivotNodeOf(result.columns, ['1']);
        const rows = sortPivotAxis(result.rows, { byValue: { value: (n) => result.value(n, q1, 0), direction: 'desc' } });
        for (let n = 0; n < rows.size; n++) {
            const children = Array.from(rows.childList.subarray(rows.childStart[n], rows.childStart[n + 1]));
            const values = children.map((c) => result.value(c, q1, 0)!);
            expect(values).toEqual([...values].sort((a, b) => b - a));
        }
    });
});

describe('view', () => {
    const data = sales();

    it('lists the visible rows without the children of collapsed groups', () => {
        const result = computePivot(data, FIELDS, { rows: ['region', 'country'], columns: [], values: [{ field: 'revenue' }] });
        const rows = sortPivotAxis(result.rows);
        const all = pivotVisibleRows(rows, new Set(), true);
        expect(all.count).toBe(13);
        expect(all.rows[all.count - 1]).toBe(0);
        const ap = pivotNodeOf(rows, ['AP']);
        const some = pivotVisibleRows(rows, new Set([ap]), false);
        expect(some.count).toBe(9);
        expect(some.rowOf[pivotNodeOf(rows, ['AP', 'JP'])]).toBe(-1);
        expect(some.rowOf[0]).toBe(-1);
        const none = computePivot(data, FIELDS, { rows: [], columns: [], values: [{ field: 'revenue' }] });
        expect(pivotVisibleRows(none.rows, new Set(), false).count).toBe(1);
    });

    it('lays out one level of columns with a grand total', () => {
        const result = computePivot(data, FIELDS, { rows: ['region'], columns: ['quarter'], values: [{ field: 'revenue' }] });
        const layout = pivotColumnLayout(sortPivotAxis(result.columns), { valueCount: 1 });
        expect(layout.columns.map((c) => c.kind)).toEqual(['leaf', 'leaf', 'leaf', 'leaf', 'grand']);
        expect(layout.headerRows).toBe(1);
        expect(layout.header[0].map((c) => [c.kind, c.span, c.rowSpan, c.sortable])).toEqual([
            ['member', 1, 1, true],
            ['member', 1, 1, true],
            ['member', 1, 1, true],
            ['member', 1, 1, true],
            ['grand', 1, 1, true]
        ]);
    });

    it('lays out two levels with subtotal columns, spans and collapsed groups', () => {
        const result = computePivot(data, FIELDS, { rows: ['region'], columns: ['category', 'channel'], values: [{ field: 'revenue' }] });
        const columns = sortPivotAxis(result.columns);
        const layout = pivotColumnLayout(columns, { valueCount: 1 });
        expect(layout.columns.length).toBe(3 * 3 + 1);
        expect(layout.columns.map((c) => c.kind).slice(0, 3)).toEqual(['leaf', 'leaf', 'total']);
        expect(layout.headerRows).toBe(2);
        expect(layout.header[0].map((c) => [c.kind, c.column, c.span, c.rowSpan])).toEqual([
            ['group', 0, 2, 1],
            ['total', 2, 1, 2],
            ['group', 3, 2, 1],
            ['total', 5, 1, 2],
            ['group', 6, 2, 1],
            ['total', 8, 1, 2],
            ['grand', 9, 1, 2]
        ]);
        expect(layout.header[1].length).toBe(6);
        const hw = pivotNodeOf(columns, ['HW']);
        const collapsed = pivotColumnLayout(columns, { valueCount: 1, collapsed: new Set([hw]) });
        expect(collapsed.columns[0]).toEqual({ node: hw, kind: 'leaf', valueIndex: 0, collapsed: true });
        expect(collapsed.header[0][0]).toMatchObject({ kind: 'member', rowSpan: 2, collapsible: true, expanded: false });
        const noSubtotals = pivotColumnLayout(columns, { valueCount: 1, subtotals: false, grandTotal: false });
        expect(noSubtotals.columns.length).toBe(6);
    });

    it('adds a row of value names for several values', () => {
        const result = computePivot(data, FIELDS, { rows: ['region'], columns: ['quarter'], values: [{ field: 'revenue' }, { field: 'units' }] });
        const layout = pivotColumnLayout(sortPivotAxis(result.columns), { valueCount: 2 });
        expect(layout.columns.length).toBe(10);
        expect(layout.headerRows).toBe(2);
        expect(layout.header[0].map((c) => c.span)).toEqual([2, 2, 2, 2, 2]);
        expect(layout.header[0].every((c) => !c.sortable)).toBe(true);
        expect(layout.header[1].map((c) => c.valueIndex)).toEqual([0, 1, 0, 1, 0, 1, 0, 1, 0, 1]);
        const flat = computePivot(data, FIELDS, { rows: ['region'], columns: [], values: [{ field: 'revenue' }, { field: 'units' }] });
        const flatLayout = pivotColumnLayout(flat.columns, { valueCount: 2 });
        expect(flatLayout.headerRows).toBe(1);
        expect(flatLayout.header[0].map((c) => c.kind)).toEqual(['value', 'value']);
    });

    it('computes the shares of the totals and the range of the leaf cells', () => {
        const result = computePivot(data, FIELDS, { rows: ['region'], columns: ['quarter'], values: [{ field: 'revenue' }] });
        const eu = pivotNodeOf(result.rows, ['EU']);
        const q1 = pivotNodeOf(result.columns, ['1']);
        expect(pivotShownValue(result, eu, q1, 0, 'percentOfGrandTotal')).toBeCloseTo(result.value(eu, q1, 0)! / result.value(0, 0, 0)!, 12);
        expect(pivotShownValue(result, eu, q1, 0, 'percentOfColumnTotal')).toBeCloseTo(result.value(eu, q1, 0)! / result.value(0, q1, 0)!, 12);
        expect(pivotShownValue(result, eu, q1, 0, 'percentOfRowTotal')).toBeCloseTo(result.value(eu, q1, 0)! / result.value(eu, 0, 0)!, 12);
        expect(pivotShownValue(result, eu, q1, 0, 'value')).toBe(result.value(eu, q1, 0));
        const layout = pivotColumnLayout(result.columns, { valueCount: 1 });
        const range = pivotLeafRange(result, null, layout.columns, (r, c, v) => result.value(r, c, v));
        expect(pivotLeafRange(result, [1], layout.columns, (r, c, v) => result.value(r, c, v)).get(0)!.max).toBe(Math.max(...[1, 2, 3, 4].map((c) => result.value(1, c, 0)!)));
        const leafValues = [1, 2, 3].flatMap((r) => [1, 2, 3, 4].map((c) => result.value(r, c, 0)!));
        expect(range.get(0)).toEqual({ min: Math.min(...leafValues), max: Math.max(...leafValues) });
    });

    it('writes and reads path keys', () => {
        expect(pivotPathKey(['EU', 'a/b', '100%'])).toBe('EU/a%2Fb/100%25');
        expect(parsePivotPathKey('EU/a%2Fb/100%25')).toEqual(['EU', 'a/b', '100%']);
        expect(parsePivotPathKey('')).toEqual([]);
        const result = computePivot([{ g: 'a/b', x: 1 }], undefined, { rows: ['g'], columns: [], values: [{ field: 'x' }] });
        expect(result.rows.pathKey[1]).toBe('a%2Fb');
        expect(pivotPathLabels(result.rows, 1)).toEqual(['a/b']);
    });
});

describe('regressions', () => {
    const data = sales();

    it('gives a custom aggregation the records of its values, in the same order', () => {
        const records = [
            { g: 'a', v: null, w: 5 },
            { g: 'a', v: 10, w: 1 },
            { g: 'a', v: Number.NaN, w: 7 },
            { g: 'a', v: 2, w: 3 }
        ];
        const weighted = (values: number[], cellRecords: { w: number }[]) => values.reduce((s, x, i) => s + x * cellRecords[i].w, 0);
        const result = computePivot(records, undefined, { rows: ['g'], columns: [], values: [{ field: 'v', aggregate: weighted }] });
        expect(result.value(1, 0, 0)).toBe(16);
        expect(aggregatePivotValues([null, 10, 2], records.slice(0, 2).concat(records[3]), weighted as any)).toBe(16);
    });

    it('leaves the infinities out of every aggregation alike', () => {
        const records = [
            { g: 'a', v: Number.POSITIVE_INFINITY },
            { g: 'a', v: Number.NEGATIVE_INFINITY },
            { g: 'a', v: 4 },
            { g: 'a', v: 'x' }
        ];
        const aggregates = ['sum', 'count', 'avg', 'min', 'max', 'distinctCount'] as const;
        const result = computePivot(records, undefined, { rows: ['g'], columns: [], values: aggregates.map((aggregate) => ({ field: 'v', aggregate })) });
        expect(aggregates.map((_, i) => result.value(1, 0, i))).toEqual([4, 2, 4, 4, 4, 2]);
        expect(
            aggregates.map((aggregate) =>
                aggregatePivotValues(
                    records.map((r) => r.v),
                    records,
                    aggregate
                )
            )
        ).toEqual([4, 2, 4, 4, 4, 2]);
    });

    it('applies the filters in a fixed order, whatever the order of their keys', () => {
        const records = [
            { a: 'p', b: 'x', v: 5 },
            { a: 'p', b: 'y', v: 6 },
            { a: 'q', b: 'x', v: 8 },
            { a: 'r', b: 'y', v: 9 }
        ];
        const layout = { rows: ['a', 'b'], columns: [], values: [{ field: 'v' }] } as PivotLayout;
        const one = computePivot(records, undefined, { ...layout, filters: { a: { top: { count: 1 } }, b: { top: { count: 1 } } } });
        const two = computePivot(records, undefined, { ...layout, filters: { b: { top: { count: 1 } }, a: { top: { count: 1 } } } });
        // the levels of the rows in order: a keeps p (11), then b keeps y (6) among what is left; b first would keep y (15), then r (9)
        for (const result of [one, two]) {
            expect(result.recordCount).toBe(1);
            expect(result.records(0, 0)).toEqual([records[1]]);
        }
        // a filter of a field outside the rows and columns still applies
        const offAxis = computePivot(records, undefined, { rows: ['a'], columns: [], values: [{ field: 'v' }], filters: { b: { exclude: ['y'] } } });
        expect(offAxis.value(0, 0, 0)).toBe(13);
    });

    it('matches a label condition of a nested date level with the label the grid shows', () => {
        const orders = [
            { d: '2024-01-05', v: 1 },
            { d: '2024-02-05', v: 1 },
            { d: '2025-01-05', v: 1 }
        ];
        const label = (level: { dateGroup?: string }, value: any, key: string, parent: unknown) => (level.dateGroup === 'month' ? (parent ? `M${value.month}` : `M${value.month} ${value.year}`) : key);
        const layout = {
            rows: [
                { field: 'd', dateGroup: 'year' },
                { field: 'd', dateGroup: 'month' }
            ],
            columns: [],
            values: [{ field: 'v' }]
        } as PivotLayout;
        expect(computePivot(orders, undefined, { ...layout, filters: { 'd:month': { label: { operator: 'equals', value: 'M1' } } } }, { label: label as any }).recordCount).toBe(2);
        const flat = { ...layout, rows: [{ field: 'd', dateGroup: 'month' }] } as PivotLayout;
        expect(computePivot(orders, undefined, { ...flat, filters: { 'd:month': { label: { operator: 'equals', value: 'M1 2024' } } } }, { label: label as any }).recordCount).toBe(1);
    });

    it('orders a number level with members that are not numbers consistently, finite numbers first', () => {
        const fields: PivotField[] = [{ name: 'n', type: 'number' }];
        const result = computePivot([{ n: 10 }, { n: 'N/A' }, { n: 9 }, { n: 'x' }, { n: 100 }, { n: Number.POSITIVE_INFINITY }], fields, { rows: ['n'], columns: [], values: [] });
        const asc = sortPivotAxis(result.rows, { locale: 'en' });
        expect(Array.from(asc.childList).map((n) => asc.label[n])).toEqual(['9', '10', '100', 'Infinity', 'N/A', 'x']);
        const desc = sortPivotAxis(result.rows, { locale: 'en', directions: { n: 'desc' } });
        expect(Array.from(desc.childList).map((n) => desc.label[n])).toEqual(['x', 'N/A', 'Infinity', '100', '10', '9']);
        for (const [a, b] of [
            [1, 'x'],
            ['x', Number.NaN],
            [2, 1]
        ] as const)
            expect(Math.sign(compareNumbers(a, b))).toBe(-Math.sign(compareNumbers(b, a)) || 0);
        // the type of a field is read from more than its first value
        expect(inferFieldType([{ n: 1 }, { n: 'N/A' }], 'n')).toBe('string');
        expect(inferFieldType([{ n: null }, { n: 1 }, { n: 2 }], 'n')).toBe('number');
    });

    it('reads the heat map range from the cells that hold records, as a full scan does', () => {
        for (const records of [data, Array.from({ length: 4000 }, (_, i) => ({ region: `r${i % 997}`, country: 'c', quarter: i % 991, revenue: i % 13 }))]) {
            const result = computePivot(records as any[], undefined, { rows: ['region', 'country'], columns: ['quarter'], values: [{ field: 'revenue' }, { field: 'revenue', aggregate: 'count' }] });
            const columns = pivotColumnLayout(result.columns, { valueCount: 2 }).columns;
            const shown = (r: number, c: number, v: number) => pivotShownValue(result, r, c, v, v ? 'percentOfRowTotal' : 'value');
            const expected = new Map<number, { min: number; max: number }>();
            for (let r = 0; r < result.rows.size; r++) {
                if (result.rows.depth[r] !== 2) continue;
                for (const column of columns) {
                    if (column.kind !== 'leaf') continue;
                    const v = shown(r, column.node, column.valueIndex);
                    if (v === null) continue;
                    const range = expected.get(column.valueIndex) ?? { min: v, max: v };
                    expected.set(column.valueIndex, { min: Math.min(range.min, v), max: Math.max(range.max, v) });
                }
            }
            expect(pivotLeafRange(result, null, columns, shown)).toEqual(expected);
            let cells = 0;
            result.forEachCell((r, c) => {
                cells++;
                expect(result.count(r, c)).toBeGreaterThan(0);
            });
            expect(cells).toBeGreaterThan(result.rows.size);
        }
    });

    it('lists the records of a group in the order of the data and keeps a dense store within its memory budget', () => {
        const result = computePivot(data, FIELDS, { rows: ['region', 'country'], columns: ['quarter'], values: [{ field: 'revenue' }] });
        const eu = pivotNodeOf(result.rows, ['EU']);
        const records = result.records(eu, pivotNodeOf(result.columns, ['2']));
        expect(records).toEqual(data.filter((r) => r.region === 'EU' && r.quarter === 2));
        expect(result.records(0, 0)).toEqual(data);
        // 600 × 600 cells with 10 values would take 175 MB dense: they go in the sparse table, with the same values
        const wide = Array.from({ length: 3000 }, (_, i) => ({ r: `r${i % 599}`, c: `c${i % 601}`, x: i % 7 }));
        const values = Array.from({ length: 10 }, () => ({ field: 'x' }));
        const sparse = computePivot(wide, undefined, { rows: ['r'], columns: ['c'], values });
        expect(sparse.value(0, 0, 9)).toBe(wide.reduce((s, w) => s + w.x, 0));
        expect(sparse.value(pivotNodeOf(sparse.rows, ['r0']), pivotNodeOf(sparse.columns, ['c0']), 3)).toBe(0);
    });
});
