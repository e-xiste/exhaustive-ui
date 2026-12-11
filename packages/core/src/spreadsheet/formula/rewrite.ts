import type { SpreadsheetRange } from '@exhaustive-ui/core/types/spreadsheet';
import { SPREADSHEET_MAX_COLUMNS, SPREADSHEET_MAX_ROWS } from './references';
import { formatRef, isRefToken, parseRefToken, ParsedRef, RefPart, tokenizeFormula } from './tokenizer';

/** Maps a reference to its new value, or null when the reference becomes `#REF!`. */
export type RefMapper = (ref: ParsedRef) => ParsedRef | null;

/**
 * Rewrites every reference of a formula with a mapper, keeping the rest of the text (spaces, strings) as it is.
 * @param formula - The formula, with its leading `=`.
 */
export function rewriteFormula(formula: string, mapper: RefMapper): string {
    if (!formula.startsWith('=')) return formula;
    const body = formula.slice(1);
    let changed = false;
    const parts = tokenizeFormula(body).map((token) => {
        if (!isRefToken(token)) return token.text;
        const ref = parseRefToken(token);
        if (!ref) return token.text;
        const mapped = mapper(ref);
        const text = mapped ? formatRef(mapped) : '#REF!';
        if (text !== token.text) changed = true;
        return text;
    });
    return changed ? '=' + parts.join('') : formula;
}

function part(p: RefPart | undefined, index: number): RefPart | undefined {
    return p ? { index, absolute: p.absolute } : undefined;
}

/** Puts the corners of a range reference in order, keeping the `$` of each part. */
function ordered(ref: ParsedRef): ParsedRef {
    const result = { ...ref };
    if (result.startRow && result.endRow && result.startRow.index > result.endRow.index) {
        [result.startRow, result.endRow] = [result.endRow, result.startRow];
    }
    if (result.startCol && result.endCol && result.startCol.index > result.endCol.index) {
        [result.startCol, result.endCol] = [result.endCol, result.startCol];
    }
    return result;
}

/**
 * Shifts the relative parts of the references of a formula, as copying it to another cell does. A reference that leaves the sheet becomes `#REF!`.
 * `$` parts stay where they are.
 * @param formula - The formula, with its leading `=`.
 * @param rows - Rows to move down, negative to move up.
 * @param cols - Columns to move right, negative to move left.
 * @group Functions
 */
export function shiftFormula(formula: string, rows: number, cols: number): string {
    if (!rows && !cols) return formula;
    return rewriteFormula(formula, (ref) => {
        const shift = (p: RefPart | undefined, delta: number, max: number): RefPart | undefined | null => {
            if (!p || p.absolute) return p;
            const index = p.index + delta;
            return index < 0 || index >= max ? null : { index, absolute: false };
        };
        const startRow = shift(ref.startRow, rows, SPREADSHEET_MAX_ROWS);
        const endRow = shift(ref.endRow, rows, SPREADSHEET_MAX_ROWS);
        const startCol = shift(ref.startCol, cols, SPREADSHEET_MAX_COLUMNS);
        const endCol = shift(ref.endCol, cols, SPREADSHEET_MAX_COLUMNS);
        if (startRow === null || endRow === null || startCol === null || endCol === null) return null;
        return { type: ref.type, startRow, endRow, startCol, endCol };
    });
}

/** The mapper of an insertion of `count` rows (or columns) before `at`. */
export function insertMapper(axis: 'row' | 'col', at: number, count: number): RefMapper {
    const max = axis === 'row' ? SPREADSHEET_MAX_ROWS : SPREADSHEET_MAX_COLUMNS;
    return (input) => {
        const ref = ordered(input);
        const startKey = axis === 'row' ? 'startRow' : 'startCol';
        const endKey = axis === 'row' ? 'endRow' : 'endCol';
        const start = ref[startKey];
        if (!start) return ref;
        const end = ref[endKey];
        const move = (p: RefPart) => (p.index >= at ? p.index + count : p.index);
        const newStart = move(start);
        const newEnd = end ? move(end) : undefined;
        if (newStart >= max || (newEnd !== undefined && newEnd >= max)) return null;
        return { ...ref, [startKey]: part(start, newStart), [endKey]: end ? part(end, newEnd!) : undefined };
    };
}

/** The mapper of a deletion of `count` rows (or columns) from `at`. References to deleted cells become `#REF!`; ranges shrink. */
export function deleteMapper(axis: 'row' | 'col', at: number, count: number): RefMapper {
    const last = at + count - 1;
    return (input) => {
        const ref = ordered(input);
        const startKey = axis === 'row' ? 'startRow' : 'startCol';
        const endKey = axis === 'row' ? 'endRow' : 'endCol';
        const start = ref[startKey];
        if (!start) return ref;
        const end = ref[endKey];
        if (!end) {
            if (start.index >= at && start.index <= last) return null;
            return { ...ref, [startKey]: part(start, start.index > last ? start.index - count : start.index) };
        }
        if (start.index >= at && end.index <= last) return null;
        const newStart = start.index < at ? start.index : start.index > last ? start.index - count : at;
        const newEnd = end.index < at ? end.index : end.index > last ? end.index - count : at - 1;
        return { ...ref, [startKey]: part(start, newStart), [endKey]: part(end, newEnd) };
    };
}

/** The range of rows and columns a reference covers. */
export function refRange(ref: ParsedRef): SpreadsheetRange {
    const r = ordered(ref);
    return {
        top: r.startRow?.index ?? 0,
        bottom: (r.endRow ?? r.startRow)?.index ?? SPREADSHEET_MAX_ROWS - 1,
        left: r.startCol?.index ?? 0,
        right: (r.endCol ?? r.startCol)?.index ?? SPREADSHEET_MAX_COLUMNS - 1
    };
}

function inside(range: SpreadsheetRange, outer: SpreadsheetRange): boolean {
    return range.top >= outer.top && range.bottom <= outer.bottom && range.left >= outer.left && range.right <= outer.right;
}

/**
 * The mapper of a move of the cells of `source` by `rows` and `cols`, as cutting and pasting does: references inside the moved block follow it,
 * references to the cells it overwrites become `#REF!`, and the others stay.
 */
export function moveMapper(source: SpreadsheetRange, rows: number, cols: number): RefMapper {
    const target: SpreadsheetRange = { top: source.top + rows, bottom: source.bottom + rows, left: source.left + cols, right: source.right + cols };
    return (input) => {
        const ref = ordered(input);
        if (ref.type === 'columns' || ref.type === 'rows') return ref;
        const range = refRange(ref);
        if (inside(range, source)) {
            const shift = (p: RefPart | undefined, delta: number) => (p ? { index: p.index + delta, absolute: p.absolute } : undefined);
            return { ...ref, startRow: shift(ref.startRow, rows), endRow: shift(ref.endRow, rows), startCol: shift(ref.startCol, cols), endCol: shift(ref.endCol, cols) };
        }
        if (inside(range, target)) return null;
        return ref;
    };
}
