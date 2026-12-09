import { InjectionToken, Provider } from '@angular/core';
import { filterBuilderCount, filterBuilderIsGroup, filterBuilderToPredicate } from '@exhaustive-ui/core/filterbuilder';
import type { FilterBuilderField, FilterBuilderFieldType, FilterBuilderFilter, FilterBuilderOptions } from '@exhaustive-ui/core/types/filterbuilder';
import type {
    FormRendererLabels,
    FormRendererLoaderFn,
    FormRendererValidatorFn,
    FormRendererValue,
    FormSchema,
    FormSchemaCondition,
    FormSchemaField,
    FormSchemaOption,
    FormSchemaOptionsSource,
    FormSchemaSection,
    FormSchemaStep
} from '@exhaustive-ui/core/types/formrenderer';

/**
 * Version of the schema format read and written by FormRenderer and FormBuilder.
 * @group Constants
 */
export const FORM_SCHEMA_VERSION = 1 as const;

/**
 * Default texts of FormRenderer.
 * @group Constants
 */
export const FORMRENDERER_DEFAULT_LABELS: FormRendererLabels = {
    submit: 'Submit',
    reset: 'Reset',
    previous: 'Back',
    next: 'Next',
    stepsLabel: 'Steps',
    stepMessage: 'Step {0} of {1}: {2}',
    errorSummaryTitle: 'There is a problem',
    errorsMessage: '{count, plural, one {# field needs your attention.} other {# fields need your attention.}}',
    addItem: 'Add {0}',
    removeItem: 'Remove {0}',
    itemLabel: '{1} {0}',
    itemAddedMessage: '{0} added',
    itemRemovedMessage: '{0} removed',
    loading: 'Loading',
    resetMessage: 'The form was reset'
};

/**
 * Default English messages of the errors added by FormRenderer, by key; the translation (`formErrors`), `provideFormFieldMessages` and the `messages` of a field replace them.
 * @group Constants
 */
export const FORMRENDERER_DEFAULT_MESSAGES: Readonly<Record<string, string>> = {
    equals: 'This value must match {fieldLabel}.',
    minitems: 'Choose at least {min}.',
    maxitems: 'Choose no more than {max}.'
};

/**
 * Custom validators of every FormRenderer below the injector that provides them, by name.
 * @group Constants
 */
export const FORM_RENDERER_VALIDATORS = new InjectionToken<Record<string, FormRendererValidatorFn>>('FORM_RENDERER_VALIDATORS');

/**
 * Options loaders of every FormRenderer below the injector that provides them, by name.
 * @group Constants
 */
export const FORM_RENDERER_LOADERS = new InjectionToken<Record<string, FormRendererLoaderFn>>('FORM_RENDERER_LOADERS');

/**
 * Registers custom validators by name, used by the `validators` of the fields: `providers: [provideFormRendererValidators({ siret: (value) => (isSiret(value) ? null : 'Enter a valid SIRET number.') })]`.
 * Pass a factory to inject services.
 * @group Functions
 */
export function provideFormRendererValidators(validators: Record<string, FormRendererValidatorFn> | (() => Record<string, FormRendererValidatorFn>)): Provider {
    return typeof validators === 'function' ? { provide: FORM_RENDERER_VALIDATORS, useFactory: validators } : { provide: FORM_RENDERER_VALIDATORS, useValue: validators };
}

/**
 * Registers options loaders by name, used by the fields whose `options` is `{ loader: 'name' }`. Pass a factory to inject services, such as HttpClient.
 * @group Functions
 */
export function provideFormRendererLoaders(loaders: Record<string, FormRendererLoaderFn> | (() => Record<string, FormRendererLoaderFn>)): Provider {
    return typeof loaders === 'function' ? { provide: FORM_RENDERER_LOADERS, useFactory: loaders } : { provide: FORM_RENDERER_LOADERS, useValue: loaders };
}

/** The built-in field types whose value is a text. */
const TEXT_TYPES = new Set(['text', 'email', 'password', 'textarea', 'color', 'otp', 'phone']);

/** The built-in field types whose value is a number. */
const NUMBER_TYPES = new Set(['number', 'rating', 'slider']);

/** The built-in field types whose value is a date. */
const DATE_TYPES = new Set(['date', 'time']);

/** The built-in field types whose value is a boolean. */
const BOOLEAN_TYPES = new Set(['checkbox', 'toggle']);

/** The built-in field types whose value is a list. */
const LIST_TYPES = new Set(['multiselect', 'daterange', 'file', 'array']);

/**
 * The built-in field types.
 * @group Constants
 */
export const FORM_SCHEMA_FIELD_TYPES: readonly string[] = [
    'text',
    'email',
    'password',
    'number',
    'textarea',
    'select',
    'multiselect',
    'radio',
    'checkbox',
    'toggle',
    'date',
    'daterange',
    'time',
    'color',
    'rating',
    'slider',
    'otp',
    'phone',
    'file',
    'group',
    'array'
];

/**
 * Whether a field type takes options.
 * @group Utilities
 */
export function formSchemaHasOptions(type: string | null | undefined): boolean {
    return type === 'select' || type === 'multiselect' || type === 'radio';
}

/**
 * Whether a field type holds sub-fields.
 * @group Utilities
 */
export function formSchemaIsContainer(type: string | null | undefined): boolean {
    return type === 'group' || type === 'array';
}

/**
 * The type of a field for the conditions, as a FilterBuilder field type.
 * @group Utilities
 */
export function formSchemaConditionType(field: FormSchemaField): FilterBuilderFieldType {
    if (NUMBER_TYPES.has(field.type)) return 'number';
    if (DATE_TYPES.has(field.type)) return 'date';
    if (BOOLEAN_TYPES.has(field.type)) return 'boolean';
    if (field.type === 'select' || field.type === 'radio') return 'select';
    if (field.type === 'multiselect') return 'multiselect';
    return 'text';
}

/**
 * The steps of a schema, whatever its layout: `steps` as they are, `sections` in one step, `fields` in one section of one step.
 * @group Utilities
 */
export function formSchemaSteps(schema: FormSchema | null | undefined): FormSchemaStep[] {
    if (!schema) return [];
    if (schema.steps?.length) return schema.steps.map((step) => ({ ...step, sections: step.sections ?? [] }));
    if (schema.sections?.length) return [{ id: 'step', title: schema.title ?? '', sections: schema.sections }];
    return [{ id: 'step', title: schema.title ?? '', sections: [{ id: 'section', fields: schema.fields ?? [] }] }];
}

/**
 * The fields at the root of the form value, in the order of the layout: the fields of every section of every step.
 * @group Utilities
 */
export function formSchemaFields(schema: FormSchema | null | undefined): FormSchemaField[] {
    return formSchemaSteps(schema).flatMap((step) => step.sections.flatMap((section) => section.fields ?? []));
}

/**
 * Calls a function for every field, sub-fields included, with its path in the form value; the items of a repeatable group are written `key.*`.
 * @group Utilities
 */
export function formSchemaWalk(fields: FormSchemaField[] | null | undefined, visit: (field: FormSchemaField, path: string, parent: FormSchemaField | null) => void, prefix = '', parent: FormSchemaField | null = null) {
    for (const field of fields ?? []) {
        const path = prefix + field.key;
        visit(field, path, parent);
        if (formSchemaIsContainer(field.type)) {
            formSchemaWalk(field.fields, visit, path + (field.type === 'array' ? '.*.' : '.'), field);
        }
    }
}

/**
 * The static options of a field, as objects with a label and a value; none for options loaded by a loader.
 * @group Utilities
 */
export function formSchemaOptions(field: FormSchemaField | null | undefined): FormSchemaOption[] {
    const options = field?.options;
    if (!Array.isArray(options)) return [];
    return normalizeOptions(options);
}

/**
 * Turns plain values into options with a label and a value.
 * @group Utilities
 */
export function normalizeOptions(options: unknown[] | null | undefined): FormSchemaOption[] {
    return (options ?? []).map((option) => (option !== null && typeof option === 'object' ? (option as FormSchemaOption) : { label: String(option), value: option }));
}

/**
 * The options source of a field whose options are loaded, if any.
 * @group Utilities
 */
export function formSchemaOptionsSource(field: FormSchemaField | null | undefined): FormSchemaOptionsSource | null {
    const options = field?.options;
    return options && !Array.isArray(options) && typeof options === 'object' && typeof options.loader === 'string' ? options : null;
}

/**
 * The fields a condition can test, for FilterBuilder and the evaluation of the conditions: every field that has a value, with its path as name. The sub-fields of a repeatable group are named by their key, as they are tested inside their item.
 * @group Utilities
 */
export function formSchemaConditionFields(schema: FormSchema | null | undefined): FilterBuilderField[] {
    const result: FilterBuilderField[] = [];
    const names = new Set<string>();
    formSchemaWalk(formSchemaFields(schema), (field, path) => {
        if (formSchemaIsContainer(field.type)) return;
        const name = path.includes('.*.') ? path.slice(path.lastIndexOf('.*.') + 3) : path;
        if (names.has(name)) return;
        names.add(name);
        const options = formSchemaOptions(field);
        result.push({ name, label: field.label || field.key, type: formSchemaConditionType(field), ...(options.length ? { options } : {}) });
    });
    return result;
}

/**
 * Whether a condition has at least one complete rule.
 * @group Utilities
 */
export function formSchemaHasCondition(condition: FormSchemaCondition | null | undefined): boolean {
    return filterBuilderIsGroup(condition) && filterBuilderCount(condition) > 0;
}

/**
 * Evaluates a condition on a scope, the form value merged with the values of the group or item of the field. A condition with no complete rule gives `fallback`.
 * @param options - Options of the predicate, such as the `dateAdapter` that compares the dates by calendar day in its display zone.
 * @group Utilities
 */
export function formSchemaEvaluate(condition: FormSchemaCondition | null | undefined, scope: FormRendererValue, fields?: FilterBuilderField[] | null, fallback = true, options?: FilterBuilderOptions): boolean {
    if (!formSchemaHasCondition(condition)) return fallback;
    return filterBuilderToPredicate(condition, fields, options)(scope);
}

/**
 * The keys a condition tests.
 * @group Utilities
 */
export function formSchemaConditionKeys(condition: FormSchemaCondition | null | undefined): string[] {
    const keys: string[] = [];
    const visit = (filter: FilterBuilderFilter) => {
        if (filterBuilderIsGroup(filter)) filter.filters.forEach(visit);
        else if (filter.field && !keys.includes(filter.field)) keys.push(filter.field);
    };
    if (filterBuilderIsGroup(condition)) visit(condition);
    return keys;
}

/**
 * Reads a `YYYY-MM-DD` string, an ISO date or a timestamp as a Date; other values are returned as they are.
 * @group Utilities
 */
export function formSchemaToDate(value: unknown): unknown {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [year, month, day] = value.split('-').map(Number);
        return new Date(year, month - 1, day);
    }
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
        const date = new Date(value);
        return isNaN(date.getTime()) ? value : date;
    }
    return value;
}

/**
 * The value of a field with no value: `false` for a checkbox and a toggle, an empty array for the list types, `null` otherwise.
 * @group Utilities
 */
export function formSchemaEmptyValue(field: FormSchemaField): any {
    if (BOOLEAN_TYPES.has(field.type)) return false;
    if (LIST_TYPES.has(field.type)) return field.type === 'daterange' ? null : [];
    if (TEXT_TYPES.has(field.type)) return null;
    return null;
}

/**
 * The initial value of a field: its `default`, read as a date for the date fields, or its empty value.
 * @group Utilities
 */
export function formSchemaInitialValue(field: FormSchemaField): any {
    if (field.default === undefined) return formSchemaEmptyValue(field);
    if (DATE_TYPES.has(field.type)) return formSchemaToDate(field.default);
    if (field.type === 'daterange' && Array.isArray(field.default)) return field.default.map(formSchemaToDate);
    return structuredCloneSafe(field.default);
}

/**
 * The value of a form with the defaults of its fields.
 * @group Utilities
 */
export function formSchemaDefaultValue(schema: FormSchema | null | undefined): FormRendererValue {
    const build = (fields: FormSchemaField[] | undefined): FormRendererValue => {
        const value: FormRendererValue = {};
        for (const field of fields ?? []) {
            if (field.type === 'group') value[field.key] = build(field.fields);
            else if (field.type === 'array') value[field.key] = Array.isArray(field.default) ? field.default.map(() => build(field.fields)) : Array.from({ length: Math.max(0, field.minItems ?? 0) }, () => build(field.fields));
            else value[field.key] = formSchemaInitialValue(field);
        }
        return value;
    };
    return build(formSchemaFields(schema));
}

function structuredCloneSafe<T>(value: T): T {
    if (value === null || typeof value !== 'object') return value;
    try {
        return JSON.parse(JSON.stringify(value));
    } catch {
        return value;
    }
}

/**
 * A problem found in a schema by `formSchemaValidate`.
 * @group Interface
 */
export interface FormSchemaProblem {
    /**
     * Path of the field, section or step, such as `steps.0.sections.1.fields.2`.
     */
    path: string;
    /**
     * What is wrong, in English.
     */
    message: string;
}

/**
 * Checks a schema read from JSON: the version, the steps, sections and fields, keys that are missing or used twice among siblings, and conditions or `equals` that name an unknown field. An empty list means the schema can be rendered.
 * @group Utilities
 */
export function formSchemaValidate(schema: unknown): FormSchemaProblem[] {
    const problems: FormSchemaProblem[] = [];
    if (!schema || typeof schema !== 'object' || Array.isArray(schema)) {
        return [{ path: '', message: 'The schema must be an object.' }];
    }
    const value = schema as FormSchema;
    if (value.version !== FORM_SCHEMA_VERSION) {
        problems.push({ path: 'version', message: `The version must be ${FORM_SCHEMA_VERSION}.` });
    }
    const checkFields = (fields: unknown, path: string) => {
        if (!Array.isArray(fields)) {
            problems.push({ path, message: 'The fields must be an array.' });
            return;
        }
        const keys = new Set<string>();
        fields.forEach((field: FormSchemaField, index) => {
            const at = `${path}.${index}`;
            if (!field || typeof field !== 'object') {
                problems.push({ path: at, message: 'A field must be an object.' });
                return;
            }
            if (typeof field.key !== 'string' || !field.key.trim()) problems.push({ path: at, message: 'A field needs a key.' });
            else if (keys.has(field.key)) problems.push({ path: at, message: `The key "${field.key}" is used twice.` });
            else if (/[.*\s]/.test(field.key)) problems.push({ path: at, message: `The key "${field.key}" cannot hold dots, stars or spaces.` });
            keys.add(field.key);
            if (typeof field.type !== 'string' || !field.type) problems.push({ path: at, message: 'A field needs a type.' });
            if (formSchemaIsContainer(field.type)) checkFields(field.fields ?? [], `${at}.fields`);
        });
    };
    const checkSections = (sections: unknown, path: string) => {
        if (!Array.isArray(sections)) {
            problems.push({ path, message: 'The sections must be an array.' });
            return;
        }
        sections.forEach((section: FormSchemaSection, index) => {
            if (!section || typeof section !== 'object') problems.push({ path: `${path}.${index}`, message: 'A section must be an object.' });
            else checkFields(section.fields ?? [], `${path}.${index}.fields`);
        });
    };
    if (value.steps !== undefined) {
        if (!Array.isArray(value.steps)) problems.push({ path: 'steps', message: 'The steps must be an array.' });
        else value.steps.forEach((step, index) => (step && typeof step === 'object' ? checkSections(step.sections ?? [], `steps.${index}.sections`) : problems.push({ path: `steps.${index}`, message: 'A step must be an object.' })));
    } else if (value.sections !== undefined) {
        checkSections(value.sections, 'sections');
    } else if (value.fields !== undefined) {
        checkFields(value.fields, 'fields');
    }
    if (problems.length) return problems;

    // the root keys are unique across the sections and the steps, as they share the form value
    const rootKeys = new Set<string>();
    for (const field of formSchemaFields(value)) {
        if (rootKeys.has(field.key)) problems.push({ path: field.key, message: `The key "${field.key}" is used twice.` });
        rootKeys.add(field.key);
    }
    const known = new Set(formSchemaConditionFields(value).map((field) => field.name));
    formSchemaWalk(formSchemaFields(value), (field, path) => {
        for (const name of ['visibleWhen', 'disabledWhen', 'requiredWhen'] as const) {
            for (const key of formSchemaConditionKeys(field[name])) {
                if (!known.has(key)) problems.push({ path, message: `The ${name} condition of "${path}" tests the unknown field "${key}".` });
            }
        }
        if (field.equals && !known.has(field.equals)) problems.push({ path, message: `"${path}" must equal the unknown field "${field.equals}".` });
    });
    return problems;
}

/**
 * Replaces the `{0}`, `{1}`... placeholders of a text.
 */
export function formRendererFormat(text: string, ...values: unknown[]): string {
    return text.replace(/\{(\d+)\}/g, (match, index: string) => (values[Number(index)] !== undefined ? String(values[Number(index)]) : match));
}
