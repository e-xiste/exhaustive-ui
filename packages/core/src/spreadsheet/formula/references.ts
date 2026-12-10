import type { SpreadsheetCellAddress, SpreadsheetRange } from '@exhaustive-ui/core/types/spreadsheet';

/**
 * Cell and range references in the A1 notation, with zero-based coordinates.
 */

/**
 * Largest number of columns of a sheet, as in Excel (`XFD`).
 * @group Constants
 */
export const SPREADSHEET_MAX_COLUMNS = 16384;

/**
 * Largest number of rows of a sheet, as in Excel.
 * @group Constants
 */
export const SPREADSHEET_MAX_ROWS = 1048576;


/** Letters of a column from its zero-based index: 0 is A, 26 is AA. */
export function columnLetters(index: number): string {
    let name = '';
    for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
        name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
    }
    return name;
}

/** Zero-based index of a column from its letters, case insensitive: A is 0. Returns -1 for an invalid name. */
export function columnIndex(letters: string): number {
    let index = 0;
    for (let i = 0; i < letters.length; i++) {
        const code = letters.charCodeAt(i) & ~32;
        if (code < 65 || code > 90) return -1;
        index = index * 26 + (code - 64);
    }
    return letters.length ? index - 1 : -1;
}

/** The A1 reference of a cell, such as `B3` for row 2 and column 1. */
export function cellRef(row: number, col: number): string {
    return `${columnLetters(col)}${row + 1}`;
}

/** The A1 reference of a range, such as `A1:C4`, or of a single cell when it has one cell. */
export function rangeRef(range: SpreadsheetRange): string {
    const start = cellRef(range.top, range.left);
    return range.top === range.bottom && range.left === range.right ? start : `${start}:${cellRef(range.bottom, range.right)}`;
}

const CELL_PATTERN = /^\$?([A-Za-z]{1,3})\$?(\d{1,7})$/;

/** Reads a cell reference such as `B3` or `$B$3`; null when it is not one or is outside the sheet. */
export function parseCellRef(text: string): SpreadsheetCellAddress | null {
    const match = CELL_PATTERN.exec(text.trim());
    if (!match) return null;
    const col = columnIndex(match[1]);
    const row = Number(match[2]) - 1;
    if (col < 0 || col >= SPREADSHEET_MAX_COLUMNS || row < 0 || row >= SPREADSHEET_MAX_ROWS) return null;
    return { row, col };
}

/** Reads a range such as `A1:C4`, or a single cell; null when it is not one. The corners are put in order. */
export function parseRangeRef(text: string): SpreadsheetRange | null {
    const [first, second, extra] = text.split(':');
    if (extra !== undefined) return null;
    const a = parseCellRef(first);
    const b = second === undefined ? a : parseCellRef(second);
    if (!a || !b) return null;
    return normalizeRange({ top: a.row, left: a.col, bottom: b.row, right: b.col });
}

/** The range with its corners in order. */
export function normalizeRange(range: SpreadsheetRange): SpreadsheetRange {
    return {
        top: Math.min(range.top, range.bottom),
        left: Math.min(range.left, range.right),
        bottom: Math.max(range.top, range.bottom),
        right: Math.max(range.left, range.right)
    };
}

/** Whether the cell is inside the range. */
export function rangeContains(range: SpreadsheetRange, row: number, col: number): boolean {
    return row >= range.top && row <= range.bottom && col >= range.left && col <= range.right;
}

/** Number of cells of a range. */
export function rangeSize(range: SpreadsheetRange): number {
    return (range.bottom - range.top + 1) * (range.right - range.left + 1);
}
