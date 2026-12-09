import { InjectionToken, Provider } from '@angular/core';
import { formatMessage } from '@exhaustive-ui/core/config';
import type { FormFieldErrorItem, FormFieldErrorContext, FormFieldLabels, FormFieldMessage, FormFieldMessages } from '@exhaustive-ui/core/types/formfield';

/**
 * Default texts of FormField.
 * @group Constants
 */
export const FORMFIELD_DEFAULT_LABELS: FormFieldLabels = {
    required: 'required',
    optional: 'optional',
    characterLimit: '{max, plural, one {Up to # character} other {Up to # characters}}',
    charactersRemaining: '{remaining, plural, one {# character remaining} other {# characters remaining}}',
    charactersOver: '{over, plural, one {# character too many} other {# characters too many}}'
};

/**
 * Default English messages of the validation errors of Angular forms, Reactive, template-driven and Signal Forms. `invalid` is used for unknown keys.
 * The messages are ICU messages: `{requiredLength, plural, one {...} other {...}}` picks the form for the count, and plain `{param}` placeholders still work.
 * @group Constants
 */
export const FORMFIELD_DEFAULT_MESSAGES: Readonly<Record<string, string>> = {
    required: 'This field is required.',
    requiredtrue: 'This field is required.',
    email: 'Enter a valid email address.',
    minlength: '{requiredLength, plural, one {Enter at least # character.} other {Enter at least # characters.}}',
    maxlength: '{requiredLength, plural, one {Enter no more than # character.} other {Enter no more than # characters.}}',
    min: 'Enter a value of {min} or more.',
    max: 'Enter a value of {max} or less.',
    mindate: 'Enter a date on or after {minDate}.',
    maxdate: 'Enter a date on or before {maxDate}.',
    pattern: 'Enter a value in the expected format.',
    parse: 'Enter a valid value.',
    invalid: 'This value is not valid.'
};

/**
 * Messages of the validation errors, by key, for every FormField below the injector that provides them.
 * @group Constants
 */
export const FORM_FIELD_MESSAGES = new InjectionToken<FormFieldMessages>('FORM_FIELD_MESSAGES');

/**
 * Provides the messages of the validation errors to every FormField below, by key: `required`, `email`, `minlength` (also used for the `minLength` errors of Signal Forms)... A message is a text with `{param}` placeholders or a function; pass a factory to inject a translation service.
 *
 * ```ts
 * providers: [provideFormFieldMessages({ required: 'Required.', minlength: 'At least {requiredLength} characters.' })]
 * ```
 * @group Functions
 */
export function provideFormFieldMessages(messages: FormFieldMessages | (() => FormFieldMessages)): Provider {
    return typeof messages === 'function' ? { provide: FORM_FIELD_MESSAGES, useFactory: messages } : { provide: FORM_FIELD_MESSAGES, useValue: messages };
}

/**
 * Formats the dates of the messages, such as the one of a `mindate` error.
 */
export type FormFieldDateFormatter = (date: Date) => string;

/**
 * Fills the placeholders of a text with `formatMessage`: `{name}` placeholders, and ICU plurals such as `{requiredLength, plural, one {# character} other {# characters}}` chosen for the locale.
 * Dates are formatted by `formatDate`, by default for the locale of the browser, and patterns are written as their source.
 */
export function interpolate(text: string, params: Record<string, unknown>, formatDate?: FormFieldDateFormatter, locale = 'en'): string {
    const values: Record<string, unknown> = {};
    for (const [name, value] of Object.entries(params)) {
        values[name] = value instanceof Date ? (formatDate ? formatDate(value) : value.toLocaleDateString()) : value instanceof RegExp ? value.source : value;
    }
    return formatMessage(text, values, locale);
}

/**
 * Finds the message of a key in a map, as it is then in lower case.
 */
export function lookupMessage(messages: Record<string, FormFieldMessage> | null | undefined, key: string): FormFieldMessage | undefined {
    if (!messages) {
        return undefined;
    }
    return messages[key] ?? messages[key.toLowerCase()];
}

/**
 * Turns a message into a text.
 */
export function renderMessage(message: FormFieldMessage, context: FormFieldErrorContext, formatDate?: FormFieldDateFormatter, locale?: string): string {
    const text = typeof message === 'function' ? message(context) : message;
    return interpolate(text ?? '', { label: context.label, ...context.params }, formatDate, locale);
}

/** Properties of a Signal Forms error that are not parameters. */
const SIGNAL_ERROR_INTERNALS = new Set(['kind', 'message', 'fieldTree', 'formField']);

/**
 * An error read from a form, before its message is resolved: `message` is the text given by the validator, if any.
 */
export interface RawFormFieldError {
    key: string;
    params: Record<string, unknown>;
    message?: string;
}

/**
 * Reads the errors of an AbstractControl: `{ minlength: { requiredLength, actualLength } }`. A string value is the message itself.
 */
export function readControlErrors(errors: Record<string, unknown> | null | undefined): RawFormFieldError[] {
    if (!errors) {
        return [];
    }
    return Object.keys(errors).map((key) => {
        const value = errors[key];
        if (typeof value === 'string') {
            return { key, params: {}, message: value };
        }
        const params = value && typeof value === 'object' ? { ...(value as Record<string, unknown>) } : {};
        const message = typeof params['message'] === 'string' ? (params['message'] as string) : undefined;
        return { key, params, message };
    });
}

/**
 * Reads the errors of a Signal Forms field, `{ kind: 'minLength', minLength: 3, message? }`, and adds the parameter names of Reactive forms so the same messages work for both.
 */
export function readSignalErrors(errors: readonly { kind: string; message?: string }[] | null | undefined): RawFormFieldError[] {
    if (!errors) {
        return [];
    }
    return errors.map((error) => {
        const params: Record<string, unknown> = {};
        for (const name of Object.keys(error)) {
            if (!SIGNAL_ERROR_INTERNALS.has(name)) {
                params[name] = (error as unknown as Record<string, unknown>)[name];
            }
        }
        if (error.kind === 'minLength' && params['requiredLength'] === undefined) {
            params['requiredLength'] = params['minLength'];
        }
        if (error.kind === 'maxLength' && params['requiredLength'] === undefined) {
            params['requiredLength'] = params['maxLength'];
        }
        if (error.kind === 'pattern' && params['requiredPattern'] === undefined && params['pattern'] instanceof RegExp) {
            params['requiredPattern'] = (params['pattern'] as RegExp).source;
        }
        return { key: error.kind, params, message: error.message || undefined };
    });
}

/**
 * Resolves the message of an error, with the plural rules of the locale, by order of precedence: the `errorMessages` of the field, the text given by the validator, the provided messages, the translation, the English defaults.
 */
export function resolveError(
    raw: RawFormFieldError,
    sources: { field?: FormFieldMessages | null; provided?: FormFieldMessages | null; translation?: Record<string, string> | null },
    label: string | undefined,
    formatDate?: FormFieldDateFormatter,
    locale?: string
): FormFieldErrorItem {
    const context: FormFieldErrorContext = { key: raw.key, params: raw.params, label };
    const fieldMessage = lookupMessage(sources.field, raw.key);
    let message: string;
    if (fieldMessage !== undefined) {
        message = renderMessage(fieldMessage, context, formatDate, locale);
    } else if (raw.message) {
        message = interpolate(raw.message, { label, ...raw.params }, formatDate, locale);
    } else {
        const fallback =
            lookupMessage(sources.provided, raw.key) ??
            lookupMessage(sources.translation, raw.key) ??
            lookupMessage(FORMFIELD_DEFAULT_MESSAGES, raw.key) ??
            lookupMessage(sources.provided, 'invalid') ??
            lookupMessage(sources.translation, 'invalid') ??
            FORMFIELD_DEFAULT_MESSAGES['invalid'];
        message = renderMessage(fallback, context, formatDate, locale);
    }
    return { key: raw.key, message, params: raw.params };
}
