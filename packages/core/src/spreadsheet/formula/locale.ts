import type { SpreadsheetDateParts } from '@exhaustive-ui/core/types/spreadsheet';
import { CANONICAL_SYNTAX, FormulaSyntax, isRefToken, tokenizeFormula } from './tokenizer';
import { numberToText, quoteText } from './values';

/**
 * Separators of the numbers of a locale.
 * @group Interface
 */
export interface SpreadsheetNumberSymbols {
    decimal: string;
    group: string;
}

const symbolsCache = new Map<string, SpreadsheetNumberSymbols>();

/**
 * Decimal and group separators of a locale, read from `Intl.NumberFormat`.
 * @group Functions
 */
export function numberSymbols(locale: string | undefined): SpreadsheetNumberSymbols {
    const key = locale ?? '';
    let symbols = symbolsCache.get(key);
    if (!symbols) {
        let parts: Intl.NumberFormatPart[];
        try {
            parts = new Intl.NumberFormat(locale, { numberingSystem: 'latn' } as Intl.NumberFormatOptions).formatToParts(12345.6);
        } catch {
            parts = new Intl.NumberFormat('en-US').formatToParts(12345.6);
        }
        symbols = { decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.', group: parts.find((p) => p.type === 'group')?.value ?? ',' };
        symbolsCache.set(key, symbols);
    }
    return symbols;
}

/**
 * Syntax of the formulas typed in a locale. With `auto`, the arguments are separated by `;` when the decimal separator of the locale is a comma, as in
 * the French or German Excel; the decimal separator of the formulas follows the locale unless it is also the argument separator.
 * @group Functions
 */
export function formulaSyntax(locale: string | undefined, argumentSeparator: 'auto' | ',' | ';' = 'auto'): FormulaSyntax {
    const decimal = numberSymbols(locale).decimal === ',' ? ',' : '.';
    const separator = argumentSeparator === 'auto' ? (decimal === ',' ? ';' : ',') : argumentSeparator;
    return { argumentSeparator: separator, decimalSeparator: decimal === separator ? '.' : decimal };
}

function isCanonical(syntax: FormulaSyntax): boolean {
    return syntax.argumentSeparator === ',' && syntax.decimalSeparator === '.';
}

/**
 * Writes a stored formula (canonical, with `,` and `.`) with the separators of a locale, such as `=ROUND(A1;2)` and `=A1*1,5` in French.
 * @param formula - The formula, with its leading `=`.
 * @group Functions
 */
export function localizeFormula(formula: string, syntax: FormulaSyntax): string {
    if (!formula.startsWith('=') || isCanonical(syntax)) return formula;
    return (
        '=' +
        tokenizeFormula(formula.slice(1))
            .map((token) => {
                if (token.type === 'separator') return syntax.argumentSeparator;
                if (token.type === 'number') return token.text.replace('.', syntax.decimalSeparator);
                return token.text;
            })
            .join('')
    );
}

/**
 * Reads a formula typed with the separators of a locale into the canonical syntax that is stored, with references and function names in upper case.
 * @param formula - The formula, with its leading `=`.
 * @group Functions
 */
export function canonicalizeFormula(formula: string, syntax: FormulaSyntax = CANONICAL_SYNTAX): string {
    if (!formula.startsWith('=')) return formula;
    return (
        '=' +
        tokenizeFormula(formula.slice(1), syntax)
            .map((token) => {
                if (token.type === 'separator') return ',';
                if (token.type === 'number') return token.text.replace(',', '.');
                if (token.type === 'function' || token.type === 'boolean' || token.type === 'error' || isRefToken(token)) return token.text.toUpperCase();
                return token.text;
            })
            .join('')
    );
}

/**
 * The value of a text typed in a cell.
 * @group Interface
 */
export interface SpreadsheetParsedInput {
    /** The value to store: a formula or a text, a number or a boolean. Null for an empty text. Dates are in `date`. */
    value: string | number | boolean | null;
    /** The date typed, on the wall clock, when the text is a date. */
    date?: SpreadsheetDateParts;
    /** The format the text implies, such as `percent` for `12%`. */
    format?: 'percent' | 'date' | 'datetime';
}

const SPACES = /[\s\u00a0\u202f]/g;

/** Turns Arabic-Indic and Persian digits and separators into the Latin ones, so the numbers typed with either are read. */
export function normalizeDigits(text: string): string {
    return text
        .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
        .replace(/\u066b/g, '.')
        .replace(/\u066c/g, ',');
}

function escape(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const dateOrderCache = new Map<string, string[]>();

/** Order of the day, month and year in the short dates of a locale, such as `['day', 'month', 'year']` in French. */
export function dateOrder(locale: string | undefined): string[] {
    const key = locale ?? '';
    let order = dateOrderCache.get(key);
    if (!order) {
        try {
            order = new Intl.DateTimeFormat(locale, { year: 'numeric', month: '2-digit', day: '2-digit', calendar: 'gregory', numberingSystem: 'latn' } as Intl.DateTimeFormatOptions)
                .formatToParts(new Date(2026, 10, 22))
                .map((part) => part.type)
                .filter((type) => type === 'day' || type === 'month' || type === 'year');
        } catch {
            order = ['month', 'day', 'year'];
        }
        if (order.length !== 3) order = ['month', 'day', 'year'];
        dateOrderCache.set(key, order);
    }
    return order;
}

function validDate(year: number, month: number, day: number): boolean {
    if (month < 1 || month > 12 || day < 1) return false;
    const days = [31, year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
    return day <= days;
}

/** Reads a date typed as ISO 8601 (`2026-12-10`, `2026-12-10 14:30`) or as a short date of the locale (`10/12/2026` in French). */
export function parseDateInput(text: string, locale: string | undefined): { parts: SpreadsheetDateParts; time: boolean } | undefined {
    const value = normalizeDigits(text.trim());
    let match = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(value);
    let year: number;
    let month: number;
    let day: number;
    let timeIndex: number;
    if (match) {
        year = +match[1];
        month = +match[2];
        day = +match[3];
        timeIndex = 4;
    } else {
        match = /^(\d{1,4})[./-](\d{1,2})[./-](\d{1,4})\.?(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(value);
        if (!match) return undefined;
        const order = dateOrder(locale);
        const fields: Record<string, number> = {};
        order.forEach((type, index) => (fields[type] = +match![index + 1]));
        // a four digit first field is a year, whatever the locale
        if (match[1].length === 4) {
            fields['year'] = +match[1];
            fields['month'] = +match[2];
            fields['day'] = +match[3];
        }
        year = fields['year'];
        month = fields['month'];
        day = fields['day'];
        if (year < 100) year += year < 50 ? 2000 : 1900;
        timeIndex = 4;
    }
    if (!validDate(year, month, day)) return undefined;
    const time = match[timeIndex] !== undefined;
    const hour = time ? +match[timeIndex] : 0;
    const minute = time ? +match[timeIndex + 1] : 0;
    const second = time && match[timeIndex + 2] ? +match[timeIndex + 2] : 0;
    if (hour > 23 || minute > 59 || second > 59) return undefined;
    return { parts: { year, month, day, hour, minute, second }, time };
}

/**
 * Reads a number typed with the separators of a locale, such as `1 234,5` in French or `1,234.5` in English. Returns undefined when the text is not
 * a number of the locale.
 * @group Functions
 */
export function parseLocaleNumber(text: string, locale: string | undefined): number | undefined {
    const { decimal, group } = numberSymbols(locale);
    let value = normalizeDigits(text.trim()).replace(/[\u2212]/g, '-');
    if (!value) return undefined;
    const spaceGroup = /^[\s\u00a0\u202f]$/.test(group);
    if (spaceGroup) value = value.replace(SPACES, ' ');
    const g = spaceGroup ? ' ' : escape(group);
    const d = escape(decimal);
    const pattern = new RegExp(`^([+-]?)(\\d{1,3}(?:${g}\\d{3})+|\\d+)?(?:${d}(\\d+))?(?:[eE]([+-]?\\d+))?$`);
    const match = pattern.exec(value);
    if (!match || (match[2] === undefined && match[3] === undefined)) return undefined;
    const integer = (match[2] ?? '0').split(spaceGroup ? ' ' : group).join('');
    const number = Number(`${match[1]}${integer}${match[3] ? '.' + match[3] : ''}${match[4] ? 'e' + match[4] : ''}`);
    return Number.isFinite(number) ? number : undefined;
}

/**
 * Reads a text typed in a cell: a formula (with the separators of the locale), a number of the locale, a percentage, `TRUE` or `FALSE`, a date, or a
 * text. A leading apostrophe keeps the rest as text, as in Excel.
 * @param text - The text typed.
 * @param locale - The locale of the numbers and the dates.
 * @param syntax - The syntax of the formulas, see `formulaSyntax`.
 * @group Functions
 */
export function parseSpreadsheetInput(text: string, locale: string | undefined, syntax: FormulaSyntax = CANONICAL_SYNTAX): SpreadsheetParsedInput {
    if (text === '') return { value: null };
    // the apostrophe of Excel makes a text of anything; it stays in the raw value when the text would otherwise be read as a formula
    if (text.startsWith("'")) return { value: quoteText(text.slice(1)) || null };
    if (text.startsWith('=') && text.length > 1) return { value: canonicalizeFormula(text, syntax) };
    const trimmed = text.trim();
    if (!trimmed) return { value: text };
    const upper = trimmed.toUpperCase();
    if (upper === 'TRUE' || upper === 'FALSE') return { value: upper === 'TRUE' };
    if (trimmed.endsWith('%')) {
        const number = parseLocaleNumber(trimmed.slice(0, -1), locale);
        if (number !== undefined) return { value: Number((number / 100).toPrecision(15)), format: 'percent' };
    }
    const number = parseLocaleNumber(trimmed, locale);
    if (number !== undefined) return { value: number };
    const date = parseDateInput(trimmed, locale);
    if (date) return { value: null, date: date.parts, format: date.time ? 'datetime' : 'date' };
    return { value: text };
}

/**
 * Writes a number for editing, with the decimal separator of the locale and no grouping, such as `1234,5` in French.
 * @group Functions
 */
export function formatEditNumber(value: number, locale: string | undefined): string {
    const text = numberToText(value);
    const { decimal } = numberSymbols(locale);
    return decimal === '.' ? text : text.replace('.', decimal);
}
