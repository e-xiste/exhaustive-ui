import { zip, zipSync, type ZipCompression, type ZipEntry } from './zip';

/**
 * Type of the cells of a column: it decides how a value is written and which number format displays it.
 * @group Types
 */
export type XlsxCellType = 'string' | 'number' | 'date' | 'datetime' | 'boolean' | 'currency' | 'percent';

/**
 * A value of a cell. `null`, `undefined` and the empty string leave the cell empty.
 * @group Types
 */
export type XlsxCellValue = string | number | boolean | Date | null | undefined;

/**
 * A cell with its own type, number format or bold font, for example the total of a column.
 * @group Interface
 */
export interface XlsxCell {
    /**
     * Value of the cell.
     */
    value: XlsxCellValue;
    /**
     * Type of the cell, the type of its column by default.
     */
    type?: XlsxCellType;
    /**
     * Number format of the cell, the format of its column by default.
     */
    numFmt?: string;
    /**
     * Whether the cell is bold.
     */
    bold?: boolean;
    /**
     * Formula of the cell, without the leading `=`, in the syntax of Excel files (English function names, `,` between arguments). `value` is then the
     * result cached in the file, shown until the application recalculates.
     */
    formula?: string;
    /**
     * Error code of the cached result of a formula, such as `#DIV/0!`.
     */
    error?: string;
}

/**
 * A row: an array of values in the order of the columns, or an object read with the `key` of each column.
 * @group Types
 */
export type XlsxRow = ReadonlyArray<XlsxCellValue | XlsxCell> | Record<string, any>;

/**
 * A column of a sheet.
 * @group Interface
 */
export interface XlsxColumn {
    /**
     * Text of the header cell.
     */
    header?: string;
    /**
     * Property of the row objects displayed in the column, a dot path such as `customer.name` is allowed. Not used with array rows.
     */
    key?: string;
    /**
     * Type of the cells, inferred from each value when undefined: numbers, booleans and dates keep their type, the rest is text.
     */
    type?: XlsxCellType;
    /**
     * Excel number format of the cells, such as `#,##0.00`, `0.0%` or `dd/mm/yyyy hh:mm`, replacing the default format of the type.
     */
    numFmt?: string;
    /**
     * Width of the column in characters, computed from the content when undefined.
     */
    width?: number;
    /**
     * Currency symbol of a `currency` column, `$` by default.
     */
    currency?: string;
}

/**
 * A sheet of a workbook.
 * @group Interface
 */
export interface XlsxSheet {
    /**
     * Name of the tab, cleaned of the characters Excel forbids, at most 31 characters and unique in the workbook. `Sheet1`, `Sheet2`... by default.
     */
    name?: string;
    /**
     * Columns of the sheet. Without columns, object rows use the keys of the first row as columns and array rows are written as they are, with no header.
     */
    columns?: XlsxColumn[];
    /**
     * Rows of the sheet, below the header row.
     */
    rows: XlsxRow[];
    /**
     * Whether the first row stays visible when scrolling. Defaults to true when the sheet has a header row.
     */
    frozenHeader?: boolean;
    /**
     * Whether the header row gets filter buttons. Defaults to true when the sheet has a header row.
     */
    autoFilter?: boolean;
    /**
     * Whether the header cells are bold. Defaults to true.
     */
    boldHeader?: boolean;
    /**
     * Whether the sheet is displayed from right to left.
     */
    rightToLeft?: boolean;
    /**
     * Number of rows that stay visible at the top when scrolling. Replaces `frozenHeader` when set.
     */
    frozenRows?: number;
    /**
     * Number of columns that stay visible at the start when scrolling.
     */
    frozenColumns?: number;
    /**
     * Ranges of merged cells, such as `A1:C1`, counted from the first row of the sheet (the header row included). The corners may come in any
     * order; a range of one cell, outside the sheet, or that overlaps a range given before it is left out.
     */
    merges?: string[];
}

/**
 * A workbook: one or more sheets.
 * @group Interface
 */
export interface XlsxWorkbook {
    /**
     * Sheets of the workbook, in the order of the tabs. The first one is active.
     */
    sheets: XlsxSheet[];
}

/**
 * Options of `createXlsx` and `downloadXlsx`.
 * @group Interface
 */
export interface XlsxOptions {
    /**
     * `deflate` compresses the file with the `CompressionStream` of the browser when it exists, `store` never compresses. Defaults to `deflate`.
     */
    compression?: ZipCompression;
    /**
     * Reads the dates of the cells (its values, such as a Luxon `DateTime`, ISO 8601 texts, `Date` objects and timestamps) and writes the date and time
     * of its display zone: pass `inject(DateAdapter)` from `@exhaustive-ui/core/date`. Without it, the dates are written with the clock of the device.
     */
    dateAdapter?: XlsxDateAdapter;
}

/**
 * The part of a `DateAdapter` (from `@exhaustive-ui/core/date`) that the workbook uses.
 * @group Interface
 */
export interface XlsxDateAdapter {
    deserialize(value: unknown): unknown;
    isValid(value: unknown): boolean;
    toParts(value: any): { year: number; month: number; day: number; hour: number; minute: number; second: number; millisecond: number };
}

/**
 * Media type of an Excel workbook.
 * @group Constants
 */
export const XLSX_MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const MAX_CELL_LENGTH = 32767;
const NS_MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const NS_REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const NS_PKG_REL = 'http://schemas.openxmlformats.org/package/2006/relationships';
const XML_HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
// Built-in number formats: General, short date (displayed in the locale of the reader), date and time, percent with two decimals
const BUILTIN_FORMATS: Record<string, number> = { General: 0, '0': 1, '0.00': 2, '#,##0': 3, '#,##0.00': 4, '0%': 9, '0.00%': 10, 'm/d/yyyy': 14, 'm/d/yyyy h:mm': 22, '@': 49 };
const DEFAULT_FORMATS: Partial<Record<XlsxCellType, string>> = { date: 'm/d/yyyy', datetime: 'm/d/yyyy h:mm', percent: '0.00%' };
const FORMULA_START = /^[=+\-@\t\r]/;

// Characters XML 1.0 forbids, and lone surrogates
const INVALID_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

/** Escapes a text for an XML attribute or element, removing the characters XML cannot hold. */
export function escapeXml(value: string): string {
    return value.replace(INVALID_XML, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Text of a cell: Excel reads `_xHHHH_` as an escaped character, so a literal one gets its underscore escaped. */
function escapeCellText(value: string): string {
    return escapeXml(value.length > MAX_CELL_LENGTH ? value.slice(0, MAX_CELL_LENGTH) : value).replace(/_(x[0-9A-Fa-f]{4}_)/g, '_x005F_$1');
}

/** Letters of a column from its zero-based index: 0 is A, 26 is AA. */
export function columnName(index: number): string {
    let name = '';
    for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;

    return name;
}

/** Excel serial date of a `Date`, from its local date and time, the ones the user sees. */
export function toExcelDate(date: Date): number {
    const utc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());

    return utc / 86400000 + 25569;
}

/** Excel serial date of a date read by a DateAdapter, from its date and time in the display zone; undefined when it is not a date. */
function toExcelDateIn(adapter: XlsxDateAdapter, value: unknown): number | undefined {
    let read = adapter.deserialize(value);
    if ((read === null || read === undefined) && typeof value === 'string') {
        // A text that is not ISO 8601 is read as Date.parse reads it
        const parsed = toDate(value);
        read = parsed && !Number.isNaN(parsed.getTime()) ? adapter.deserialize(parsed) : null;
    }
    if (read === null || read === undefined) return undefined;
    const { year, month, day, hour, minute, second, millisecond } = adapter.toParts(read);
    const utc = new Date(Date.UTC(2000, 0, 1, hour, minute, second, millisecond));
    utc.setUTCFullYear(year, month - 1, day);

    return utc.getTime() / 86400000 + 25569;
}

/** Makes the names of the sheets valid and unique: no `\ / ? * [ ] :`, no apostrophe at the ends, 1 to 31 characters. */
export function sanitizeSheetNames(names: ReadonlyArray<string | undefined>): string[] {
    const used = new Set<string>();

    return names.map((raw, index) => {
        let name = (raw ?? '')
            .replace(INVALID_XML, '')
            .replace(/[\\/?*[\]:]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .replace(/^'+|'+$/g, '')
            .slice(0, 31)
            .trim();
        if (!name) name = `Sheet${index + 1}`;
        if (name.toLowerCase() === 'history') name = 'History 1';

        let candidate = name;
        for (let n = 2; used.has(candidate.toLowerCase()); n++) {
            const suffix = ` (${n})`;
            candidate = name.slice(0, 31 - suffix.length) + suffix;
        }
        used.add(candidate.toLowerCase());

        return candidate;
    });
}

function resolveKey(row: Record<string, any>, key: string): any {
    if (key in row) return row[key];

    return key.split('.').reduce<any>((value, part) => (value == null ? undefined : value[part]), row);
}

function isCell(value: unknown): value is XlsxCell {
    return value !== null && typeof value === 'object' && !(value instanceof Date) && 'value' in value;
}

class StyleRegistry {
    private formats = new Map<string, number>();
    private xfs: string[] = ['0|0|0'];
    private xfIndex = new Map<string, number>([['0|0|0', 0]]);

    style(numFmt: string | undefined, bold: boolean, quotePrefix: boolean): number {
        const formatId = numFmt ? this.format(numFmt) : 0;
        const key = `${formatId}|${bold ? 1 : 0}|${quotePrefix ? 1 : 0}`;
        let index = this.xfIndex.get(key);
        if (index === undefined) {
            index = this.xfs.length;
            this.xfs.push(key);
            this.xfIndex.set(key, index);
        }

        return index;
    }

    private format(code: string): number {
        if (code in BUILTIN_FORMATS) return BUILTIN_FORMATS[code];
        let id = this.formats.get(code);
        if (id === undefined) {
            id = 164 + this.formats.size;
            this.formats.set(code, id);
        }

        return id;
    }

    toXml(): string {
        const numFmts = [...this.formats].map(([code, id]) => `<numFmt numFmtId="${id}" formatCode="${escapeXml(code)}"/>`).join('');
        const font = '<sz val="11"/><color theme="1"/><name val="Calibri"/><family val="2"/><scheme val="minor"/>';
        const xfs = this.xfs
            .map((key) => {
                const [formatId, bold, quotePrefix] = key.split('|').map(Number);
                let xf = `<xf numFmtId="${formatId}" fontId="${bold}" fillId="0" borderId="0" xfId="0"`;
                if (formatId) xf += ' applyNumberFormat="1"';
                if (bold) xf += ' applyFont="1"';
                if (quotePrefix) xf += ' quotePrefix="1"';

                return xf + '/>';
            })
            .join('');

        return (
            XML_HEADER +
            `<styleSheet xmlns="${NS_MAIN}">` +
            (this.formats.size ? `<numFmts count="${this.formats.size}">${numFmts}</numFmts>` : '') +
            `<fonts count="2"><font>${font}</font><font><b/>${font}</font></fonts>` +
            '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
            '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
            '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
            `<cellXfs count="${this.xfs.length}">${xfs}</cellXfs>` +
            '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
            '</styleSheet>'
        );
    }
}

class SharedStrings {
    private index = new Map<string, number>();
    private count = 0;

    add(text: string): number {
        this.count++;
        let id = this.index.get(text);
        if (id === undefined) {
            id = this.index.size;
            this.index.set(text, id);
        }

        return id;
    }

    toXml(): string {
        const items = [...this.index.keys()]
            .map((text) => {
                const preserve = /^\s|\s$|\n/.test(text) ? ' xml:space="preserve"' : '';

                return `<si><t${preserve}>${escapeCellText(text)}</t></si>`;
            })
            .join('');

        return XML_HEADER + `<sst xmlns="${NS_MAIN}" count="${this.count}" uniqueCount="${this.index.size}">${items}</sst>`;
    }
}

interface WrittenCell {
    xml: string;
    /** Number of characters displayed, to size the column. */
    length: number;
}

function currencyFormat(symbol: string | undefined): string {
    const text = (symbol ?? '$').replace(/"/g, '');

    return `"${text}"#,##0.00`;
}

/** A date from a `Date`, a timestamp or a string; `2024-02-29` is a local date, as `Date.parse` would read it as UTC. */
function toDate(value: XlsxCellValue): Date | undefined {
    if (value instanceof Date) return value;
    if (typeof value === 'number') return new Date(value);
    if (typeof value !== 'string') return undefined;
    const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());

    return day ? new Date(+day[1], +day[2] - 1, +day[3]) : new Date(value);
}

function displayLength(text: string): number {
    return Math.max(...text.split('\n').map((line) => line.length));
}

function writeString(ref: string, text: string, styles: StyleRegistry, strings: SharedStrings, numFmt: string | undefined, bold: boolean): WrittenCell {
    // A text that starts like a formula is marked as text (the ' prefix of Excel) so that editing the cell never runs it
    const style = styles.style(numFmt, bold, FORMULA_START.test(text));

    return { xml: `<c r="${ref}"${style ? ` s="${style}"` : ''} t="s"><v>${strings.add(text)}</v></c>`, length: displayLength(text) };
}

function writeCell(ref: string, raw: XlsxCellValue | XlsxCell, column: XlsxColumn | undefined, styles: StyleRegistry, strings: SharedStrings, bold = false, dateAdapter?: XlsxDateAdapter): WrittenCell | undefined {
    let value: XlsxCellValue = raw as XlsxCellValue;
    let type = column?.type;
    let numFmt = column?.numFmt;
    if (isCell(raw)) {
        value = raw.value;
        type = raw.type ?? type;
        numFmt = raw.numFmt ?? numFmt;
        bold = raw.bold ?? bold;
    }

    if (isCell(raw) && raw.formula) return writeFormula(ref, raw, numFmt, bold, styles);
    if (isCell(raw) && raw.error) {
        const id = styles.style(numFmt, bold, false);

        return { xml: `<c r="${ref}"${id ? ` s="${id}"` : ''} t="e"><v>${escapeXml(EXCEL_ERRORS.has(raw.error) ? raw.error : '#VALUE!')}</v></c>`, length: raw.error.length };
    }

    if (value == null || value === '' || (typeof value === 'number' && Number.isNaN(value))) return undefined;

    if (!type) type = typeof value === 'number' ? 'number' : typeof value === 'boolean' ? 'boolean' : value instanceof Date || dateAdapter?.isValid(value) ? 'date' : 'string';
    const styleOf = (format: string | undefined) => {
        const id = styles.style(format, bold, false);

        return id ? ` s="${id}"` : '';
    };

    switch (type) {
        case 'number':
        case 'currency':
        case 'percent': {
            const number = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value.trim()) : NaN;
            if (!Number.isFinite(number)) break;
            const format = numFmt ?? (type === 'currency' ? currencyFormat(column?.currency) : DEFAULT_FORMATS[type]);
            const decimals = type === 'number' && !numFmt ? String(number) : number.toFixed(2);

            return {
                xml: `<c r="${ref}"${styleOf(format)}><v>${number}</v></c>`,
                length: decimals.length + (type === 'percent' ? 1 : 0) + (Math.abs(number) >= 1000 ? Math.floor(Math.log10(Math.abs(number)) / 3) : 0) + (type === 'currency' ? 2 : 0)
            };
        }
        case 'date':
        case 'datetime': {
            let serial: number | undefined;
            if (dateAdapter) {
                serial = toExcelDateIn(dateAdapter, value);
            } else {
                const date = toDate(value);
                serial = date && !Number.isNaN(date.getTime()) ? toExcelDate(date) : undefined;
            }
            if (serial === undefined) break;

            return { xml: `<c r="${ref}"${styleOf(numFmt ?? DEFAULT_FORMATS[type])}><v>${serial}</v></c>`, length: type === 'date' ? 10 : 16 };
        }
        case 'boolean': {
            if (typeof value !== 'boolean') break;

            return { xml: `<c r="${ref}"${styleOf(numFmt)} t="b"><v>${value ? 1 : 0}</v></c>`, length: 5 };
        }
    }

    return writeString(ref, value instanceof Date ? value.toISOString() : String(value), styles, strings, numFmt, bold);
}

const EXCEL_ERRORS = new Set(['#NULL!', '#DIV/0!', '#VALUE!', '#REF!', '#NAME?', '#NUM!', '#N/A']);

/** Functions added to Excel after 2007, which files name with the `_xlfn.` prefix. */
const FUTURE_FUNCTIONS = new Set([
    'AGGREGATE',
    'CONCAT',
    'DAYS',
    'IFNA',
    'IFS',
    'MAXIFS',
    'MINIFS',
    'SWITCH',
    'TEXTJOIN',
    'XLOOKUP',
    'XMATCH',
    'UNIQUE',
    'SORT',
    'SORTBY',
    'FILTER',
    'SEQUENCE',
    'LET',
    'LAMBDA',
    'ISOWEEKNUM',
    'STDEV.S',
    'STDEV.P',
    'VAR.S',
    'VAR.P',
    'MODE.SNGL',
    'PERCENTILE.INC',
    'PERCENTILE.EXC',
    'QUARTILE.INC',
    'QUARTILE.EXC',
    'RANK.EQ',
    'RANK.AVG',
    'CEILING.MATH',
    'FLOOR.MATH',
    'NETWORKDAYS.INTL',
    'WORKDAY.INTL'
]);
/** Dynamic array functions, named `_xlfn._xlws.` in files. */
const WORKSHEET_FUNCTIONS = new Set(['SORT', 'FILTER']);

/**
 * Writes a formula as files store it: the functions added after 2007 get their `_xlfn.` prefix, outside the strings.
 * @param formula - A formula without the leading `=`.
 */
export function toFileFormula(formula: string): string {
    return formula
        .split(/("(?:[^"]|"")*")/)
        .map((part, index) =>
            index % 2
                ? part
                : part.replace(/(^|[^A-Za-z0-9_.])([A-Za-z][A-Za-z0-9.]*)(\s*\()/g, (match, before: string, name: string, open: string) => {
                      const upper = name.toUpperCase();
                      if (!FUTURE_FUNCTIONS.has(upper)) return match;
                      return `${before}_xlfn.${WORKSHEET_FUNCTIONS.has(upper) ? '_xlws.' : ''}${name}${open}`;
                  })
        )
        .join('');
}

/** A formula cell, with its cached result so that the file shows values before it is recalculated. */
function writeFormula(ref: string, cell: XlsxCell, numFmt: string | undefined, bold: boolean, styles: StyleRegistry): WrittenCell {
    const id = styles.style(numFmt, bold, false);
    const style = id ? ` s="${id}"` : '';
    const f = `<f>${escapeXml(toFileFormula(cell.formula!.replace(/^=/, '')))}</f>`;
    const value = cell.value;
    let xml: string;
    let length = 8;
    if (cell.error) {
        xml = `<c r="${ref}"${style} t="e">${f}<v>${escapeXml(EXCEL_ERRORS.has(cell.error) ? cell.error : '#VALUE!')}</v></c>`;
    } else if (typeof value === 'number' && Number.isFinite(value)) {
        xml = `<c r="${ref}"${style}>${f}<v>${value}</v></c>`;
        length = String(value).length;
    } else if (typeof value === 'boolean') {
        xml = `<c r="${ref}"${style} t="b">${f}<v>${value ? 1 : 0}</v></c>`;
    } else if (typeof value === 'string' && value !== '') {
        xml = `<c r="${ref}"${style} t="str">${f}<v>${escapeCellText(value)}</v></c>`;
        length = displayLength(value);
    } else {
        xml = `<c r="${ref}"${style}>${f}</c>`;
    }

    return { xml, length };
}

const MERGE_RANGE = /^\$?([A-Z]{1,3})\$?([1-9]\d{0,6}):\$?([A-Z]{1,3})\$?([1-9]\d{0,6})$/;
/** Last column (XFD) and last row of a sheet. */
const MAX_COLUMN = 16_384;
const MAX_ROW = 1_048_576;

function columnNumber(name: string): number {
    let n = 0;
    for (const char of name) n = n * 26 + (char.charCodeAt(0) - 64);
    return n;
}

/**
 * The `<mergeCells>` of a sheet. Each range is read with its corners in any order and written top left first; ranges of a single cell, outside the
 * sheet or that are not ranges are dropped, and so is a range that overlaps one given before it (Excel refuses such a file).
 */
function mergeCells(merges: string[] | undefined): string {
    const kept: { top: number; left: number; bottom: number; right: number }[] = [];
    for (const raw of merges ?? []) {
        const match = MERGE_RANGE.exec(String(raw).trim().toUpperCase());
        if (!match) continue;
        const c1 = columnNumber(match[1]);
        const r1 = +match[2];
        const c2 = columnNumber(match[3]);
        const r2 = +match[4];
        const range = { top: Math.min(r1, r2), left: Math.min(c1, c2), bottom: Math.max(r1, r2), right: Math.max(c1, c2) };
        if (range.right > MAX_COLUMN || range.bottom > MAX_ROW) continue;
        if (range.top === range.bottom && range.left === range.right) continue;
        if (kept.some((k) => range.left <= k.right && range.right >= k.left && range.top <= k.bottom && range.bottom >= k.top)) continue;
        kept.push(range);
    }
    const refs = kept.map((k) => `${columnName(k.left - 1)}${k.top}:${columnName(k.right - 1)}${k.bottom}`);
    return refs.length ? `<mergeCells count="${refs.length}">${refs.map((ref) => `<mergeCell ref="${ref}"/>`).join('')}</mergeCells>` : '';
}

interface WrittenSheet {
    xml: string;
    /** Range of the auto filter, such as `$A$1:$C$10`, for the defined name of the workbook. */
    filterRange?: string;
    /** Whether the sheet has formulas, so the workbook asks to be recalculated when opened. */
    formulas: boolean;
}

function writeSheet(sheet: XlsxSheet, index: number, styles: StyleRegistry, strings: SharedStrings, dateAdapter?: XlsxDateAdapter): WrittenSheet {
    const rows = sheet.rows ?? [];
    let columns = sheet.columns;
    if (!columns?.length) {
        const first = rows.find((row) => row != null);
        columns = first && !Array.isArray(first) ? Object.keys(first).map((key) => ({ header: key, key })) : [];
    }

    const hasHeader = columns.some((column) => column.header != null && column.header !== '');
    const columnCount = Math.max(columns.length, ...rows.map((row) => (Array.isArray(row) ? row.length : 0)), 1);
    const widths: number[] = new Array(columnCount).fill(0);
    const rowXml: string[] = [];
    let rowNumber = 0;

    const pushRow = (cells: (WrittenCell | undefined)[]) => {
        rowNumber++;
        let xml = '';
        cells.forEach((cell, columnIndex) => {
            if (!cell) return;
            xml += cell.xml;
            widths[columnIndex] = Math.max(widths[columnIndex], cell.length);
        });
        rowXml.push(xml ? `<row r="${rowNumber}">${xml}</row>` : `<row r="${rowNumber}"/>`);
    };

    if (hasHeader) {
        const bold = sheet.boldHeader !== false;
        pushRow(columns.map((column, columnIndex) => (column.header ? writeString(`${columnName(columnIndex)}1`, column.header, styles, strings, undefined, bold) : undefined)));
    }

    for (const row of rows) {
        const reference = (columnIndex: number) => `${columnName(columnIndex)}${rowNumber + 1}`;
        const cells: (WrittenCell | undefined)[] = [];
        if (Array.isArray(row)) {
            row.forEach((value, columnIndex) => (cells[columnIndex] = writeCell(reference(columnIndex), value, columns![columnIndex], styles, strings, false, dateAdapter)));
        } else if (row != null) {
            columns.forEach((column, columnIndex) => (cells[columnIndex] = column.key ? writeCell(reference(columnIndex), resolveKey(row, column.key), column, styles, strings, false, dateAdapter) : undefined));
        }
        pushRow(cells);
    }

    const lastColumn = columnName(columnCount - 1);
    const lastRow = Math.max(rowNumber, 1);
    const frozenRows = sheet.frozenRows !== undefined || sheet.frozenColumns !== undefined ? Math.max(0, Math.floor(sheet.frozenRows ?? 0)) : hasHeader && sheet.frozenHeader !== false ? 1 : 0;
    const frozenColumns = Math.max(0, Math.floor(sheet.frozenColumns ?? 0));
    const filter = hasHeader && sheet.autoFilter !== false;

    let view = `<sheetView workbookViewId="0"${index === 0 ? ' tabSelected="1"' : ''}${sheet.rightToLeft ? ' rightToLeft="1"' : ''}`;
    if (frozenRows || frozenColumns) {
        const pane = frozenRows && frozenColumns ? 'bottomRight' : frozenRows ? 'bottomLeft' : 'topRight';
        const topLeft = `${columnName(frozenColumns)}${frozenRows + 1}`;
        view += `><pane${frozenColumns ? ` xSplit="${frozenColumns}"` : ''}${frozenRows ? ` ySplit="${frozenRows}"` : ''} topLeftCell="${topLeft}" activePane="${pane}" state="frozen"/><selection pane="${pane}" activeCell="${topLeft}" sqref="${topLeft}"/></sheetView>`;
    } else {
        view += '/>';
    }

    const cols = Array.from({ length: columnCount }, (_, columnIndex) => {
        const custom = columns![columnIndex]?.width;
        // Room for the filter button of the header and some padding
        const width = custom ?? Math.min(Math.max(widths[columnIndex] + (filter ? 4 : 2), 8), 60);

        return `<col min="${columnIndex + 1}" max="${columnIndex + 1}" width="${width}" customWidth="1"/>`;
    }).join('');

    const ref = `A1:${lastColumn}${lastRow}`;
    const xml =
        XML_HEADER +
        `<worksheet xmlns="${NS_MAIN}" xmlns:r="${NS_REL}">` +
        `<dimension ref="${ref}"/>` +
        `<sheetViews>${view}</sheetViews>` +
        '<sheetFormatPr defaultRowHeight="15"/>' +
        `<cols>${cols}</cols>` +
        `<sheetData>${rowXml.join('')}</sheetData>` +
        (filter ? `<autoFilter ref="${ref}"/>` : '') +
        mergeCells(sheet.merges) +
        '<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>' +
        '</worksheet>';

    return { xml, filterRange: filter ? `$A$1:$${lastColumn}$${lastRow}` : undefined, formulas: rowXml.some((row) => row.includes('<f>')) };
}

/**
 * The files of the package of a workbook, before they are zipped.
 * @param options - The `dateAdapter` that writes the dates in its display zone.
 */
export function createXlsxEntries(workbook: XlsxWorkbook, options?: Pick<XlsxOptions, 'dateAdapter'>): ZipEntry[] {
    const sheets = workbook.sheets?.length ? workbook.sheets : [{ rows: [] }];
    const names = sanitizeSheetNames(sheets.map((sheet) => sheet.name));
    const styles = new StyleRegistry();
    const strings = new SharedStrings();
    const written = sheets.map((sheet, index) => writeSheet(sheet, index, styles, strings, options?.dateAdapter));

    const sheetCount = sheets.length;
    const definedNames = written
        .map((sheet, index) => (sheet.filterRange ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${index}" hidden="1">'${escapeXml(names[index].replace(/'/g, "''"))}'!${sheet.filterRange}</definedName>` : ''))
        .join('');

    const workbookXml =
        XML_HEADER +
        `<workbook xmlns="${NS_MAIN}" xmlns:r="${NS_REL}">` +
        '<bookViews><workbookView activeTab="0"/></bookViews>' +
        `<sheets>${names.map((name, index) => `<sheet name="${escapeXml(name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join('')}</sheets>` +
        (definedNames ? `<definedNames>${definedNames}</definedNames>` : '') +
        (written.some((sheet) => sheet.formulas) ? '<calcPr fullCalcOnLoad="1"/>' : '') +
        '</workbook>';

    const workbookRels =
        XML_HEADER +
        `<Relationships xmlns="${NS_PKG_REL}">` +
        names.map((_, index) => `<Relationship Id="rId${index + 1}" Type="${NS_REL}/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`).join('') +
        `<Relationship Id="rId${sheetCount + 1}" Type="${NS_REL}/styles" Target="styles.xml"/>` +
        `<Relationship Id="rId${sheetCount + 2}" Type="${NS_REL}/sharedStrings" Target="sharedStrings.xml"/>` +
        '</Relationships>';

    const contentTypes =
        XML_HEADER +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        names.map((_, index) => `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>' +
        '</Types>';

    const rootRels = XML_HEADER + `<Relationships xmlns="${NS_PKG_REL}"><Relationship Id="rId1" Type="${NS_REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`;

    return [
        { name: '[Content_Types].xml', data: contentTypes },
        { name: '_rels/.rels', data: rootRels },
        { name: 'xl/workbook.xml', data: workbookXml },
        { name: 'xl/_rels/workbook.xml.rels', data: workbookRels },
        ...written.map((sheet, index) => ({ name: `xl/worksheets/sheet${index + 1}.xml`, data: sheet.xml })),
        { name: 'xl/styles.xml', data: styles.toXml() },
        { name: 'xl/sharedStrings.xml', data: strings.toXml() }
    ];
}

function toBlob(bytes: Uint8Array): Blob {
    return new Blob([bytes as BlobPart], { type: XLSX_MIME_TYPE });
}

/**
 * Creates an Excel workbook (.xlsx), compressed when the platform has `CompressionStream`.
 * @param workbook - Sheets of the workbook.
 * @param options - Compression of the file, and the `dateAdapter` that writes the dates in its display zone.
 * @returns A promise of the file.
 * @group Method
 */
export async function createXlsx(workbook: XlsxWorkbook, options?: XlsxOptions): Promise<Blob> {
    return toBlob(await zip(createXlsxEntries(workbook, options), options?.compression));
}

/**
 * Creates an uncompressed Excel workbook (.xlsx) synchronously.
 * @param workbook - Sheets of the workbook.
 * @param options - The `dateAdapter` that writes the dates in its display zone.
 * @returns The file.
 * @group Method
 */
export function createXlsxSync(workbook: XlsxWorkbook, options?: Pick<XlsxOptions, 'dateAdapter'>): Blob {
    return toBlob(zipSync(createXlsxEntries(workbook, options)));
}

/**
 * Creates an Excel workbook and saves it with the download of the browser. Does nothing outside the browser.
 * @param workbook - Sheets of the workbook.
 * @param filename - Name of the file, `.xlsx` is added when missing. Defaults to `download`.
 * @param options - Compression of the file, and the `dateAdapter` that writes the dates in its display zone.
 * @group Method
 */
export async function downloadXlsx(workbook: XlsxWorkbook, filename = 'download', options?: XlsxOptions): Promise<void> {
    const doc = typeof document !== 'undefined' ? document : undefined;
    if (!doc?.body || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;

    const blob = await createXlsx(workbook, options);
    const url = URL.createObjectURL(blob);
    const link = doc.createElement('a');
    link.href = url;
    link.download = /\.xlsx$/i.test(filename) ? filename : `${filename}.xlsx`;
    link.style.display = 'none';
    doc.body.appendChild(link);
    link.click();
    link.remove();
    // Some browsers read the URL after the click event: revoke it later
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
