import { ObjectUtils } from './objectutils';

/**
 * A field of a pivot source: the same shape as the `PivotField` of `@exhaustive-ui/core/pivotgrid`, so the `fields` of a source can be given to a
 * PivotGrid as they are.
 * @group Interface
 */
export interface PivotSourceField {
    /** Property of the records. */
    name: string;
    /** Text of the field: the header of the column. */
    header?: string;
    /** Type read from the values, see {@link inferPivotSourceType}. */
    type?: 'string' | 'number' | 'date' | 'boolean';
    /** Number format of a number field, when the source gives one. */
    format?: Intl.NumberFormatOptions;
}

/**
 * Records and fields to give to a PivotGrid.
 * @group Interface
 */
export interface PivotSource<T = Record<string, unknown>> {
    /** The records. */
    data: T[];
    /** The fields of the records, in the order of the columns. */
    fields: PivotSourceField[];
}

/**
 * A column of a table: its field, a property or a dotted path such as `customer.name`, and its header.
 * @group Interface
 */
export interface PivotSourceColumn {
    field: string;
    header?: string;
}

/**
 * Options of {@link pivotSourceFromRows}.
 * @group Interface
 */
export interface PivotSourceFromRowsOptions {
    /** Number formats of the number fields, by field. */
    formats?: Record<string, Intl.NumberFormatOptions | undefined>;
    /** Number of rows whose keys give the fields when there are no columns, 100 by default. */
    sampleSize?: number;
}

/**
 * Options of {@link pivotSourceFromCells}.
 * @group Interface
 */
export interface PivotSourceFromCellsOptions {
    /** Whether the first row holds the names of the fields, `true` by default. */
    headerRow?: boolean;
    /** Name of the field of a column without a header, from its index in the cells: "Column A", "Column B"... by default. */
    columnLabel?: (index: number) => string;
    /** Number formats of the number fields, by index of the column. */
    formats?: readonly (Intl.NumberFormatOptions | undefined)[];
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

function isEmpty(value: unknown): boolean {
    return value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value)) || (value instanceof Date && Number.isNaN(value.getTime()));
}

/** Reads the type of a column one value at a time. */
class TypeReader {
    private number = true;
    private date = true;
    private boolean = true;
    private seen = false;

    add(value: unknown): void {
        if (isEmpty(value)) return;
        this.seen = true;
        if (this.number && !(typeof value === 'number' && Number.isFinite(value))) this.number = false;
        if (this.date && !(value instanceof Date || (typeof value === 'string' && ISO_DATE.test(value)))) this.date = false;
        if (this.boolean && typeof value !== 'boolean') this.boolean = false;
    }

    /** Whether the column can not be anything but a text any more. */
    get settled(): boolean {
        return this.seen && !this.number && !this.date && !this.boolean;
    }

    get type(): 'string' | 'number' | 'date' | 'boolean' {
        if (!this.seen) return 'string';
        return this.number ? 'number' : this.date ? 'date' : this.boolean ? 'boolean' : 'string';
    }
}

/**
 * Type of a field from its values: `number` when every value that is not empty is a finite number, `date` when every one is a `Date` or an ISO
 * date (`2026-03-01`, with or without a time), `boolean` when every one is a boolean, `string` otherwise and for a field without values. Empty values
 * are `null`, `undefined`, `''`, `NaN` and invalid dates. Texts of numbers stay texts, and `Infinity` makes a field a text.
 * @param values - The values of the field.
 * @group Method
 */
export function inferPivotSourceType(values: Iterable<unknown>): 'string' | 'number' | 'date' | 'boolean' {
    const reader = new TypeReader();
    for (const value of values) {
        reader.add(value);
        if (reader.settled) break;
    }
    return reader.type;
}

function columnLetters(index: number): string {
    let name = '';
    for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
    return name;
}

/** A key made of the letters and digits of a text, in camel case: `Unit price (€)` gives `unitPrice`. */
function safeKey(text: string): string {
    const words = text
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .split(/[^A-Za-z0-9]+/)
        .filter(Boolean);
    const key = words.map((word, i) => (i === 0 ? word.charAt(0).toLowerCase() + word.slice(1) : word.charAt(0).toUpperCase() + word.slice(1))).join('');
    return /^[A-Za-z]/.test(key) ? key : '';
}

function isPlainValue(value: unknown): boolean {
    return value === null || typeof value !== 'object' || value instanceof Date;
}

/**
 * Records and fields for a PivotGrid from the rows of a table.
 *
 * The fields are the `columns` that have a field, in their order and with their headers, or else the keys of the first rows whose values are not
 * objects. A field with a dotted path such as `customer.name` is read like the Table reads it; as the PivotGrid reads plain properties, each row is
 * then copied (`{ ...row }`) with the value of the path as an own property named `customer.name`. Without dotted fields the rows are returned as they
 * are. The type of each field is read from all its values, see {@link inferPivotSourceType}.
 * @param rows - The rows.
 * @param columns - The columns of the table, without the ones that have no field.
 * @param options - Number formats by field.
 * @group Method
 */
export function pivotSourceFromRows<T = any>(rows: readonly T[], columns?: readonly PivotSourceColumn[] | null, options: PivotSourceFromRowsOptions = {}): PivotSource<T> {
    const names: string[] = [];
    const headers = new Map<string, string | undefined>();
    if (columns?.length) {
        for (const column of columns) {
            const field = column?.field;
            if (typeof field !== 'string' || !field || headers.has(field)) continue;
            names.push(field);
            headers.set(field, column.header);
        }
    } else {
        const sample = Math.min(rows.length, options.sampleSize ?? 100);
        const objects = new Set<string>();
        for (let i = 0; i < sample; i++) {
            const row = rows[i] as any;
            if (row === null || typeof row !== 'object') continue;
            for (const key of Object.keys(row)) {
                if (!isPlainValue(row[key])) objects.add(key);
                else if (!headers.has(key)) {
                    headers.set(key, undefined);
                    names.push(key);
                }
            }
        }
        for (let i = names.length - 1; i >= 0; i--) if (objects.has(names[i])) names.splice(i, 1);
    }
    const dotted = names.filter((name) => name.indexOf('.') >= 0);
    let data = rows as T[];
    if (dotted.length) {
        data = new Array(rows.length);
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i] as any;
            const copy = row !== null && typeof row === 'object' ? { ...row } : {};
            for (const name of dotted) copy[name] = ObjectUtils.resolveFieldData(row, name);
            data[i] = copy;
        }
    }
    const fields = names.map((name) => {
        const reader = new TypeReader();
        for (let i = 0; i < data.length && !reader.settled; i++) {
            const row = data[i] as any;
            reader.add(row === null || row === undefined ? undefined : row[name]);
        }
        const field: PivotSourceField = { name, type: reader.type };
        const header = headers.get(name);
        if (header !== undefined) field.header = header;
        const format = options.formats?.[name];
        if (format && field.type === 'number') field.format = format;
        return field;
    });
    return { data: data === rows ? [...data] : data, fields };
}

/**
 * Records and fields for a PivotGrid from a block of cells, such as a range of a sheet.
 *
 * With `headerRow` (the default) the first row gives the fields: the text of a header cell, trimmed, is the header of its field, `columnLabel` names
 * the columns without a header, and a header met again gets a number (`Amount (2)`). The `name` of each field is a key made of the letters and
 * digits of its header (`Unit price` gives `unitPrice`), or `colA`, `colB`... when the header has none, made unique the same way: it stays the same
 * as long as the headers do, so a saved layout can be applied again. Rows whose cells are all empty are skipped, and empty texts become `null`.
 * @param cells - The rows of cells, the header first.
 * @param options - Header row, names of the columns and number formats.
 * @group Method
 */
export function pivotSourceFromCells(cells: readonly (readonly unknown[])[], options: PivotSourceFromCellsOptions = {}): PivotSource<Record<string, unknown>> {
    const headerRow = options.headerRow ?? true;
    let width = 0;
    for (const row of cells) width = Math.max(width, row?.length ?? 0);
    const label = options.columnLabel ?? ((index: number) => `Column ${columnLetters(index)}`);
    const header = headerRow ? (cells[0] ?? []) : [];
    const headers: string[] = [];
    const names: string[] = [];
    const usedHeaders = new Set<string>();
    const usedNames = new Set<string>();
    for (let c = 0; c < width; c++) {
        const raw = header[c];
        const text = raw === null || raw === undefined ? '' : String(raw instanceof Date ? raw.toISOString().slice(0, 10) : raw).trim();
        const base = text || label(c);
        let title = base;
        for (let n = 2; usedHeaders.has(title); n++) title = `${base} (${n})`;
        usedHeaders.add(title);
        headers.push(title);
        const stem = safeKey(text) || `col${columnLetters(c)}`;
        let name = stem;
        for (let n = 2; usedNames.has(name); n++) name = `${stem}${n}`;
        usedNames.add(name);
        names.push(name);
    }
    const readers = names.map(() => new TypeReader());
    const data: Record<string, unknown>[] = [];
    for (let r = headerRow ? 1 : 0; r < cells.length; r++) {
        const row = cells[r] ?? [];
        let filled = false;
        const record: Record<string, unknown> = {};
        for (let c = 0; c < width; c++) {
            let value = row[c];
            if (value === undefined || value === '') value = null;
            if (!isEmpty(value)) filled = true;
            record[names[c]] = value;
        }
        if (!filled) continue;
        for (let c = 0; c < width; c++) readers[c].add(record[names[c]]);
        data.push(record);
    }
    const fields = names.map((name, c) => {
        const field: PivotSourceField = { name, header: headers[c], type: readers[c].type };
        const format = options.formats?.[c];
        if (format && field.type === 'number') field.format = format;
        return field;
    });
    return { data, fields };
}
