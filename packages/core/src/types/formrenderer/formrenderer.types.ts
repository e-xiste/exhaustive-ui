import type { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { ButtonPassThrough } from '@exhaustive-ui/core/types/button';
import type { FilterBuilderExpression } from '@exhaustive-ui/core/types/filterbuilder';
import type { FormFieldPassThrough } from '@exhaustive-ui/core/types/formfield';
import type { StepperPassThrough } from '@exhaustive-ui/core/types/stepper';
import type { Observable } from 'rxjs';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link FormRenderer.pt}
 * @group Interface
 */
export interface FormRendererPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the form element, or the element that replaces it when the renderer is embedded.
     */
    form?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the title of the form.
     */
    title?: PassThroughOption<HTMLHeadingElement, I>;
    /**
     * Used to pass attributes to the description of the form.
     */
    description?: PassThroughOption<HTMLParagraphElement, I>;
    /**
     * Used to pass attributes to the error summary.
     */
    errorSummary?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the title of the error summary.
     */
    errorSummaryTitle?: PassThroughOption<HTMLHeadingElement, I>;
    /**
     * Used to pass attributes to the list of the error summary.
     */
    errorSummaryList?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to the Stepper of a multi-step form.
     * @see {@link StepperPassThrough}
     */
    pcStepper?: StepperPassThrough;
    /**
     * Used to pass attributes to the fieldset of each section.
     */
    section?: PassThroughOption<HTMLFieldSetElement, I>;
    /**
     * Used to pass attributes to the legend of each section, group and repeatable group.
     */
    legend?: PassThroughOption<HTMLLegendElement, I>;
    /**
     * Used to pass attributes to the description of each section.
     */
    sectionDescription?: PassThroughOption<HTMLParagraphElement, I>;
    /**
     * Used to pass attributes to the grid of fields of each section and group.
     */
    grid?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the cell of each field in the grid.
     */
    field?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the FormField of each field.
     * @see {@link FormFieldPassThrough}
     */
    pcFormField?: FormFieldPassThrough;
    /**
     * Used to pass attributes to the fieldset of each group and repeatable group.
     */
    group?: PassThroughOption<HTMLFieldSetElement, I>;
    /**
     * Used to pass attributes to the fieldset of each item of a repeatable group.
     */
    arrayItem?: PassThroughOption<HTMLFieldSetElement, I>;
    /**
     * Used to pass attributes to the error message of a repeatable group.
     */
    groupError?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the buttons that add and remove the items of a repeatable group.
     * @see {@link ButtonPassThrough}
     */
    arrayButton?: ButtonPassThrough;
    /**
     * Used to pass attributes to the container of the buttons of the form.
     */
    actions?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the buttons of the form: submit, reset, back and next.
     * @see {@link ButtonPassThrough}
     */
    actionButton?: ButtonPassThrough;
    /**
     * Used to pass attributes to the live region.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in FormRenderer.
 * @see {@link FormRendererPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type FormRendererPassThrough<I = unknown> = PassThrough<I, FormRendererPassThroughOptions<I>>;

/**
 * The built-in field types of a form schema. Any other name is a custom type, rendered by a `pFormRendererField` template.
 * - `text`, `email`, `password`: an InputText, with an email validator for `email` and a Password for `password`.
 * - `number`: an InputNumber.
 * - `textarea`: a Textarea.
 * - `select`, `multiselect`, `radio`: a Select, a MultiSelect, a group of RadioButtons, fed by the `options`.
 * - `checkbox`, `toggle`: a binary Checkbox, a ToggleSwitch, with the label beside them.
 * - `date`, `daterange`, `time`: a DatePicker, in range selection with presets for `daterange` and with timeOnly for `time`.
 * - `color`: a ColorPicker. `rating`: a Rating. `slider`: a Slider. `otp`: an InputOtp. `phone`: a PhoneInput. `file`: a FileInput.
 * - `group`: a fieldset of sub-fields, whose value is an object.
 * - `array`: a repeatable group, a list of items made of the sub-fields with add and remove buttons, whose value is an array of objects.
 * @group Types
 */
export type FormSchemaFieldType =
    'text' | 'email' | 'password' | 'number' | 'textarea' | 'select' | 'multiselect' | 'radio' | 'checkbox' | 'toggle' | 'date' | 'daterange' | 'time' | 'color' | 'rating' | 'slider' | 'otp' | 'phone' | 'file' | 'group' | 'array';

/**
 * An option of a select, multiselect or radio field.
 * @group Interface
 */
export interface FormSchemaOption {
    /**
     * Text of the option.
     */
    label: string;
    /**
     * Value of the option, written in the form value.
     */
    value: any;
    /**
     * Whether the option cannot be picked.
     */
    disabled?: boolean;
}

/**
 * Options loaded by a named loader, registered with `provideFormRendererLoaders` or the `loaders` input.
 * @group Interface
 */
export interface FormSchemaOptionsSource {
    /**
     * Name of the loader.
     */
    loader: string;
    /**
     * Keys of the fields the options depend on: the loader runs again when one of them changes, such as the cities of a country.
     */
    dependsOn?: string[];
    /**
     * Parameters given to the loader.
     */
    params?: Record<string, any>;
}

/**
 * A condition on the values of the form, in the format of FilterBuilder: groups joined by `and` or `or`, optionally negated with `not`, holding rules such as `{ field: 'country', operator: 'equals', value: 'FR' }`.
 * The `field` of a rule is the key of a field, a dotted path such as `address.country`, or the key of a sibling field inside a group or a repeatable group. A condition with no complete rule is ignored.
 * @group Types
 */
export type FormSchemaCondition = FilterBuilderExpression;

/**
 * A custom validator of a field, by name, with its parameters and its message.
 * @group Interface
 */
export interface FormSchemaValidatorRef {
    /**
     * Name of the validator, registered with `provideFormRendererValidators` or the `validators` input. It is also the key of the error.
     */
    name: string;
    /**
     * Parameters given to the validator.
     */
    params?: any;
    /**
     * Message of the error, with `{param}` placeholders.
     */
    message?: string;
}

/**
 * A field of a form schema. The names of the validation rules follow JSON Schema where they mean the same thing: `default`, `minLength`, `maxLength`, `minimum`, `maximum`, `pattern`, `minItems`, `maxItems`, `readOnly`.
 * @group Interface
 */
export interface FormSchemaField {
    /**
     * Key of the field in the form value, unique among its siblings.
     */
    key: string;
    /**
     * Type of the field: a built-in type, or the name of a custom type rendered by a `pFormRendererField` template.
     */
    type: FormSchemaFieldType | (string & {});
    /**
     * Text of the label.
     */
    label?: string;
    /**
     * Text of the hint shown under the control.
     */
    hint?: string;
    /**
     * Placeholder of the control.
     */
    placeholder?: string;
    /**
     * Initial value, used when the form value has none and on reset. A `YYYY-MM-DD` string is read as a date by the date fields.
     */
    default?: any;
    /**
     * Options of a select, multiselect or radio field: objects with a label and a value, plain values, or a named loader.
     */
    options?: (FormSchemaOption | string | number | boolean)[] | FormSchemaOptionsSource;
    /**
     * Whether a value is required; for a checkbox or a toggle, that it is on.
     */
    required?: boolean;
    /**
     * Minimum length of a text.
     */
    minLength?: number;
    /**
     * Maximum length of a text.
     */
    maxLength?: number;
    /**
     * Minimum of a number, a rating, a slider, or a `YYYY-MM-DD` date.
     */
    minimum?: number | string;
    /**
     * Maximum of a number, a rating, a slider, or a `YYYY-MM-DD` date.
     */
    maximum?: number | string;
    /**
     * Regular expression the text must match, without the slashes, such as `^[A-Z]{2}\\d{4}$`.
     */
    pattern?: string;
    /**
     * Minimum number of values of a multiselect, files of a file field, or items of a repeatable group.
     */
    minItems?: number;
    /**
     * Maximum number of values of a multiselect, files of a file field, or items of a repeatable group.
     */
    maxItems?: number;
    /**
     * Key of a field whose value this one must equal, such as the confirmation of a password.
     */
    equals?: string;
    /**
     * Custom validators, by name or with parameters and a message.
     */
    validators?: (string | FormSchemaValidatorRef)[];
    /**
     * Messages of the errors of this field, by error key: `required`, `minlength`, `pattern`, the name of a custom validator... with `{param}` placeholders.
     */
    messages?: Record<string, string>;
    /**
     * Whether the field is disabled. Its value stays in the form value.
     */
    disabled?: boolean;
    /**
     * Whether the value can be read but not changed. Controls without a read-only mode are disabled.
     */
    readOnly?: boolean;
    /**
     * Condition under which the field is shown. A hidden field is not validated and its value is left out of the form value.
     */
    visibleWhen?: FormSchemaCondition;
    /**
     * Condition under which the field is disabled.
     */
    disabledWhen?: FormSchemaCondition;
    /**
     * Condition under which the field is required.
     */
    requiredWhen?: FormSchemaCondition;
    /**
     * Number of columns of the grid the field spans; every field spans the whole row on narrow screens.
     */
    colSpan?: number;
    /**
     * Settings of the control, by type: `rows` (textarea), `step`, `minFractionDigits`, `maxFractionDigits`, `mode`, `currency`, `prefix`, `suffix` (number, slider), `stars` (rating), `length` and `integerOnly` (otp),
     * `presets` (daterange), `showTime` and `dateFormat` (date), `hourFormat` (time), `feedback` and `toggleMask` (password), `filter` (select, multiselect), `defaultCountry` (phone), `accept`, `multiple` and `maxFileSize` (file),
     * `inline` (radio), `itemLabel` with `{0}` for the number of the item (array), and anything a custom field template reads.
     */
    props?: Record<string, any>;
    /**
     * Sub-fields of a `group` or an `array` field.
     */
    fields?: FormSchemaField[];
}

/**
 * A section of a form: a fieldset with a title, and its fields on a grid.
 * @group Interface
 */
export interface FormSchemaSection {
    /**
     * Identifier of the section, unique in the schema.
     */
    id: string;
    /**
     * Title of the section, its legend.
     */
    title?: string;
    /**
     * Text under the title.
     */
    description?: string;
    /**
     * Number of columns of the grid of fields; the columns of the schema when not set.
     */
    columns?: number;
    /**
     * Fields of the section.
     */
    fields: FormSchemaField[];
    /**
     * Condition under which the section is shown; its fields are hidden with it.
     */
    visibleWhen?: FormSchemaCondition;
}

/**
 * A step of a multi-step form.
 * @group Interface
 */
export interface FormSchemaStep {
    /**
     * Identifier of the step, unique in the schema.
     */
    id: string;
    /**
     * Title of the step.
     */
    title: string;
    /**
     * Text under the title.
     */
    description?: string;
    /**
     * Sections of the step.
     */
    sections: FormSchemaSection[];
}

/**
 * A form schema: plain JSON that describes the fields of a form, their validation, their conditions and their layout.
 * Give the fields in `fields`, or in `sections` for fieldsets with titles, or in `steps` for a multi-step form; the first one given is used.
 * @group Interface
 */
export interface FormSchema {
    /**
     * Version of the schema format, `1`.
     */
    version: 1;
    /**
     * Title of the form.
     */
    title?: string;
    /**
     * Text under the title.
     */
    description?: string;
    /**
     * Number of columns of the grid of fields.
     * @defaultValue 1
     */
    columns?: number;
    /**
     * Fields of a form without sections.
     */
    fields?: FormSchemaField[];
    /**
     * Sections of a single-step form.
     */
    sections?: FormSchemaSection[];
    /**
     * Steps of a multi-step form.
     */
    steps?: FormSchemaStep[];
    /**
     * Text of the submit button.
     */
    submitLabel?: string;
    /**
     * Text of the reset button.
     */
    resetLabel?: string;
}

/**
 * The value of a form: an object by field key, with objects for groups and arrays of objects for repeatable groups.
 * @group Types
 */
export type FormRendererValue = Record<string, any>;

/**
 * What a custom validator returns: `null` or `undefined` when the value is valid, otherwise the message of the error or its parameters.
 * @group Types
 */
export type FormRendererValidationResult = string | Record<string, any> | null | undefined;

/**
 * What a custom validator receives besides the value.
 * @group Interface
 */
export interface FormRendererValidatorContext {
    /**
     * The field validated.
     */
    field: FormSchemaField;
    /**
     * The control of the field.
     */
    control: AbstractControl;
    /**
     * The whole form value, hidden fields included.
     */
    formValue: FormRendererValue;
}

/**
 * A custom validator, registered by name with `provideFormRendererValidators` or the `validators` input.
 * @group Types
 */
export type FormRendererValidatorFn = (value: any, params: any, context: FormRendererValidatorContext) => FormRendererValidationResult;

/**
 * What an options loader receives.
 * @group Interface
 */
export interface FormRendererLoaderContext {
    /**
     * The field whose options are loaded.
     */
    field: FormSchemaField;
    /**
     * The `params` of the options source.
     */
    params: Record<string, any>;
    /**
     * The values of the fields of `dependsOn`, by key.
     */
    depends: Record<string, any>;
    /**
     * The whole form value.
     */
    formValue: FormRendererValue;
}

/**
 * An options loader, registered by name with `provideFormRendererLoaders` or the `loaders` input. It returns the options, a Promise or an Observable of them.
 * @group Types
 */
export type FormRendererLoaderFn = (context: FormRendererLoaderContext) => (FormSchemaOption | string | number | boolean)[] | Promise<(FormSchemaOption | string | number | boolean)[]> | Observable<(FormSchemaOption | string | number | boolean)[]>;

/**
 * An error of the form, as listed in the error summary.
 * @group Interface
 */
export interface FormRendererError {
    /**
     * Path of the field in the form value, such as `guests.0.name`.
     */
    path: string;
    /**
     * Label of the field.
     */
    label: string;
    /**
     * Message of the error.
     */
    message: string;
    /**
     * Key of the error, such as `required`.
     */
    key: string;
}

/**
 * Custom submit event.
 * @see {@link FormRenderer.onSubmit}
 * @group Events
 */
export interface FormRendererSubmitEvent {
    /**
     * The form value, without the hidden fields.
     */
    value: FormRendererValue;
    /**
     * The FormGroup of the form.
     */
    form: FormGroup;
}

/**
 * Custom invalid submit event.
 * @see {@link FormRenderer.onInvalidSubmit}
 * @group Events
 */
export interface FormRendererInvalidSubmitEvent {
    /**
     * The errors of the form.
     */
    errors: FormRendererError[];
    /**
     * The FormGroup of the form.
     */
    form: FormGroup;
}

/**
 * Custom step change event.
 * @see {@link FormRenderer.onStepChange}
 * @group Events
 */
export interface FormRendererStepChangeEvent {
    /**
     * Index of the step shown, from 0.
     */
    index: number;
    /**
     * The step shown.
     */
    step: FormSchemaStep;
}

/**
 * Context of a custom field template.
 * @group Interface
 */
export interface FormRendererFieldTemplateContext {
    /**
     * The field.
     */
    $implicit: FormSchemaField;
    /**
     * The field.
     */
    field: FormSchemaField;
    /**
     * The control of the field, to bind with `[formControl]`.
     */
    control: FormControl;
    /**
     * Id to give to the focusable element, so that the label and the error summary point to it.
     */
    id: string;
    /**
     * Path of the field in the form value.
     */
    path: string;
    /**
     * Whether the field shows an error.
     */
    invalid: boolean;
    /**
     * Whether the field is disabled.
     */
    disabled: boolean;
    /**
     * Whether the field is read-only.
     */
    readonly: boolean;
    /**
     * Whether the field is required.
     */
    required: boolean;
    /**
     * Options of the field, static or loaded.
     */
    options: FormSchemaOption[];
}

/**
 * Texts of FormRenderer. `{0}`, `{1}` and `{2}` are replaced as described for each text.
 * @group Interface
 */
export interface FormRendererLabels {
    /**
     * Text of the submit button.
     */
    submit: string;
    /**
     * Text of the reset button.
     */
    reset: string;
    /**
     * Text of the button that goes to the previous step.
     */
    previous: string;
    /**
     * Text of the button that goes to the next step.
     */
    next: string;
    /**
     * Name of the step indicator.
     */
    stepsLabel: string;
    /**
     * Announcement of the step shown: `{0}` its number, `{1}` the number of steps, `{2}` its title.
     */
    stepMessage: string;
    /**
     * Title of the error summary.
     */
    errorSummaryTitle: string;
    /**
     * Announcement of an invalid submit: `{count}` the number of errors, as an ICU plural message such as `{count, plural, one {# field needs your attention.} other {# fields need your attention.}}`; `{0}` is the same number, for older translations.
     */
    errorsMessage: string;
    /**
     * Text of the button that adds an item to a repeatable group: `{0}` the label of the group.
     */
    addItem: string;
    /**
     * Name of the button that removes an item: `{0}` the name of the item.
     */
    removeItem: string;
    /**
     * Name of an item of a repeatable group: `{0}` its number, `{1}` the label of the group.
     */
    itemLabel: string;
    /**
     * Announcement of an item added: `{0}` its name.
     */
    itemAddedMessage: string;
    /**
     * Announcement of an item removed: `{0}` its name.
     */
    itemRemovedMessage: string;
    /**
     * Text shown while the options of a field load.
     */
    loading: string;
    /**
     * Announcement of the reset of the form.
     */
    resetMessage: string;
}
