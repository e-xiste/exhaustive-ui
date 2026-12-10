import { unzip } from './zip';

/**
 * A cell read from a workbook.
 * @group Interface
 */
export interface XlsxReadCell {
    /** The value stored in the file: for a formula, the result cached by the application that saved it. Dates are serial numbers. */
    value: string | number | boolean | null;
    /** Formula of the cell, without the leading `=`, in the syntax of the file (English names, `,` between arguments). */
    formula?: string;
    /** Error code of an error value, such as `#DIV/0!`. */
    error?: string;
    /** Number format of the cell, such as `0.00%` or `m/d/yyyy`, when it is not General. */
    numFmt?: string;
    /** Whether the number format displays a date or a time. */
    isDate?: boolean;
    /** Whether the font of the cell is bold. */
    bold?: boolean;
}

/**
 * A sheet read from a workbook.
 * @group Interface
 */
export interface XlsxReadSheet {
    /** Name of the tab. */
    name: string;
    /** Rows of cells, from A1. Missing cells are null. */
    rows: (XlsxReadCell | null)[][];
    /** Number of frozen rows at the top. */
    frozenRows: number;
    /** Number of frozen columns at the start. */
    frozenColumns: number;
    /** Widths of the columns in characters, by zero-based index, when the file sets them. */
    columnWidths: Record<number, number>;
    /** Whether the sheet is displayed from right to left. */
    rightToLeft: boolean;
}

/**
 * A workbook read by `readXlsx`.
 * @group Interface
 */
export interface XlsxReadWorkbook {
    sheets: XlsxReadSheet[];
}

/**
 * Options of `readXlsx`.
 * @group Interface
 */
export interface XlsxReadOptions {
    /**
     * Moves the relative references of a formula, to expand the shared formulas of the file (one formula written once for a block of cells).
     * Without it, the cells of a shared formula other than the first one keep only their cached value.
     */
    shiftFormula?: (formula: string, rows: number, cols: number) => string;
    /**
     * Largest total size of the files of the workbook once inflated, 512 MB by default: a larger file is refused, as a protection against archives
     * made to fill the memory.
     */
    maxSize?: number;
}

// Built-in number formats of the specification (ECMA-376 18.8.30)
const BUILTIN_NUM_FMTS: Record<number, string> = {
    1: '0',
    2: '0.00',
    3: '#,##0',
    4: '#,##0.00',
    9: '0%',
    10: '0.00%',
    11: '0.00E+00',
    12: '# ?/?',
    13: '# ??/??',
    14: 'm/d/yyyy',
    15: 'd-mmm-yy',
    16: 'd-mmm',
    17: 'mmm-yy',
    18: 'h:mm AM/PM',
    19: 'h:mm:ss AM/PM',
    20: 'h:mm',
    21: 'h:mm:ss',
    22: 'm/d/yyyy h:mm',
    37: '#,##0 ;(#,##0)',
    38: '#,##0 ;[Red](#,##0)',
    39: '#,##0.00;(#,##0.00)',
    40: '#,##0.00;[Red](#,##0.00)',
    45: 'mm:ss',
    46: '[h]:mm:ss',
    47: 'mmss.0',
    48: '##0.0E+0',
    49: '@'
};

/**
 * Whether a number format displays dates or times: it has date or time letters outside quotes, escapes and colors.
 * @group Functions
 */
export function isDateFormat(code: string): boolean {
    const cleaned = code
        .replace(/"[^"]*"/g, '')
        .replace(/\\./g, '')
        .replace(/\[(?!h\]|m\]|s\])[^\]]*\]/gi, '');
    return /[dmyhs]/i.test(cleaned) && !/^[#0.,%\s]*$/.test(cleaned) && !/General/i.test(cleaned);
}

function children(parent: Element | Document, name: string): Element[] {
    return Array.from(parent.getElementsByTagNameNS('*', name));
}

function child(parent: Element, name: string): Element | undefined {
    for (const node of Array.from(parent.children)) if (node.localName === name) return node;
    return undefined;
}

function parseXml(text: string): Document {
    if (typeof DOMParser === 'undefined') throw new Error('DOMParser is not available');
    return new DOMParser().parseFromString(text, 'application/xml');
}

/** Zero-based row and column of a reference such as `B3`. */
function decodeRef(ref: string): { row: number; col: number } {
    const match = /^([A-Z]+)(\d+)$/.exec(ref.replace(/\$/g, '').toUpperCase());
    if (!match) return { row: -1, col: -1 };
    let col = 0;
    for (const char of match[1]) col = col * 26 + char.charCodeAt(0) - 64;
    return { row: Number(match[2]) - 1, col: col - 1 };
}

function resolvePath(base: string, target: string): string {
    if (target.startsWith('/')) return target.slice(1);
    const parts = base.split('/').slice(0, -1);
    for (const part of target.split('/')) {
        if (part === '..') parts.pop();
        else if (part !== '.') parts.push(part);
    }
    return parts.join('/');
}

/** Text of a shared string or an inline string: its `t` elements, rich text runs included, without the phonetic runs. */
function stringText(item: Element): string {
    let text = '';
    for (const node of Array.from(item.children)) {
        if (node.localName === 't') text += node.textContent ?? '';
        else if (node.localName === 'r') text += child(node, 't')?.textContent ?? '';
    }
    return text.replace(/_x([0-9A-Fa-f]{4})_/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

/**
 * Reads an Excel workbook (.xlsx): the values, formulas, number formats, bold fonts, frozen panes and column widths of its sheets.
 * Unzips with `DecompressionStream('deflate-raw')` and parses with `DOMParser`, so it runs in the browser only.
 * @param file - The file, as a Blob, an ArrayBuffer or bytes.
 * @param options - How to expand shared formulas.
 * @returns A promise of the workbook.
 * @throws When the file is not a workbook.
 * @group Method
 */
/**
 * A formula as the engines read it: without the `_xlfn.` and `_xlws.` prefixes that files put on the functions added after 2007.
 * @param formula - A formula of a file.
 */
export function fromFileFormula(formula: string): string {
    return formula
        .split(/("(?:[^"]|"")*")/)
        .map((part, index) => (index % 2 ? part : part.replace(/_xl(?:fn|ws)\./gi, '')))
        .join('');
}

export async function readXlsx(file: Blob | ArrayBuffer | Uint8Array, options: XlsxReadOptions = {}): Promise<XlsxReadWorkbook> {
    const bytes = file instanceof Uint8Array ? file : new Uint8Array(file instanceof ArrayBuffer ? file : await file.arrayBuffer());
    const files = await unzip(bytes, { maxSize: options.maxSize });
    const decoder = new TextDecoder();
    const read = (path: string) => {
        const data = files.get(path);
        return data ? parseXml(decoder.decode(data)) : undefined;
    };

    const workbook = read('xl/workbook.xml');
    if (!workbook) throw new Error('Not an Excel workbook');
    const rels = read('xl/_rels/workbook.xml.rels');
    const targets = new Map<string, string>();
    if (rels) for (const rel of children(rels, 'Relationship')) targets.set(rel.getAttribute('Id') ?? '', resolvePath('xl/workbook.xml', rel.getAttribute('Target') ?? ''));

    const strings: string[] = [];
    const shared = read('xl/sharedStrings.xml');
    if (shared) for (const item of children(shared, 'si')) strings.push(stringText(item));

    const formats: { numFmt?: string; bold: boolean }[] = [];
    const styles = read('xl/styles.xml');
    if (styles) {
        const custom = new Map<number, string>();
        for (const fmt of children(styles, 'numFmt')) custom.set(Number(fmt.getAttribute('numFmtId')), fmt.getAttribute('formatCode') ?? '');
        const fonts = children(styles, 'fonts')[0];
        const boldFonts = fonts ? Array.from(fonts.children).map((font) => !!child(font, 'b') && child(font, 'b')!.getAttribute('val') !== '0') : [];
        const cellXfs = children(styles, 'cellXfs')[0];
        if (cellXfs) {
            for (const xf of Array.from(cellXfs.children)) {
                const id = Number(xf.getAttribute('numFmtId') ?? 0);
                formats.push({ numFmt: id ? (custom.get(id) ?? BUILTIN_NUM_FMTS[id]) : undefined, bold: boldFonts[Number(xf.getAttribute('fontId') ?? 0)] ?? false });
            }
        }
    }

    const sheets: XlsxReadSheet[] = [];
    for (const sheetElement of children(workbook, 'sheet')) {
        const relId = sheetElement.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') ?? sheetElement.getAttribute('r:id') ?? '';
        const path = targets.get(relId) ?? `xl/worksheets/sheet${sheets.length + 1}.xml`;
        const doc = read(path);
        if (!doc) continue;
        const found: [number, [number, XlsxReadCell][]][] = [];
        let lastRow = -1;
        let lastCol = -1;
        const sharedFormulas = new Map<string, { formula: string; row: number; col: number }>();
        for (const rowElement of children(doc, 'row')) {
            const previous = found.length ? found[found.length - 1][0] + 1 : 0;
            let rowIndex = Number(rowElement.getAttribute('r') ?? previous + 1) - 1;
            if (!(rowIndex >= 0)) rowIndex = previous;
            const cells: [number, XlsxReadCell][] = [];
            let nextCol = 0;
            for (const c of Array.from(rowElement.children)) {
                if (c.localName !== 'c') continue;
                const ref = c.getAttribute('r');
                const col = ref ? decodeRef(ref).col : nextCol;
                nextCol = col + 1;
                const type = c.getAttribute('t') ?? 'n';
                const style = formats[Number(c.getAttribute('s') ?? 0)];
                const v = child(c, 'v')?.textContent ?? null;
                const f = child(c, 'f');
                const cell: XlsxReadCell = { value: null };
                switch (type) {
                    case 's':
                        cell.value = v !== null ? (strings[Number(v)] ?? '') : null;
                        break;
                    case 'inlineStr': {
                        const is = child(c, 'is');
                        cell.value = is ? stringText(is) : '';
                        break;
                    }
                    case 'str':
                        cell.value = v ?? '';
                        break;
                    case 'b':
                        cell.value = v === '1' || v === 'true';
                        break;
                    case 'e':
                        cell.error = v ?? '#VALUE!';
                        break;
                    case 'd':
                        cell.value = v;
                        cell.isDate = true;
                        break;
                    default:
                        cell.value = v === null || v === '' ? null : Number(v);
                }
                if (f) {
                    const text = f.textContent ?? '';
                    const si = f.getAttribute('si');
                    if (f.getAttribute('t') === 'shared' && si !== null) {
                        if (text) {
                            sharedFormulas.set(si, { formula: text, row: rowIndex, col });
                            cell.formula = text;
                        } else {
                            const master = sharedFormulas.get(si);
                            if (master && options.shiftFormula) cell.formula = options.shiftFormula(master.formula, rowIndex - master.row, col - master.col);
                        }
                    } else if (text) {
                        cell.formula = text;
                    }
                }
                if (style?.numFmt && style.numFmt !== 'General') {
                    cell.numFmt = style.numFmt;
                    if (typeof cell.value === 'number' && isDateFormat(style.numFmt)) cell.isDate = true;
                }
                if (style?.bold) cell.bold = true;
                if (cell.formula) cell.formula = fromFileFormula(cell.formula);
                const content = cell.value !== null || !!cell.formula || !!cell.error;
                if (!content && !cell.numFmt && !cell.bold) continue;
                if (content) {
                    lastRow = Math.max(lastRow, rowIndex);
                    lastCol = Math.max(lastCol, col);
                }
                cells.push([col, cell]);
            }
            if (cells.length) found.push([rowIndex, cells]);
        }
        // cells that only carry a style, such as a whole formatted column, are kept inside the data only
        const rows: (XlsxReadCell | null)[][] = [];
        for (const [rowIndex, cells] of found) {
            if (rowIndex > lastRow) continue;
            const line: (XlsxReadCell | null)[] = [];
            for (const [col, cell] of cells) {
                if (col > lastCol) continue;
                while (line.length < col) line.push(null);
                line[col] = cell;
            }
            while (rows.length < rowIndex) rows.push([]);
            rows[rowIndex] = line;
        }
        const pane = children(doc, 'pane')[0];
        const frozen = pane && (pane.getAttribute('state') === 'frozen' || pane.getAttribute('state') === 'frozenSplit');
        const columnWidths: Record<number, number> = {};
        for (const column of children(doc, 'col')) {
            const width = Number(column.getAttribute('width'));
            if (!width || column.getAttribute('customWidth') === '0') continue;
            const min = Number(column.getAttribute('min'));
            const max = Math.min(Number(column.getAttribute('max')), min + 1024);
            for (let index = min; index <= max; index++) columnWidths[index - 1] = width;
        }
        sheets.push({
            name: sheetElement.getAttribute('name') ?? `Sheet${sheets.length + 1}`,
            rows,
            frozenRows: frozen ? Math.round(Number(pane.getAttribute('ySplit') ?? 0)) : 0,
            frozenColumns: frozen ? Math.round(Number(pane.getAttribute('xSplit') ?? 0)) : 0,
            columnWidths,
            rightToLeft: children(doc, 'sheetView')[0]?.getAttribute('rightToLeft') === '1'
        });
    }
    return { sheets };
}
