import type { DateAdapter } from '@exhaustive-ui/core/date';
import type { SpreadsheetCellInput, SpreadsheetColumnType } from '@exhaustive-ui/core/types/spreadsheet';
import { fromSerialDate } from './formula/dates';
import { formatEditNumber, localizeFormula, parseSpreadsheetInput } from './formula/locale';
import type { FormulaSyntax } from './formula/tokenizer';
import { SpreadsheetError, unquoteText } from './formula/values';
import type { EngineValue } from './formula/values';

/** Display type of a cell once its format, its column and its value are known: `general` shows the value as it is. */
export type DisplayType = SpreadsheetColumnType | 'general';

/** How a cell is displayed. */
export interface DisplayFormat {
    type: DisplayType;
    currency?: string;
    format?: Intl.NumberFormatOptions | Intl.DateTimeFormatOptions;
}

const DATE_OPTIONS: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
const DATETIME_OPTIONS: Intl.DateTimeFormatOptions = { ...DATE_OPTIONS, hour: '2-digit', minute: '2-digit' };

/** Formats the values of the cells with `Intl` and the DateAdapter, caching the formatters. */
export class SpreadsheetFormatter {
    private numberFormats = new Map<string, Intl.NumberFormat>();

    constructor(
        readonly locale: string | undefined,
        private readonly adapter: DateAdapter<any>,
        private readonly booleans: { true: string; false: string }
    ) {}

    private numberFormat(options: Intl.NumberFormatOptions): Intl.NumberFormat {
        const key = JSON.stringify(options);
        let format = this.numberFormats.get(key);
        if (!format) {
            try {
                format = new Intl.NumberFormat(this.locale, options);
            } catch {
                format = new Intl.NumberFormat(this.locale);
            }
            this.numberFormats.set(key, format);
        }
        return format;
    }

    /**
     * Text of a value.
     * @param spoken - Text for screen readers: currencies with their names, such as `12,400.00 US dollars`.
     */
    format(value: EngineValue, display: DisplayFormat, spoken = false): string {
        if (value === null) return '';
        if (value instanceof SpreadsheetError) return value.code;
        if (typeof value === 'boolean') return value ? this.booleans.true : this.booleans.false;
        if (typeof value === 'string') return value;
        const own = (display.format ?? {}) as Intl.NumberFormatOptions & Intl.DateTimeFormatOptions;
        switch (display.type) {
            case 'number':
                return this.numberFormat({ maximumFractionDigits: 2, ...(own as Intl.NumberFormatOptions) }).format(value);
            case 'currency':
                return this.numberFormat({ style: 'currency', currency: display.currency || 'USD', ...(own as Intl.NumberFormatOptions), ...(spoken ? { currencyDisplay: 'name' } : {}) }).format(value);
            case 'percent':
                return this.numberFormat({ style: 'percent', maximumFractionDigits: 2, ...(own as Intl.NumberFormatOptions) }).format(value);
            case 'date':
            case 'datetime':
                return this.formatDate(value, display.type === 'date' ? { ...DATE_OPTIONS, ...(own as Intl.DateTimeFormatOptions) } : { ...DATETIME_OPTIONS, ...(own as Intl.DateTimeFormatOptions) });
            case 'boolean':
                return value ? this.booleans.true : this.booleans.false;
        }
        return this.numberFormat({ maximumFractionDigits: 10, useGrouping: false, ...(own as Intl.NumberFormatOptions) }).format(value);
    }

    /** Text of a date serial number, through the DateAdapter so that the zone of the application applies. */
    formatDate(serial: number, options: Intl.DateTimeFormatOptions): string {
        if (!Number.isFinite(serial) || serial < 0 || serial > 2958465) return '#VALUE!';
        const parts = fromSerialDate(serial);
        try {
            return this.adapter.format(this.adapter.fromParts(parts), options, this.locale);
        } catch {
            return `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
        }
    }

    /** Text of a raw value in the editor: a formula with the separators of the locale, a number with its decimal separator, a date in ISO 8601. */
    editText(raw: SpreadsheetCellInput, value: EngineValue, type: DisplayType, syntax: FormulaSyntax): string {
        if (raw === null || raw === undefined || raw === '') return '';
        if (typeof raw === 'string') {
            if (raw.startsWith('=')) return localizeFormula(raw, syntax);
            // a text that typing would read as something else, with the locale, gets the apostrophe of Excel
            const parsed = parseSpreadsheetInput(raw, this.locale, syntax);
            const upper = raw.trim().toLocaleUpperCase(this.locale);
            const isBoolean = !!upper && (upper === this.booleans.true.toLocaleUpperCase(this.locale) || upper === this.booleans.false.toLocaleUpperCase(this.locale));
            if (parsed.date || isBoolean || typeof parsed.value !== 'string' || unquoteText(parsed.value) !== unquoteText(raw)) return `'${unquoteText(raw)}`;
            return raw;
        }
        if (typeof raw === 'boolean') return raw ? 'TRUE' : 'FALSE';
        if (typeof raw === 'number') {
            if (type === 'percent') return `${formatEditNumber(Number((raw * 100).toPrecision(15)), this.locale)}%`;
            if ((type === 'date' || type === 'datetime') && typeof value === 'number') return this.isoText(value, type === 'datetime');
            return formatEditNumber(raw, this.locale);
        }
        if (raw instanceof Date && typeof value === 'number') return this.isoText(value, value % 1 !== 0 || type === 'datetime');
        return String(raw);
    }

    private isoText(serial: number, time: boolean): string {
        const p = fromSerialDate(serial);
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${String(p.year).padStart(4, '0')}-${pad(p.month)}-${pad(p.day)}${time ? ` ${pad(p.hour)}:${pad(p.minute)}` : ''}`;
    }
}
