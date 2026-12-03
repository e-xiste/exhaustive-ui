import type { AIAssistField, AIAssistFieldOption, AIAssistFieldType } from '@exhaustive-ui/core/types/aiassist';

/**
 * A value that cannot be written in a field.
 */
export const SMART_PASTE_INVALID = Symbol('invalid');

const TRUE_WORDS = ['true', 'yes', 'y', '1', 'on', 'checked', 'oui', 'si', 'sí', 'ja', 'sim'];
const FALSE_WORDS = ['false', 'no', 'n', '0', 'off', 'unchecked', 'non', 'nein', 'não', 'nao'];

/**
 * Reads a number written in any common way: 1234.5, 1,234.5, 1.234,5, 1 234,5, 12,5, $ 30.
 * @group Utils
 */
export function parseLooseNumber(value: unknown): number | null {
    if (typeof value === 'number') {
        return Number.isFinite(value) ? value : null;
    }
    if (typeof value !== 'string') {
        return null;
    }
    // the first number of the text, with its separators: "36 years", "1 234,50 €"
    const found = value.match(/[-+]?\d[\d\s\u00a0\u202f'.,]*/);
    if (!found) {
        return null;
    }
    let text = found[0].replace(/[\s\u00a0\u202f']/g, '').replace(/[.,]+$/, '');
    const comma = text.lastIndexOf(',');
    const dot = text.lastIndexOf('.');
    if (comma !== -1 && dot !== -1) {
        // the last separator is the decimal one
        text = comma > dot ? text.replace(/\./g, '').replace(',', '.') : text.replace(/,/g, '');
    } else if (comma !== -1) {
        const parts = text.split(',');
        text = parts.length === 2 && parts[1].length !== 3 ? parts.join('.') : parts.join('');
    } else if (dot !== -1 && text.split('.').length > 2) {
        text = text.replace(/\./g, '');
    }
    const number = Number(text);
    return Number.isFinite(number) ? number : null;
}

/**
 * Reads a date: an ISO 8601 date, with or without a time, or any date Date.parse understands. A date without a time is local.
 * @group Utils
 */
export function parseLooseDate(value: unknown): Date | null {
    if (value instanceof Date) {
        return isNaN(value.getTime()) ? null : value;
    }
    if (typeof value === 'number') {
        const date = new Date(value);
        return isNaN(date.getTime()) ? null : date;
    }
    if (typeof value !== 'string' || !value.trim()) {
        return null;
    }
    const iso = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (iso) {
        const date = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
        return date.getMonth() === Number(iso[2]) - 1 ? date : null;
    }
    const time = Date.parse(value);
    return isNaN(time) ? null : new Date(time);
}

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * A date as YYYY-MM-DD, in local time.
 * @group Utils
 */
export function toIsoDate(date: Date): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Whether a value counts as empty, so that a smart paste can fill it without overwriting anything.
 * @group Utils
 */
export function isEmptyValue(value: unknown, type: AIAssistFieldType): boolean {
    if (value === null || value === undefined || value === '') {
        return true;
    }
    if (Array.isArray(value)) {
        return value.length === 0;
    }
    return type === 'boolean' && value === false;
}

/**
 * Turns options given as plain values into options with a label and a value.
 * @group Utils
 */
export function normalizeOptions(options: unknown[] | null | undefined, optionLabel?: string, optionValue?: string): AIAssistFieldOption[] | undefined {
    if (!options?.length) {
        return undefined;
    }
    return options.map((option) => {
        if (option && typeof option === 'object') {
            const record = option as Record<string, unknown>;
            const value = optionValue ? record[optionValue] : 'value' in record ? record['value'] : option;
            const label = optionLabel ? record[optionLabel] : (record['label'] ?? record['name'] ?? value);
            return { label: String(label ?? ''), value };
        }
        return { label: String(option), value: option };
    });
}

const sameText = (a: unknown, b: unknown) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

function matchOption(value: unknown, options: AIAssistFieldOption[]): unknown {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
        // the model gave back an option object
        const record = value as Record<string, unknown>;
        value = record['value'] ?? record['label'] ?? value;
    }
    const exact = options.find((option) => option.value === value);
    if (exact) {
        return exact.value;
    }
    const loose = options.find((option) => (option.value !== null && typeof option.value !== 'object' && sameText(option.value, value)) || sameText(option.label, value));
    return loose ? loose.value : SMART_PASTE_INVALID;
}

/**
 * Converts a value of the answer to the type of a field: numbers and dates written in words of the text, yes and no for booleans, an option by its value or its label. Returns SMART_PASTE_INVALID when it cannot be converted.
 * @param value - Value given by the model.
 * @param field - The field.
 * @param current - Current value of the field, whose type wins: a Date stays a Date, a date string stays a string.
 * @param dateFormat - Whether a date is written as a Date or as a YYYY-MM-DD string; read from the current value when not given.
 * @group Utils
 */
export function coerceFieldValue(value: unknown, field: AIAssistField, current: unknown, dateFormat?: 'date' | 'string'): unknown {
    if (value === null || value === undefined || (typeof value === 'string' && !value.trim())) {
        return SMART_PASTE_INVALID;
    }
    if (field.multiple || field.type === 'array') {
        const items = Array.isArray(value) ? value : typeof value === 'string' ? value.split(/[,;\n]/) : [value];
        const single: AIAssistField = { ...field, multiple: false, type: field.type === 'array' ? 'string' : field.type };
        const converted = items.map((item) => coerceFieldValue(item, single, undefined, dateFormat)).filter((item) => item !== SMART_PASTE_INVALID);
        return converted.length ? converted : SMART_PASTE_INVALID;
    }
    if (Array.isArray(value)) {
        value = value[0];
    }
    if (field.options?.length) {
        return matchOption(value, field.options);
    }
    switch (field.type) {
        case 'number': {
            const number = parseLooseNumber(value);
            return number === null ? SMART_PASTE_INVALID : number;
        }
        case 'boolean': {
            if (typeof value === 'boolean') {
                return value;
            }
            const word = String(value).trim().toLowerCase();
            return TRUE_WORDS.includes(word) ? true : FALSE_WORDS.includes(word) ? false : SMART_PASTE_INVALID;
        }
        case 'date': {
            const date = parseLooseDate(value);
            if (!date) {
                return SMART_PASTE_INVALID;
            }
            const asString = dateFormat ? dateFormat === 'string' : typeof current === 'string';
            return asString ? toIsoDate(date) : date;
        }
        default:
            if (typeof value === 'object') {
                return SMART_PASTE_INVALID;
            }
            return String(value).trim();
    }
}

/**
 * A readable label from a field name: `firstName` and `first_name` give "First name".
 * @group Utils
 */
export function humanizeName(name: string): string {
    const last = name.split('.').pop() ?? name;
    const words = last
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .replace(/[_-]+/g, ' ')
        .trim()
        .toLowerCase();
    return words.charAt(0).toUpperCase() + words.slice(1);
}

const cleanLabel = (text: string | null | undefined) =>
    (text ?? '')
        .replace(/\s+/g, ' ')
        .replace(/\s*[*:]\s*$/, '')
        .trim();

const textOfIds = (doc: Document, ids: string | null) =>
    cleanLabel(
        (ids ?? '')
            .split(/\s+/)
            .map((id) => (id ? doc.getElementById(id)?.textContent : ''))
            .join(' ')
    );

const FOCUSABLE = 'input:not([type="hidden"]), select, textarea, [role="combobox"], [role="listbox"], [role="radiogroup"], [role="spinbutton"], [role="switch"], [role="checkbox"], [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

/**
 * The element that holds the value of a control: the control itself when it is a native field, or the first field inside a component.
 * @group Utils
 */
export function controlElementOf(host: HTMLElement): HTMLElement {
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(host.tagName)) {
        return host;
    }
    return host.querySelector<HTMLElement>(FOCUSABLE) ?? host;
}

/**
 * The label of a control as the user reads it: its label element, aria-labelledby, aria-label, an enclosing label, then its placeholder.
 * @group Utils
 */
export function labelOfElement(host: HTMLElement): string {
    const doc = host.ownerDocument;
    const element = controlElementOf(host);
    const labels = (element as HTMLInputElement).labels;
    if (labels?.length) {
        const text = cleanLabel(Array.from(labels, (label) => label.textContent).join(' '));
        if (text) return text;
    }
    for (const candidate of [element, host]) {
        const byIds = textOfIds(doc, candidate.getAttribute('aria-labelledby'));
        if (byIds) return byIds;
        if (candidate.id) {
            const label = doc.querySelector(`label[for="${CSS.escape(candidate.id)}"]`);
            const text = cleanLabel(label?.textContent);
            if (text) return text;
        }
        const aria = cleanLabel(candidate.getAttribute('aria-label'));
        if (aria) return aria;
    }
    const enclosing = cleanLabel(host.closest('label')?.textContent);
    if (enclosing) return enclosing;
    return cleanLabel(element.getAttribute('placeholder'));
}

/**
 * Type of a control read from its element: input types, checkboxes and switches, number and date pickers.
 * @group Utils
 */
export function typeOfElement(host: HTMLElement): AIAssistFieldType | null {
    const element = controlElementOf(host);
    const tag = host.tagName.toLowerCase();
    if (/checkbox|toggleswitch|toggle-switch|inputswitch/.test(tag)) return 'boolean';
    if (/inputnumber|input-number|knob|slider|rating/.test(tag)) return 'number';
    if (/datepicker|date-picker|calendar/.test(tag)) return 'date';
    if (element.tagName === 'INPUT') {
        const type = (element as HTMLInputElement).type;
        if (type === 'number' || type === 'range') return 'number';
        if (type === 'checkbox') return 'boolean';
        if (type === 'date' || type === 'datetime-local') return 'date';
        if (type === 'email' || type === 'tel' || type === 'url') return type;
    }
    return null;
}

/**
 * Options of a native select.
 * @group Utils
 */
export function optionsOfElement(host: HTMLElement): AIAssistFieldOption[] | undefined {
    const element = controlElementOf(host);
    if (element.tagName !== 'SELECT') {
        return undefined;
    }
    const options = Array.from((element as HTMLSelectElement).options)
        .filter((option) => option.value !== '')
        .map((option) => ({ label: cleanLabel(option.textContent), value: option.value }));
    return options.length ? options : undefined;
}

/**
 * Type of a value: number, boolean, date or array, string otherwise.
 * @group Utils
 */
export function typeOfValue(value: unknown): AIAssistFieldType {
    if (typeof value === 'number') return 'number';
    if (typeof value === 'boolean') return 'boolean';
    if (value instanceof Date) return 'date';
    if (Array.isArray(value)) return 'array';
    return 'string';
}

/**
 * Instructions of a smart paste request.
 */
export function smartPasteInstructions(): string {
    return [
        'You fill in a form from a text the user pasted, such as an email, a signature, an invoice or notes.',
        'The context gives the fields of the form: their name, label, type, description and allowed values.',
        'Answer with a JSON object only, without Markdown: its keys are field names, its values are what the text says for each field.',
        'Leave out the fields the text does not give: never guess or invent a value.',
        'Use numbers for number fields, true or false for boolean fields, YYYY-MM-DD for date fields (resolve relative dates with the date of today), an array for array fields, and only one of the allowed values when a field has options.'
    ].join('\n');
}
