import type { SpreadsheetArgument, SpreadsheetDateParts, SpreadsheetFunction, SpreadsheetFunctionCategory, SpreadsheetRange, SpreadsheetValue } from '@exhaustive-ui/core/types/spreadsheet';
import { fromSerialDate, toSerialDate } from './dates';
import type { FormulaNode } from './parser';
import { cleanNumber, compareValues, ErrorSignal, fail, lookupEquals, SpreadsheetError, EngineValue, textToNumber, toBoolean, toNumber, toText } from './values';

/** What a function sees of the engine while it runs. */
export interface FunctionContext {
    /** The value of a node: a single cell range gives its value, a larger range `#VALUE!`. Errors are returned, not thrown. */
    value(node: FormulaNode): EngineValue;
    /** The range of a reference node, or undefined when the node is not a reference. */
    range(node: FormulaNode): SpreadsheetRange | undefined;
    /** The range clipped to the cells that hold data, so that whole columns do not walk a million empty cells. Undefined when it is empty. */
    clip(range: SpreadsheetRange): SpreadsheetRange | undefined;
    /** The value of a cell. */
    cell(row: number, col: number): EngineValue;
    /** The current date and time on the wall clock of the display zone. */
    now(): SpreadsheetDateParts;
}

/** A built-in function: it reads its argument nodes itself, so `IF` evaluates only the chosen branch. */
export interface BuiltinFunction {
    category: SpreadsheetFunctionCategory;
    params: string[];
    min: number;
    max: number;
    volatile?: boolean;
    resultType?: SpreadsheetFunction['resultType'];
    evaluate(args: FormulaNode[], ctx: FunctionContext): EngineValue;
}

/** The value of a node, with errors thrown. */
function scalar(ctx: FunctionContext, node: FormulaNode | undefined): EngineValue {
    if (!node || node.kind === 'missing') return null;
    const value = ctx.value(node);
    if (value instanceof SpreadsheetError) fail(value);
    return value;
}

function num(ctx: FunctionContext, node: FormulaNode | undefined, fallback?: number): number {
    if ((!node || node.kind === 'missing') && fallback !== undefined) return fallback;
    return toNumber(scalar(ctx, node));
}

function text(ctx: FunctionContext, node: FormulaNode | undefined): string {
    return toText(scalar(ctx, node));
}

/** Calls the callback with every cell of a range that holds data. */
function eachCell(ctx: FunctionContext, range: SpreadsheetRange, callback: (value: EngineValue, row: number, col: number) => void): void {
    const clipped = ctx.clip(range);
    if (!clipped) return;
    for (let row = clipped.top; row <= clipped.bottom; row++) {
        for (let col = clipped.left; col <= clipped.right; col++) {
            callback(ctx.cell(row, col), row, col);
        }
    }
}

/**
 * Numbers of the arguments of an aggregate: in references, only numbers count (texts, booleans and empty cells are skipped, errors are thrown);
 * other arguments are converted, so `SUM("2", TRUE)` is 3.
 */
function numbers(ctx: FunctionContext, args: FormulaNode[], callback: (value: number) => void): void {
    for (const arg of args) {
        if (arg.kind === 'missing') continue;
        const range = ctx.range(arg);
        if (range) {
            eachCell(ctx, range, (value) => {
                if (typeof value === 'number') callback(value);
                else if (value instanceof SpreadsheetError) fail(value);
            });
        } else {
            callback(toNumber(scalar(ctx, arg)));
        }
    }
}

/** Every value of the arguments, ranges flattened, errors thrown unless `keepErrors`. */
function values(ctx: FunctionContext, args: FormulaNode[], callback: (value: EngineValue, fromRange: boolean) => void, keepErrors = false): void {
    for (const arg of args) {
        if (arg.kind === 'missing') continue;
        const range = ctx.range(arg);
        if (range) {
            eachCell(ctx, range, (value) => {
                if (value instanceof SpreadsheetError && !keepErrors) fail(value);
                callback(value, true);
            });
        } else {
            const value = ctx.value(arg);
            if (value instanceof SpreadsheetError && !keepErrors) fail(value);
            callback(value, false);
        }
    }
}

function checkNumber(value: number): number {
    if (!Number.isFinite(value)) fail(SpreadsheetError.NUM);
    return cleanNumber(value);
}

function roundWith(value: number, digits: number, mode: 'round' | 'up' | 'down'): number {
    const factor = Math.pow(10, Math.trunc(digits));
    const scaled = Number((Math.abs(value) * factor).toPrecision(15));
    const rounded = mode === 'round' ? Math.round(scaled) : mode === 'up' ? Math.ceil(scaled) : Math.floor(scaled);
    return checkNumber((Math.sign(value) * rounded) / factor);
}

/** A matcher of the criteria of `SUMIF`, `COUNTIF` and `AVERAGEIF`: `">100"`, `"<>"`, `"text"`, `"te*"`, `5`. */
export function criterionMatcher(criterion: EngineValue): (value: EngineValue) => boolean {
    if (criterion instanceof SpreadsheetError) fail(criterion);
    if (criterion === null) return (value) => value === null || value === '' || value === 0;
    if (typeof criterion === 'number' || typeof criterion === 'boolean') {
        return (value) => {
            if (typeof value === 'string' && typeof criterion === 'number') return textToNumber(value) === criterion;
            return value === criterion;
        };
    }
    const match = /^(<=|>=|<>|<|>|=)?([\s\S]*)$/.exec(criterion)!;
    const operator = match[1] ?? '=';
    const operand = match[2];
    const number = textToNumber(operand);
    const upper = operand.toUpperCase();
    const boolean = upper === 'TRUE' ? true : upper === 'FALSE' ? false : undefined;
    if (operand === '') {
        if (operator === '=') return (value) => value === null || value === '';
        if (operator === '<>') return (value) => value !== null && value !== '';
    }
    const test = (cmp: number) => (operator === '=' ? cmp === 0 : operator === '<>' ? cmp !== 0 : operator === '<' ? cmp < 0 : operator === '>' ? cmp > 0 : operator === '<=' ? cmp <= 0 : cmp >= 0);
    if (number !== undefined) {
        return (value) => {
            const candidate = typeof value === 'number' ? value : typeof value === 'string' && operator === '=' ? textToNumber(value) : undefined;
            if (candidate === undefined) return operator === '<>';
            return test(candidate < number ? -1 : candidate > number ? 1 : 0);
        };
    }
    if (boolean !== undefined) {
        return (value) => (typeof value === 'boolean' ? test(value === boolean ? 0 : value ? 1 : -1) : operator === '<>');
    }
    if (operator === '=' || operator === '<>') {
        const pattern = wildcardPattern(operand);
        return (value) => {
            const matches = typeof value === 'string' && pattern.test(value);
            return operator === '=' ? matches : !matches;
        };
    }
    return (value) => typeof value === 'string' && test(compareValues(value, operand));
}

/** A regular expression of a pattern with the wildcards of Excel: `*`, `?`, and `~` to escape them. Case insensitive, whole text. */
export function wildcardPattern(pattern: string): RegExp {
    let source = '';
    for (let i = 0; i < pattern.length; i++) {
        const char = pattern[i];
        if (char === '~' && i + 1 < pattern.length && '*?~'.includes(pattern[i + 1])) {
            source += '\\' + pattern[++i];
        } else if (char === '*') {
            source += '[\\s\\S]*';
        } else if (char === '?') {
            source += '[\\s\\S]';
        } else {
            source += char.replace(/[.+^${}()|[\]\\]/g, '\\$&');
        }
    }
    return new RegExp(`^${source}$`, 'i');
}

function conditional(ctx: FunctionContext, args: FormulaNode[], callback: (value: EngineValue) => void): void {
    const range = ctx.range(args[0]);
    if (!range) fail(SpreadsheetError.VALUE);
    const matches = criterionMatcher(ctx.value(args[1]));
    const target = args[2] && args[2].kind !== 'missing' ? ctx.range(args[2]) : range;
    if (!target) fail(SpreadsheetError.VALUE);
    let visited = 0;
    eachCell(ctx, range, (value, row, col) => {
        visited++;
        if (matches(value)) {
            callback(ctx.cell(target.top + row - range.top, target.left + col - range.left));
        }
    });
    // the empty cells outside the data match a criterion for blanks too
    if (matches(null)) {
        const missing = (range.bottom - range.top + 1) * (range.right - range.left + 1) - visited;
        for (let i = 0; i < missing; i++) callback(null);
    }
}

/** A date serial number from a number or a date text. */
function serial(ctx: FunctionContext, node: FormulaNode | undefined): number {
    const value = scalar(ctx, node);
    if (typeof value === 'string') {
        const iso = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?\s*$/.exec(value);
        if (iso) return toSerialDate({ year: +iso[1], month: +iso[2], day: +iso[3], hour: +(iso[4] ?? 0), minute: +(iso[5] ?? 0), second: +(iso[6] ?? 0) });
    }
    const number = toNumber(value);
    if (number < 0) fail(SpreadsheetError.NUM);
    return number;
}

/** The cells of a one-row or one-column range, in order, with a getter; `#N/A` for a two-dimensional range. */
function vector(ctx: FunctionContext, node: FormulaNode): { length: number; at: (index: number) => EngineValue; range: SpreadsheetRange; horizontal: boolean } {
    const range = ctx.range(node);
    if (!range) {
        const value = scalar(ctx, node);
        return { length: 1, at: () => value, range: { top: 0, left: 0, bottom: 0, right: 0 }, horizontal: false };
    }
    const horizontal = range.top === range.bottom && range.left !== range.right;
    if (!horizontal && range.left !== range.right) fail(SpreadsheetError.NA);
    const clipped = ctx.clip(range);
    const length = horizontal ? (clipped ? Math.min(range.right, clipped.right) - range.left + 1 : 0) : clipped ? Math.min(range.bottom, clipped.bottom) - range.top + 1 : 0;
    return {
        length: Math.max(0, length),
        at: (index) => (horizontal ? ctx.cell(range.top, range.left + index) : ctx.cell(range.top + index, range.left)),
        range,
        horizontal
    };
}

/** Position of a value in a vector with the match types of MATCH: 0 exact (wildcards for texts), 1 largest smaller or equal, -1 smallest larger or equal. */
function findIn(list: ReturnType<typeof vector>, lookup: EngineValue, type: number, reverse = false): number {
    if (lookup instanceof SpreadsheetError) fail(lookup);
    if (type === 0 || type === 2) {
        const pattern = typeof lookup === 'string' && (type === 2 || /[*?~]/.test(lookup)) ? wildcardPattern(lookup) : undefined;
        for (let k = 0; k < list.length; k++) {
            const index = reverse ? list.length - 1 - k : k;
            const value = list.at(index);
            if (pattern ? typeof value === 'string' && pattern.test(value) : lookupEquals(value, lookup)) return index;
        }
        return -1;
    }
    let best = -1;
    let bestValue: EngineValue = null;
    for (let index = 0; index < list.length; index++) {
        const value = list.at(index);
        if (value === null || value instanceof SpreadsheetError || typeof value !== typeof lookup) continue;
        const cmp = compareValues(value, lookup);
        if (cmp === 0) return index;
        if (type > 0 ? cmp < 0 : cmp > 0) {
            if (best < 0 || (type > 0 ? compareValues(value, bestValue) > 0 : compareValues(value, bestValue) < 0)) {
                best = index;
                bestValue = value;
            }
        }
    }
    return best;
}

const TEXT_DATE_TOKENS = /yyyy|yy|mmmm|mmm|mm|m|dddd|ddd|dd|d|hh|h|ss|s|am\/pm/gi;

/** A small subset of the number formats of `TEXT`: `0`, `0.00`, `#,##0.0`, `0%`, and dates with `yyyy mm dd hh mm ss`. Canonical separators. */
function formatText(value: number, format: string): string {
    if (/[yd]|h|s/i.test(format.replace(/"[^"]*"/g, ''))) {
        const parts = fromSerialDate(value);
        let lastWasHour = false;
        return format.replace(TEXT_DATE_TOKENS, (token) => {
            const lower = token.toLowerCase();
            const pad = (n: number) => String(n).padStart(2, '0');
            let out: string;
            switch (lower) {
                case 'yyyy':
                    out = String(parts.year);
                    break;
                case 'yy':
                    out = pad(parts.year % 100);
                    break;
                case 'mm':
                    out = lastWasHour ? pad(parts.minute) : pad(parts.month);
                    break;
                case 'm':
                    out = lastWasHour ? String(parts.minute) : String(parts.month);
                    break;
                case 'dd':
                    out = pad(parts.day);
                    break;
                case 'd':
                    out = String(parts.day);
                    break;
                case 'hh':
                    out = pad(parts.hour);
                    break;
                case 'h':
                    out = String(parts.hour);
                    break;
                case 'ss':
                    out = pad(parts.second);
                    break;
                case 's':
                    out = String(parts.second);
                    break;
                default:
                    out = token;
            }
            lastWasHour = lower === 'hh' || lower === 'h';
            return out;
        });
    }
    const percent = format.includes('%');
    const number = percent ? value * 100 : value;
    const decimalsMatch = /\.([0#]+)/.exec(format);
    const decimals = decimalsMatch ? decimalsMatch[1].length : 0;
    const grouping = /[#0],[#0]/.test(format);
    const fixed = Math.abs(roundWith(number, decimals, 'round')).toFixed(decimals);
    let [integer, fraction] = fixed.split('.');
    if (grouping) integer = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const sign = number < 0 && Number(fixed) !== 0 ? '-' : '';
    return sign + integer + (fraction ? '.' + fraction : '') + (percent ? '%' : '');
}

const VARIADIC = Infinity;

/** The built-in functions, by name. */
export const BUILTIN_FUNCTIONS: Record<string, BuiltinFunction> = {
    // Math
    SUM: {
        category: 'math',
        params: ['number1', '[number2]', '…'],
        min: 1,
        max: VARIADIC,
        evaluate(args, ctx) {
            let sum = 0;
            numbers(ctx, args, (value) => (sum += value));
            return checkNumber(sum);
        }
    },
    PRODUCT: {
        category: 'math',
        params: ['number1', '[number2]', '…'],
        min: 1,
        max: VARIADIC,
        evaluate(args, ctx) {
            let product = 1;
            let count = 0;
            numbers(ctx, args, (value) => {
                product *= value;
                count++;
            });
            return count ? checkNumber(product) : 0;
        }
    },
    ROUND: {
        category: 'math',
        params: ['number', 'digits'],
        min: 2,
        max: 2,
        evaluate: (args, ctx) => roundWith(num(ctx, args[0]), num(ctx, args[1]), 'round')
    },
    ROUNDUP: {
        category: 'math',
        params: ['number', 'digits'],
        min: 2,
        max: 2,
        evaluate: (args, ctx) => roundWith(num(ctx, args[0]), num(ctx, args[1]), 'up')
    },
    ROUNDDOWN: {
        category: 'math',
        params: ['number', 'digits'],
        min: 2,
        max: 2,
        evaluate: (args, ctx) => roundWith(num(ctx, args[0]), num(ctx, args[1]), 'down')
    },
    ABS: {
        category: 'math',
        params: ['number'],
        min: 1,
        max: 1,
        evaluate: (args, ctx) => Math.abs(num(ctx, args[0]))
    },
    MOD: {
        category: 'math',
        params: ['number', 'divisor'],
        min: 2,
        max: 2,
        evaluate(args, ctx) {
            const n = num(ctx, args[0]);
            const d = num(ctx, args[1]);
            if (d === 0) fail(SpreadsheetError.DIV0);
            return checkNumber(n - d * Math.floor(n / d));
        }
    },
    POWER: {
        category: 'math',
        params: ['number', 'power'],
        min: 2,
        max: 2,
        evaluate: (args, ctx) => power(num(ctx, args[0]), num(ctx, args[1]))
    },
    SQRT: {
        category: 'math',
        params: ['number'],
        min: 1,
        max: 1,
        evaluate(args, ctx) {
            const n = num(ctx, args[0]);
            if (n < 0) fail(SpreadsheetError.NUM);
            return checkNumber(Math.sqrt(n));
        }
    },
    // Statistical
    AVERAGE: {
        category: 'statistical',
        params: ['number1', '[number2]', '…'],
        min: 1,
        max: VARIADIC,
        evaluate(args, ctx) {
            let sum = 0;
            let count = 0;
            numbers(ctx, args, (value) => {
                sum += value;
                count++;
            });
            if (!count) fail(SpreadsheetError.DIV0);
            return checkNumber(sum / count);
        }
    },
    MIN: {
        category: 'statistical',
        params: ['number1', '[number2]', '…'],
        min: 1,
        max: VARIADIC,
        evaluate(args, ctx) {
            let min = Infinity;
            numbers(ctx, args, (value) => (min = Math.min(min, value)));
            return min === Infinity ? 0 : min;
        }
    },
    MAX: {
        category: 'statistical',
        params: ['number1', '[number2]', '…'],
        min: 1,
        max: VARIADIC,
        evaluate(args, ctx) {
            let max = -Infinity;
            numbers(ctx, args, (value) => (max = Math.max(max, value)));
            return max === -Infinity ? 0 : max;
        }
    },
    COUNT: {
        category: 'statistical',
        params: ['value1', '[value2]', '…'],
        min: 1,
        max: VARIADIC,
        evaluate(args, ctx) {
            let count = 0;
            values(
                ctx,
                args,
                (value, fromRange) => {
                    if (typeof value === 'number' || (!fromRange && (typeof value === 'boolean' || (typeof value === 'string' && textToNumber(value) !== undefined)))) count++;
                },
                true
            );
            return count;
        }
    },
    COUNTA: {
        category: 'statistical',
        params: ['value1', '[value2]', '…'],
        min: 1,
        max: VARIADIC,
        evaluate(args, ctx) {
            let count = 0;
            values(ctx, args, (value) => value !== null && count++, true);
            return count;
        }
    },
    SUMIF: {
        category: 'math',
        params: ['range', 'criterion', '[sum_range]'],
        min: 2,
        max: 3,
        evaluate(args, ctx) {
            let sum = 0;
            conditional(ctx, args, (value) => {
                if (typeof value === 'number') sum += value;
                else if (value instanceof SpreadsheetError) fail(value);
            });
            return checkNumber(sum);
        }
    },
    COUNTIF: {
        category: 'statistical',
        params: ['range', 'criterion'],
        min: 2,
        max: 2,
        evaluate(args, ctx) {
            let count = 0;
            conditional(ctx, args, () => count++);
            return count;
        }
    },
    AVERAGEIF: {
        category: 'statistical',
        params: ['range', 'criterion', '[average_range]'],
        min: 2,
        max: 3,
        evaluate(args, ctx) {
            let sum = 0;
            let count = 0;
            conditional(ctx, args, (value) => {
                if (typeof value === 'number') {
                    sum += value;
                    count++;
                } else if (value instanceof SpreadsheetError) fail(value);
            });
            if (!count) fail(SpreadsheetError.DIV0);
            return checkNumber(sum / count);
        }
    },
    // Logical
    IF: {
        category: 'logical',
        params: ['condition', 'value_if_true', '[value_if_false]'],
        min: 2,
        max: 3,
        evaluate(args, ctx) {
            const condition = toBoolean(scalar(ctx, args[0]));
            const branch = condition ? args[1] : args[2];
            if (!branch) return condition;
            if (branch.kind === 'missing') return 0;
            return scalarKeepError(ctx, branch);
        }
    },
    IFS: {
        category: 'logical',
        params: ['condition1', 'value1', '[condition2]', '[value2]', '…'],
        min: 2,
        max: VARIADIC,
        evaluate(args, ctx) {
            if (args.length % 2) fail(SpreadsheetError.VALUE);
            for (let i = 0; i < args.length; i += 2) {
                if (toBoolean(scalar(ctx, args[i]))) return scalarKeepError(ctx, args[i + 1]);
            }
            return SpreadsheetError.NA;
        }
    },
    AND: {
        category: 'logical',
        params: ['logical1', '[logical2]', '…'],
        min: 1,
        max: VARIADIC,
        evaluate(args, ctx) {
            let result = true;
            let seen = false;
            logicals(ctx, args, (value) => {
                seen = true;
                result = result && value;
            });
            if (!seen) fail(SpreadsheetError.VALUE);
            return result;
        }
    },
    OR: {
        category: 'logical',
        params: ['logical1', '[logical2]', '…'],
        min: 1,
        max: VARIADIC,
        evaluate(args, ctx) {
            let result = false;
            let seen = false;
            logicals(ctx, args, (value) => {
                seen = true;
                result = result || value;
            });
            if (!seen) fail(SpreadsheetError.VALUE);
            return result;
        }
    },
    NOT: {
        category: 'logical',
        params: ['logical'],
        min: 1,
        max: 1,
        evaluate: (args, ctx) => !toBoolean(scalar(ctx, args[0]))
    },
    IFERROR: {
        category: 'logical',
        params: ['value', 'value_if_error'],
        min: 2,
        max: 2,
        evaluate(args, ctx) {
            const value = ctx.value(args[0]);
            if (value instanceof SpreadsheetError) return args[1].kind === 'missing' ? 0 : scalarKeepError(ctx, args[1]);
            return value === null ? 0 : value;
        }
    },
    // Text
    CONCAT: {
        category: 'text',
        params: ['text1', '[text2]', '…'],
        min: 1,
        max: VARIADIC,
        evaluate(args, ctx) {
            let result = '';
            values(ctx, args, (value) => (result += toText(value)));
            return result;
        }
    },
    LEN: {
        category: 'text',
        params: ['text'],
        min: 1,
        max: 1,
        evaluate: (args, ctx) => [...text(ctx, args[0])].length
    },
    LEFT: {
        category: 'text',
        params: ['text', '[count]'],
        min: 1,
        max: 2,
        evaluate(args, ctx) {
            const count = num(ctx, args[1], 1);
            if (count < 0) fail(SpreadsheetError.VALUE);
            return [...text(ctx, args[0])].slice(0, Math.trunc(count)).join('');
        }
    },
    RIGHT: {
        category: 'text',
        params: ['text', '[count]'],
        min: 1,
        max: 2,
        evaluate(args, ctx) {
            const count = Math.trunc(num(ctx, args[1], 1));
            if (count < 0) fail(SpreadsheetError.VALUE);
            const chars = [...text(ctx, args[0])];
            return count === 0 ? '' : chars.slice(-count).join('');
        }
    },
    MID: {
        category: 'text',
        params: ['text', 'start', 'count'],
        min: 3,
        max: 3,
        evaluate(args, ctx) {
            const start = Math.trunc(num(ctx, args[1]));
            const count = Math.trunc(num(ctx, args[2]));
            if (start < 1 || count < 0) fail(SpreadsheetError.VALUE);
            return [...text(ctx, args[0])].slice(start - 1, start - 1 + count).join('');
        }
    },
    UPPER: {
        category: 'text',
        params: ['text'],
        min: 1,
        max: 1,
        evaluate: (args, ctx) => text(ctx, args[0]).toUpperCase()
    },
    LOWER: {
        category: 'text',
        params: ['text'],
        min: 1,
        max: 1,
        evaluate: (args, ctx) => text(ctx, args[0]).toLowerCase()
    },
    TRIM: {
        category: 'text',
        params: ['text'],
        min: 1,
        max: 1,
        evaluate: (args, ctx) => text(ctx, args[0]).trim().replace(/ {2,}/g, ' ')
    },
    TEXT: {
        category: 'text',
        params: ['value', 'format'],
        min: 2,
        max: 2,
        evaluate(args, ctx) {
            const value = scalar(ctx, args[0]);
            const format = text(ctx, args[1]);
            if (typeof value === 'string' && textToNumber(value) === undefined) return value;
            return formatText(toNumber(value), format);
        }
    },
    // Lookup
    VLOOKUP: {
        category: 'lookup',
        params: ['lookup_value', 'table', 'column', '[approximate]'],
        min: 3,
        max: 4,
        evaluate(args, ctx) {
            const lookup = scalar(ctx, args[0]);
            const table = ctx.range(args[1]);
            if (!table) fail(SpreadsheetError.VALUE);
            const column = Math.trunc(num(ctx, args[2]));
            if (column < 1) fail(SpreadsheetError.VALUE);
            if (column > table.right - table.left + 1) fail(SpreadsheetError.REF);
            const approximate = args[3] && args[3].kind !== 'missing' ? toBoolean(scalar(ctx, args[3])) : true;
            const first = vectorOf(ctx, { top: table.top, left: table.left, bottom: table.bottom, right: table.left });
            const index = findIn(first, lookup, approximate ? 1 : 0);
            if (index < 0) return SpreadsheetError.NA;
            return ctx.cell(table.top + index, table.left + column - 1);
        }
    },
    XLOOKUP: {
        category: 'lookup',
        params: ['lookup_value', 'lookup_array', 'return_array', '[if_not_found]', '[match_mode]', '[search_mode]'],
        min: 3,
        max: 6,
        evaluate(args, ctx) {
            const lookup = scalar(ctx, args[0]);
            const list = vector(ctx, args[1]);
            const target = ctx.range(args[2]);
            if (!target) fail(SpreadsheetError.VALUE);
            const matchMode = Math.trunc(num(ctx, args[4], 0));
            const searchMode = Math.trunc(num(ctx, args[5], 1));
            if (![0, -1, 1, 2].includes(matchMode) || ![1, -1].includes(searchMode)) fail(SpreadsheetError.VALUE);
            const index = findIn(list, lookup, matchMode === 2 ? 2 : -matchMode, searchMode === -1);
            if (index < 0) {
                return args[3] && args[3].kind !== 'missing' ? scalarKeepError(ctx, args[3]) : SpreadsheetError.NA;
            }
            return list.horizontal ? ctx.cell(target.top, target.left + index) : ctx.cell(target.top + index, target.left);
        }
    },
    INDEX: {
        category: 'lookup',
        params: ['range', 'row', '[column]'],
        min: 2,
        max: 3,
        evaluate(args, ctx) {
            const range = ctx.range(args[0]);
            if (!range) {
                return scalarKeepError(ctx, args[0]);
            }
            let row = Math.trunc(num(ctx, args[1]));
            let col = Math.trunc(num(ctx, args[2], 0));
            const height = range.bottom - range.top + 1;
            const width = range.right - range.left + 1;
            if (args.length < 3 && height === 1) {
                col = row;
                row = 1;
            }
            if (row < 0 || col < 0) fail(SpreadsheetError.VALUE);
            if (row === 0 && height === 1) row = 1;
            if (col === 0 && width === 1) col = 1;
            if (row === 0 || col === 0) fail(SpreadsheetError.VALUE);
            if (row > height || col > width) fail(SpreadsheetError.REF);
            return ctx.cell(range.top + row - 1, range.left + col - 1);
        }
    },
    MATCH: {
        category: 'lookup',
        params: ['lookup_value', 'range', '[match_type]'],
        min: 2,
        max: 3,
        evaluate(args, ctx) {
            const lookup = scalar(ctx, args[0]);
            const type = Math.sign(Math.trunc(num(ctx, args[2], 1)));
            const index = findIn(vector(ctx, args[1]), lookup, type);
            return index < 0 ? SpreadsheetError.NA : index + 1;
        }
    },
    // Dates
    TODAY: {
        category: 'date',
        params: [],
        min: 0,
        max: 0,
        volatile: true,
        resultType: 'date',
        evaluate(_args, ctx) {
            const now = ctx.now();
            return toSerialDate({ year: now.year, month: now.month, day: now.day });
        }
    },
    NOW: {
        category: 'date',
        params: [],
        min: 0,
        max: 0,
        volatile: true,
        resultType: 'datetime',
        evaluate: (_args, ctx) => toSerialDate(ctx.now())
    },
    DATE: {
        category: 'date',
        params: ['year', 'month', 'day'],
        min: 3,
        max: 3,
        resultType: 'date',
        evaluate(args, ctx) {
            let year = Math.trunc(num(ctx, args[0]));
            if (year >= 0 && year < 1900) year += 1900;
            const result = toSerialDate({ year, month: Math.trunc(num(ctx, args[1])), day: Math.trunc(num(ctx, args[2])) });
            if (result < 0 || year > 9999) fail(SpreadsheetError.NUM);
            return result;
        }
    },
    YEAR: {
        category: 'date',
        params: ['date'],
        min: 1,
        max: 1,
        evaluate: (args, ctx) => fromSerialDate(serial(ctx, args[0])).year
    },
    MONTH: {
        category: 'date',
        params: ['date'],
        min: 1,
        max: 1,
        evaluate: (args, ctx) => fromSerialDate(serial(ctx, args[0])).month
    },
    DAY: {
        category: 'date',
        params: ['date'],
        min: 1,
        max: 1,
        evaluate: (args, ctx) => fromSerialDate(serial(ctx, args[0])).day
    },
    DAYS: {
        category: 'date',
        params: ['end_date', 'start_date'],
        min: 2,
        max: 2,
        evaluate: (args, ctx) => Math.floor(serial(ctx, args[0])) - Math.floor(serial(ctx, args[1]))
    }
};

function vectorOf(ctx: FunctionContext, range: SpreadsheetRange): ReturnType<typeof vector> {
    const clipped = ctx.clip(range);
    const length = clipped ? Math.min(range.bottom, clipped.bottom) - range.top + 1 : 0;
    return { length: Math.max(0, length), at: (index) => ctx.cell(range.top + index, range.left), range, horizontal: false };
}

/** The value of a branch, errors returned as values (they are the result). */
function scalarKeepError(ctx: FunctionContext, node: FormulaNode): EngineValue {
    return ctx.value(node);
}

/** Booleans of the arguments of AND and OR: in references, texts and empty cells are skipped. */
function logicals(ctx: FunctionContext, args: FormulaNode[], callback: (value: boolean) => void): void {
    values(ctx, args, (value, fromRange) => {
        if (value === null) return;
        if (fromRange && typeof value === 'string') return;
        callback(toBoolean(value));
    });
}

/** `number ^ power`, with the errors of Excel. */
export function power(base: number, exponent: number): number {
    if (base === 0 && exponent === 0) fail(SpreadsheetError.NUM);
    if (base === 0 && exponent < 0) fail(SpreadsheetError.DIV0);
    const result = Math.pow(base, exponent);
    if (Number.isNaN(result)) fail(SpreadsheetError.NUM);
    return checkNumber(result);
}

/** Wraps a custom function so it is called like a built-in one. */
export function customFunction(definition: SpreadsheetFunction, toSerial: (date: Date) => number): BuiltinFunction {
    return {
        category: 'custom',
        params: definition.params ?? [],
        min: definition.minArgs ?? 0,
        max: definition.maxArgs ?? VARIADIC,
        volatile: definition.volatile,
        resultType: definition.resultType,
        evaluate(args, ctx) {
            const values: SpreadsheetArgument[] = args.map((arg) => {
                if (arg.kind === 'missing') return null;
                const range = ctx.range(arg);
                if (range && (range.top !== range.bottom || range.left !== range.right)) {
                    const clipped = ctx.clip(range);
                    const rows: EngineValue[][] = [];
                    if (clipped) {
                        for (let row = range.top; row <= clipped.bottom; row++) {
                            const cells: EngineValue[] = [];
                            for (let col = range.left; col <= clipped.right; col++) cells.push(ctx.cell(row, col));
                            rows.push(cells);
                        }
                    }
                    return rows;
                }
                const value = ctx.value(arg);
                if (value instanceof SpreadsheetError) fail(value);
                return value;
            });
            let result: SpreadsheetValue | Date | undefined;
            try {
                result = definition.evaluate(...values);
            } catch (error) {
                if (error instanceof ErrorSignal) throw error;
                return SpreadsheetError.VALUE;
            }
            if (result === undefined || result === null) return null;
            if (result instanceof Date) return Number.isNaN(result.getTime()) ? SpreadsheetError.VALUE : toSerial(result);
            if (typeof result === 'number') return Number.isFinite(result) ? result : SpreadsheetError.NUM;
            if (typeof result === 'string' || typeof result === 'boolean') return result;
            if (typeof result === 'object' && typeof (result as { code?: unknown }).code === 'string') return SpreadsheetError.of((result as { code: string }).code) ?? SpreadsheetError.VALUE;
            return SpreadsheetError.VALUE;
        }
    };
}

/**
 * Signature of a function, such as `SUM(number1, [number2], …)`, with the argument separator of the locale.
 * @group Functions
 */
export function functionSignature(name: string, params: readonly string[], separator: ',' | ';' = ','): string {
    return `${name}(${params.join(`${separator} `)})`;
}

