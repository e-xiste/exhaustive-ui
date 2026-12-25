import { describe, expect, it } from 'vitest';
import { inferPivotSourceType, pivotSourceFromCells, pivotSourceFromRows } from './pivotsource';

describe('inferPivotSourceType', () => {
    it('reads numbers, dates, booleans and texts', () => {
        expect(inferPivotSourceType([1, 2.5, -3])).toBe('number');
        expect(inferPivotSourceType([new Date(2026, 0, 1), new Date(2026, 5, 1)])).toBe('date');
        expect(inferPivotSourceType(['2026-01-01', '2026-02-15T10:30', '2026-03-01T08:00:00Z'])).toBe('date');
        expect(inferPivotSourceType([true, false])).toBe('boolean');
        expect(inferPivotSourceType(['a', 'b'])).toBe('string');
    });

    it('skips the empty values', () => {
        expect(inferPivotSourceType([null, 1, undefined, '', NaN, 2])).toBe('number');
        expect(inferPivotSourceType([null, new Date(Number.NaN), new Date(2026, 0, 1)])).toBe('date');
    });

    it('makes a text of mixed values, texts of numbers and infinities', () => {
        expect(inferPivotSourceType([1, 'a'])).toBe('string');
        expect(inferPivotSourceType([1, true])).toBe('string');
        expect(inferPivotSourceType(['1', '2'])).toBe('string');
        expect(inferPivotSourceType([1, Infinity])).toBe('string');
        expect(inferPivotSourceType([1, -Infinity])).toBe('string');
        expect(inferPivotSourceType(['2026-01-01', 'soon'])).toBe('string');
        expect(inferPivotSourceType([new Date(2026, 0, 1), 3])).toBe('string');
    });

    it('makes a text of impossible ISO dates', () => {
        expect(inferPivotSourceType(['2026-13-45'])).toBe('string');
        expect(inferPivotSourceType(['2026-01-01', '2026-02-30'])).toBe('string');
        expect(inferPivotSourceType(['2026-01-01T24:00'])).toBe('string');
        expect(inferPivotSourceType(['2024-02-29', '2026-12-31T23:59:59'])).toBe('date');
    });

    it('makes a text of a field without values', () => {
        expect(inferPivotSourceType([])).toBe('string');
        expect(inferPivotSourceType([null, undefined, ''])).toBe('string');
    });
});

describe('pivotSourceFromRows', () => {
    const rows = [
        { id: 1, customer: { name: 'Ana', country: 'Spain' }, amount: 120, date: new Date(2026, 0, 5), paid: true, note: null },
        { id: 2, customer: { name: 'Ben', country: 'France' }, amount: 80.5, date: new Date(2026, 1, 9), paid: false, note: 'late' },
        { id: 3, customer: null, amount: null, date: null, paid: true, note: '' }
    ];

    it('takes the fields from the columns, in their order and with their headers', () => {
        const source = pivotSourceFromRows(rows, [
            { field: 'amount', header: 'Amount' },
            { field: 'id', header: 'Id' },
            { field: '', header: 'Actions' },
            { field: 'amount', header: 'Again' }
        ]);
        expect(source.fields).toEqual([
            { name: 'amount', header: 'Amount', type: 'number' },
            { name: 'id', header: 'Id', type: 'number' }
        ]);
        expect(source.data).toEqual(rows);
        expect(source.data[0]).toBe(rows[0]);
        expect(source.data).not.toBe(rows);
    });

    it('reads the keys of the first rows without columns, and skips the objects', () => {
        const source = pivotSourceFromRows(rows);
        expect(source.fields.map((f) => [f.name, f.type])).toEqual([
            ['id', 'number'],
            ['amount', 'number'],
            ['date', 'date'],
            ['paid', 'boolean'],
            ['note', 'string']
        ]);
        expect(source.fields[0].header).toBeUndefined();
    });

    it('copies the value of a dotted field as an own property, as the Table reads it', () => {
        const source = pivotSourceFromRows(rows, [
            { field: 'customer.name', header: 'Customer' },
            { field: 'customer.country', header: 'Country' },
            { field: 'amount', header: 'Amount' }
        ]);
        expect(source.fields.map((f) => f.type)).toEqual(['string', 'string', 'number']);
        expect(source.data[0]['customer.name' as keyof (typeof rows)[0]]).toBe('Ana');
        expect((source.data[1] as any)['customer.country']).toBe('France');
        expect((source.data[2] as any)['customer.name']).toBeNull();
        expect(source.data[0]).not.toBe(rows[0]);
        expect(source.data[0].amount).toBe(120);
        expect((rows[0] as any)['customer.name']).toBeUndefined();
    });

    it('keeps a number format for number fields only', () => {
        const source = pivotSourceFromRows(rows, [{ field: 'amount' }, { field: 'note' }], { formats: { amount: { style: 'currency', currency: 'EUR' }, note: { style: 'percent' } } });
        expect(source.fields[0].format).toEqual({ style: 'currency', currency: 'EUR' });
        expect(source.fields[1].format).toBeUndefined();
    });

    it('reads the own keys of the rows as they are, dots included', () => {
        const source = pivotSourceFromRows([{ 'customer.name': 'Acme', amount: 5 }]);
        expect(source.fields.map((f) => [f.name, f.type])).toEqual([
            ['customer.name', 'string'],
            ['amount', 'number']
        ]);
        expect((source.data[0] as any)['customer.name']).toBe('Acme');
    });

    it('reads the keys of the rows when no column has a field, and samples at least one row', () => {
        expect(pivotSourceFromRows(rows, [{ field: '', header: 'Actions' }]).fields.map((f) => f.name)).toEqual(['id', 'amount', 'date', 'paid', 'note']);
        expect(pivotSourceFromRows(rows, null, { sampleSize: 0 }).fields.length).toBe(5);
        expect(pivotSourceFromRows(rows, null, { sampleSize: -3 }).fields.length).toBe(5);
        expect(pivotSourceFromRows([{ a: 1 }, { b: 2 }], null, { sampleSize: 1 }).fields.map((f) => f.name)).toEqual(['a']);
    });

    it('returns no fields for no rows', () => {
        expect(pivotSourceFromRows([])).toEqual({ data: [], fields: [] });
    });

    it('converts 50,000 rows in less than 50 ms', () => {
        const data = Array.from({ length: 50_000 }, (_, i) => ({ region: ['North', 'South', 'East'][i % 3], product: `P${i % 40}`, amount: i * 1.5, units: i % 17, date: new Date(2026, i % 12, 1 + (i % 28)) }));
        pivotSourceFromRows(data.slice(0, 1000));
        const start = performance.now();
        const source = pivotSourceFromRows(data);
        const elapsed = performance.now() - start;
        expect(source.fields.map((f) => f.type)).toEqual(['string', 'string', 'number', 'number', 'date']);
        expect(elapsed).toBeLessThan(50 * (globalThis.process?.env?.['CI'] ? 4 : 1));
    });
});

describe('pivotSourceFromCells', () => {
    it('names the fields from the header row and makes records of the other rows', () => {
        const source = pivotSourceFromCells([
            ['Region', ' Unit price (€) ', 'Units'],
            ['North', 12.5, 3],
            ['South', 8, 4]
        ]);
        expect(source.fields).toEqual([
            { name: 'region', header: 'Region', type: 'string' },
            { name: 'unitPrice', header: 'Unit price (€)', type: 'number' },
            { name: 'units', header: 'Units', type: 'number' }
        ]);
        expect(source.data).toEqual([
            { region: 'North', unitPrice: 12.5, units: 3 },
            { region: 'South', unitPrice: 8, units: 4 }
        ]);
    });

    it('labels the columns without a header and makes the headers unique', () => {
        const source = pivotSourceFromCells(
            [
                ['Amount', '', 'Amount', null, 'Amount', 'Durée', 'المبلغ'],
                [1, 2, 3, 4, 5, 6, 7]
            ],
            { columnLabel: (index) => `Col ${index + 1}` }
        );
        expect(source.fields.map((f) => f.header)).toEqual(['Amount', 'Col 2', 'Amount (2)', 'Col 4', 'Amount (3)', 'Durée', 'المبلغ']);
        expect(source.fields.map((f) => f.name)).toEqual(['amount', 'colB', 'amount2', 'colD', 'amount3', 'duree', 'colG']);
        expect(new Set(source.fields.map((f) => f.name)).size).toBe(7);
    });

    it('labels every column "Column A"... without a header row', () => {
        const source = pivotSourceFromCells(
            [
                ['North', 3],
                ['South', 4]
            ],
            { headerRow: false }
        );
        expect(source.fields.map((f) => [f.name, f.header, f.type])).toEqual([
            ['colA', 'Column A', 'string'],
            ['colB', 'Column B', 'number']
        ]);
        expect(source.data.length).toBe(2);
    });

    it('takes the stem of the names of columns without a header from columnKey', () => {
        const source = pivotSourceFromCells(
            [
                ['', 'Amount', null],
                ['a', 1, 2]
            ],
            { columnKey: (index) => `col${'CDE'[index]}` }
        );
        expect(source.fields.map((f) => f.name)).toEqual(['colC', 'amount', 'colE']);
    });

    it('skips the empty rows, fills short rows and turns empty texts to null', () => {
        const source = pivotSourceFromCells([['Name', 'Value'], ['a', 1], [null, ''], [], ['b'], ['', 2]]);
        expect(source.data).toEqual([
            { name: 'a', value: 1 },
            { name: 'b', value: null },
            { name: null, value: 2 }
        ]);
        expect(source.fields[1].type).toBe('number');
    });

    it('keeps the number formats of number columns', () => {
        const source = pivotSourceFromCells(
            [
                ['Name', 'Price'],
                ['a', 1]
            ],
            { formats: [{ style: 'percent' }, { style: 'currency', currency: 'USD' }] }
        );
        expect(source.fields[0].format).toBeUndefined();
        expect(source.fields[1].format).toEqual({ style: 'currency', currency: 'USD' });
    });

    it('returns no records for a header alone or no cells', () => {
        expect(pivotSourceFromCells([['A', 'B']]).data).toEqual([]);
        expect(pivotSourceFromCells([])).toEqual({ data: [], fields: [] });
    });
});
