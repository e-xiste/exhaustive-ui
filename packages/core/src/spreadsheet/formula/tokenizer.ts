import { columnIndex, SPREADSHEET_MAX_COLUMNS, SPREADSHEET_MAX_ROWS } from './references';

/**
 * Kind of a token of a formula.
 * - `cell`: a cell reference such as `B3` or `$B$3`.
 * - `range`: a range of cells such as `A1:B5`.
 * - `columns`: whole columns such as `A:A`.
 * - `rows`: whole rows such as `1:3`.
 * - `function`: the name of a function, followed by its opening parenthesis.
 * - `name`: another identifier, unknown to the engine.
 * @group Types
 */
export type FormulaTokenType = 'number' | 'string' | 'boolean' | 'error' | 'cell' | 'range' | 'columns' | 'rows' | 'function' | 'name' | 'operator' | 'open' | 'close' | 'separator' | 'whitespace' | 'invalid';

/**
 * A token of a formula, with its position in the text.
 * @group Interface
 */
export interface FormulaToken {
    type: FormulaTokenType;
    /** Text of the token, as written. */
    text: string;
    /** Index of the first character, in the text without the leading `=`. */
    start: number;
    /** Index after the last character. */
    end: number;
}

/**
 * Separators of a formula as typed in a locale.
 * @group Interface
 */
export interface FormulaSyntax {
    /** Separator of the arguments of a function: `,` in the canonical syntax, `;` where the decimal separator is a comma. */
    argumentSeparator: ',' | ';';
    /** Decimal separator of the numbers: `.` in the canonical syntax. */
    decimalSeparator: '.' | ',';
}

/**
 * The canonical syntax of the stored formulas: `,` between arguments and `.` in numbers.
 * @group Constants
 */
export const CANONICAL_SYNTAX: FormulaSyntax = { argumentSeparator: ',', decimalSeparator: '.' };

/** A part of a reference: column or row index, and whether it is absolute (`$`). */
export interface RefPart {
    index: number;
    absolute: boolean;
}

/** A parsed reference token. Whole columns have no rows; whole rows have no columns. */
export interface ParsedRef {
    type: 'cell' | 'range' | 'columns' | 'rows';
    startCol?: RefPart;
    startRow?: RefPart;
    endCol?: RefPart;
    endRow?: RefPart;
}

const CELL = '\\$?[A-Za-z]{1,3}\\$?[0-9]{1,7}';
const RANGE_RE = new RegExp(`^${CELL}:${CELL}`);
const CELL_RE = new RegExp(`^${CELL}`);
const COLUMNS_RE = /^\$?[A-Za-z]{1,3}:\$?[A-Za-z]{1,3}(?![A-Za-z0-9_.(])/;
const ROWS_RE = /^\$?[0-9]{1,7}:\$?[0-9]{1,7}(?![0-9.])/;
const IDENT_RE = /^[A-Za-z_\\][A-Za-z0-9_.]*/;
const ERROR_RE = /^#(DIV\/0!|REF!|NAME\?|VALUE!|N\/A|NUM!|CIRC!|ERROR!)/i;
const OPERATORS = ['<=', '>=', '<>', '+', '-', '*', '/', '^', '&', '=', '<', '>', '%'];

function numberPattern(decimal: '.' | ','): RegExp {
    const d = decimal === '.' ? '\\.' : ',';
    return new RegExp(`^(\\d+(${d}\\d*)?|${d}\\d+)([eE][+-]?\\d+)?`);
}

const NUMBER_PATTERNS = { '.': numberPattern('.'), ',': numberPattern(',') };

/**
 * Splits a formula, without its leading `=`, into tokens. Every character belongs to a token, so joining the texts gives the formula back.
 * @param formula - The formula, without the `=`.
 * @param syntax - The separators of the formula, canonical by default.
 * @group Functions
 */
export function tokenizeFormula(formula: string, syntax: FormulaSyntax = CANONICAL_SYNTAX): FormulaToken[] {
    const tokens: FormulaToken[] = [];
    const numberRe = NUMBER_PATTERNS[syntax.decimalSeparator === syntax.argumentSeparator ? '.' : syntax.decimalSeparator];
    let i = 0;
    const push = (type: FormulaTokenType, length: number) => {
        tokens.push({ type, text: formula.slice(i, i + length), start: i, end: i + length });
        i += length;
    };
    while (i < formula.length) {
        const char = formula[i];
        const rest = formula.slice(i);
        let match: RegExpExecArray | null;
        if (char === ' ' || char === '\t' || char === '\n' || char === '\r' || char === '\u00a0') {
            let j = i + 1;
            while (j < formula.length && /[ \t\n\r\u00a0]/.test(formula[j])) j++;
            push('whitespace', j - i);
            continue;
        }
        if (char === '"') {
            let j = i + 1;
            for (;;) {
                if (j >= formula.length) break;
                if (formula[j] === '"') {
                    if (formula[j + 1] === '"') {
                        j += 2;
                        continue;
                    }
                    break;
                }
                j++;
            }
            if (j >= formula.length) {
                push('invalid', formula.length - i);
            } else {
                push('string', j + 1 - i);
            }
            continue;
        }
        if (char === '#' && (match = ERROR_RE.exec(rest))) {
            push('error', match[0].length);
            continue;
        }
        if ((match = ROWS_RE.exec(rest))) {
            push('rows', match[0].length);
            continue;
        }
        if ((match = numberRe.exec(rest))) {
            push('number', match[0].length);
            continue;
        }
        if (char === '$' || /[A-Za-z_\\]/.test(char)) {
            if ((match = RANGE_RE.exec(rest)) && !/[A-Za-z0-9_.(]/.test(rest[match[0].length] ?? '')) {
                push('range', match[0].length);
                continue;
            }
            if ((match = COLUMNS_RE.exec(rest))) {
                push('columns', match[0].length);
                continue;
            }
            const ident = IDENT_RE.exec(rest);
            const cell = CELL_RE.exec(rest);
            if (cell && (!ident || ident[0].length <= cell[0].length)) {
                let j = i + cell[0].length;
                while (j < formula.length && formula[j] === ' ') j++;
                if (formula[j] !== '(') {
                    push('cell', cell[0].length);
                    continue;
                }
            }
            if (ident) {
                let j = i + ident[0].length;
                while (j < formula.length && formula[j] === ' ') j++;
                const upper = ident[0].toUpperCase();
                if (formula[j] === '(') {
                    push('function', ident[0].length);
                } else if (upper === 'TRUE' || upper === 'FALSE') {
                    push('boolean', ident[0].length);
                } else {
                    push('name', ident[0].length);
                }
                continue;
            }
        }
        if (char === '(') {
            push('open', 1);
            continue;
        }
        if (char === ')') {
            push('close', 1);
            continue;
        }
        if (char === syntax.argumentSeparator) {
            push('separator', 1);
            continue;
        }
        const operator = OPERATORS.find((op) => rest.startsWith(op));
        if (operator) {
            push('operator', operator.length);
            continue;
        }
        push('invalid', 1);
    }
    return tokens;
}

function refPart(text: string, letters: boolean): RefPart | undefined {
    const absolute = text.startsWith('$');
    const body = absolute ? text.slice(1) : text;
    if (letters) {
        const index = columnIndex(body);
        return index >= 0 && index < SPREADSHEET_MAX_COLUMNS ? { index, absolute } : undefined;
    }
    const index = Number(body) - 1;
    return index >= 0 && index < SPREADSHEET_MAX_ROWS ? { index, absolute } : undefined;
}

function cellParts(text: string): { col?: RefPart; row?: RefPart } {
    const match = /^(\$?[A-Za-z]{1,3})(\$?[0-9]{1,7})$/.exec(text);
    if (!match) return {};
    return { col: refPart(match[1], true), row: refPart(match[2], false) };
}

/**
 * Reads a reference token. Returns undefined when the reference is outside the sheet, such as `XFE1`, so the formula is `#REF!`.
 * @group Functions
 */
export function parseRefToken(token: Pick<FormulaToken, 'type' | 'text'>): ParsedRef | undefined {
    switch (token.type) {
        case 'cell': {
            const { col, row } = cellParts(token.text);
            return col && row ? { type: 'cell', startCol: col, startRow: row } : undefined;
        }
        case 'range': {
            const [a, b] = token.text.split(':');
            const first = cellParts(a);
            const second = cellParts(b);
            return first.col && first.row && second.col && second.row ? { type: 'range', startCol: first.col, startRow: first.row, endCol: second.col, endRow: second.row } : undefined;
        }
        case 'columns': {
            const [a, b] = token.text.split(':');
            const startCol = refPart(a, true);
            const endCol = refPart(b, true);
            return startCol && endCol ? { type: 'columns', startCol, endCol } : undefined;
        }
        case 'rows': {
            const [a, b] = token.text.split(':');
            const startRow = refPart(a, false);
            const endRow = refPart(b, false);
            return startRow && endRow ? { type: 'rows', startRow, endRow } : undefined;
        }
    }
    return undefined;
}

function partText(part: RefPart, letters: boolean): string {
    const body = letters ? columnLettersOf(part.index) : String(part.index + 1);
    return (part.absolute ? '$' : '') + body;
}

function columnLettersOf(index: number): string {
    let name = '';
    for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
        name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
    }
    return name;
}

/**
 * Writes a reference back as text, in upper case.
 * @group Functions
 */
export function formatRef(ref: ParsedRef): string {
    switch (ref.type) {
        case 'cell':
            return partText(ref.startCol!, true) + partText(ref.startRow!, false);
        case 'range':
            return `${partText(ref.startCol!, true)}${partText(ref.startRow!, false)}:${partText(ref.endCol!, true)}${partText(ref.endRow!, false)}`;
        case 'columns':
            return `${partText(ref.startCol!, true)}:${partText(ref.endCol!, true)}`;
        case 'rows':
            return `${partText(ref.startRow!, false)}:${partText(ref.endRow!, false)}`;
    }
}

/** Whether the token is a reference. */
export function isRefToken(token: FormulaToken): boolean {
    return token.type === 'cell' || token.type === 'range' || token.type === 'columns' || token.type === 'rows';
}
