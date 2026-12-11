/**
 * Values of the formula engine: errors, coercions and comparisons, with the rules of Excel.
 */
import type { SpreadsheetErrorCode, SpreadsheetErrorValue } from '@exhaustive-ui/core/types/spreadsheet';

/**
 * The text of a raw text value. A raw text that starts with an apostrophe followed by `=` or another apostrophe is a quoted text, as typed in
 * Excel: `'=1+1` is the text `=1+1`, not a formula, and `''x` is the text `'x`. Any other text is its own value.
 * @param raw - A raw text of the data.
 * @group Functions
 */
export function unquoteText(raw: string): string {
    return raw.charCodeAt(0) === 39 && (raw.charCodeAt(1) === 61 || raw.charCodeAt(1) === 39) ? raw.slice(1) : raw;
}

/**
 * The raw value that holds a text: a text that starts with `=` or an apostrophe is quoted with an apostrophe, so that it is not read as a formula.
 * @param text - The text.
 * @group Functions
 */
export function quoteText(text: string): string {
    return text.charCodeAt(0) === 61 || text.charCodeAt(0) === 39 ? `'${text}` : text;
}

/**
 * An error value of a cell, such as `#DIV/0!`. Errors propagate through operations and functions, and `IFERROR` catches them.
 * Use the shared instances, such as `SpreadsheetError.VALUE`, in custom functions.
 * @group Components
 */
export class SpreadsheetError implements SpreadsheetErrorValue {
    static readonly DIV0 = new SpreadsheetError('#DIV/0!');
    static readonly REF = new SpreadsheetError('#REF!');
    static readonly NAME = new SpreadsheetError('#NAME?');
    static readonly VALUE = new SpreadsheetError('#VALUE!');
    static readonly NA = new SpreadsheetError('#N/A');
    static readonly NUM = new SpreadsheetError('#NUM!');
    static readonly CIRC = new SpreadsheetError('#CIRC!');
    static readonly ERROR = new SpreadsheetError('#ERROR!');

    /** Every error code. */
    static readonly CODES: readonly SpreadsheetErrorCode[] = ['#DIV/0!', '#REF!', '#NAME?', '#VALUE!', '#N/A', '#NUM!', '#CIRC!', '#ERROR!'];

    private constructor(readonly code: SpreadsheetErrorCode) {}

    /** The shared error of a code, or undefined when the text is not an error code. */
    static of(code: string): SpreadsheetError | undefined {
        switch (code.toUpperCase()) {
            case '#DIV/0!':
                return SpreadsheetError.DIV0;
            case '#REF!':
                return SpreadsheetError.REF;
            case '#NAME?':
                return SpreadsheetError.NAME;
            case '#VALUE!':
                return SpreadsheetError.VALUE;
            case '#N/A':
                return SpreadsheetError.NA;
            case '#NUM!':
                return SpreadsheetError.NUM;
            case '#CIRC!':
                return SpreadsheetError.CIRC;
            case '#ERROR!':
                return SpreadsheetError.ERROR;
        }
        return undefined;
    }

    toString(): string {
        return this.code;
    }
}

/** A value inside the engine: the public `EngineValue`, with the engine's own error class. */
export type EngineValue = number | string | boolean | null | SpreadsheetError;

/** Whether the value is an error. */
export function isSpreadsheetError(value: unknown): value is SpreadsheetError {
    return value instanceof SpreadsheetError;
}

/** Thrown inside the evaluation to stop at the first error; caught by the evaluator and turned into the value. */
export class ErrorSignal {
    constructor(readonly error: SpreadsheetError) {}
}

export function fail(error: SpreadsheetError): never {
    throw new ErrorSignal(error);
}

const NUMBER_TEXT = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

/** A number read from a canonical text (`12.5`, `-3e2`, `50%`), or undefined. */
export function textToNumber(text: string): number | undefined {
    let value = text.trim();
    if (!value) return undefined;
    let factor = 1;
    if (value.endsWith('%')) {
        factor = 0.01;
        value = value.slice(0, -1).trim();
    }
    if (!NUMBER_TEXT.test(value)) return undefined;
    const number = Number(value) * factor;
    return Number.isFinite(number) ? number : undefined;
}

/** The value as a number: empty is 0, booleans are 1 and 0, numeric texts are read, other texts are `#VALUE!`. Errors are thrown. */
export function toNumber(value: EngineValue): number {
    if (typeof value === 'number') return value;
    if (value === null) return 0;
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (value instanceof SpreadsheetError) fail(value);
    const number = textToNumber(value);
    if (number === undefined) fail(SpreadsheetError.VALUE);
    return number;
}

/** Text of a number in the general format: up to 15 significant digits, no exponent below 1e21. */
export function numberToText(value: number): string {
    if (Number.isInteger(value) && Math.abs(value) < 1e21) return String(value);
    const rounded = Number(value.toPrecision(15));
    return String(rounded);
}

/** The value as a text: numbers in the general format, booleans as `TRUE` and `FALSE`, empty as an empty text. Errors are thrown. */
export function toText(value: EngineValue): string {
    if (typeof value === 'string') return value;
    if (value === null) return '';
    if (typeof value === 'number') return numberToText(value);
    if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
    fail(value);
}

/** The value as a boolean: numbers are true when not 0, `TRUE` and `FALSE` texts are read, other texts are `#VALUE!`. Errors are thrown. */
export function toBoolean(value: EngineValue): boolean {
    if (typeof value === 'boolean') return value;
    if (value === null) return false;
    if (typeof value === 'number') return value !== 0;
    if (value instanceof SpreadsheetError) fail(value);
    const upper = value.trim().toUpperCase();
    if (upper === 'TRUE') return true;
    if (upper === 'FALSE') return false;
    fail(SpreadsheetError.VALUE);
}

/** Rank of the types in comparisons, as in Excel: numbers, then texts, then booleans. */
function typeRank(value: number | string | boolean): number {
    return typeof value === 'number' ? 0 : typeof value === 'string' ? 1 : 2;
}

/**
 * Compares two values as the comparison operators of Excel do: an empty value is 0, an empty text or FALSE depending on the other side, texts compare
 * case insensitively, and numbers come before texts, which come before booleans. Errors are thrown.
 * @returns A negative number, 0 or a positive number.
 */
export function compareValues(a: EngineValue, b: EngineValue): number {
    if (a instanceof SpreadsheetError) fail(a);
    if (b instanceof SpreadsheetError) fail(b);
    if (a === null) a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : 0;
    if (b === null) b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : 0;
    const rankA = typeRank(a);
    const rankB = typeRank(b);
    if (rankA !== rankB) return rankA - rankB;
    if (typeof a === 'string') {
        const x = a.toLowerCase();
        const y = (b as string).toLowerCase();
        return x < y ? -1 : x > y ? 1 : 0;
    }
    const x = Number(a);
    const y = Number(b);
    return x < y ? -1 : x > y ? 1 : 0;
}

/** Whether two values are equal for a lookup: same type, texts case insensitive. */
export function lookupEquals(a: EngineValue, b: EngineValue): boolean {
    if (a === null || b === null) return a === b || a === '' || b === '';
    if (a instanceof SpreadsheetError || b instanceof SpreadsheetError) return false;
    if (typeof a !== typeof b) return false;
    if (typeof a === 'string') return a.toLowerCase() === (b as string).toLowerCase();
    return a === b;
}

/** Rounds away from the floating point noise, so that 0.1 + 0.2 = 0.3 compares and displays as expected. */
export function cleanNumber(value: number): number {
    if (!Number.isFinite(value) || Number.isInteger(value)) return value;
    return Number(value.toPrecision(15));
}
