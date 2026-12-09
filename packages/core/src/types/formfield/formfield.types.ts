import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link FormField.pt}
 * @group Interface
 */
export interface FormFieldPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the element that holds the label.
     */
    labelContainer?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the label element.
     */
    label?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the required asterisk.
     */
    required?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the optional text.
     */
    optional?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the element that holds the control and the messages.
     */
    content?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the element that holds the projected control, the group of a checkbox or radio button group.
     */
    control?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the element under the control that holds the hint, the errors and the counter.
     */
    footer?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the hint element.
     */
    hint?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the error region, a polite live region.
     */
    error?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to each error message.
     */
    errorMessage?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the icon of an error message.
     */
    errorIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the character counter.
     */
    counter?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the hidden description of the character limit.
     */
    counterDescription?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the live region that announces the characters remaining.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in FormField component.
 * @see {@link FormFieldPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type FormFieldPassThrough<I = unknown> = PassThrough<I, FormFieldPassThroughOptions<I>>;

/**
 * When the errors of the control are shown: once it is touched (blurred), once it is dirty (changed), once its form is submitted, or always. Errors are always shown after a submit, except with `always` where they already are.
 * @group Types
 */
export type FormFieldShowErrors = 'touched' | 'dirty' | 'submitted' | 'always';

/**
 * How the label marks the field: an asterisk on required fields, an "(optional)" text on the other ones, or nothing.
 * @group Types
 */
export type FormFieldRequiredIndicator = 'asterisk' | 'optional' | 'none';

/**
 * Where the label of FormField goes: above the control (`top`), floating inside the field and moving up when the control is focused or filled (`over`, `in`, `on`, like FloatLabel), or inside the field, above the value (`ifta`, like IftaLabel).
 * @group Types
 */
export type FormFieldVariant = 'top' | 'over' | 'in' | 'on' | 'ifta';

/**
 * An error shown by FormField.
 * @group Interface
 */
export interface FormFieldErrorItem {
    /**
     * Key of the error: `required`, `email`, `minlength` for Reactive and template-driven forms, the `kind` for Signal Forms (`minLength`...), `custom` for the `error` input.
     */
    key: string;
    /**
     * Resolved text of the error.
     */
    message: string;
    /**
     * Parameters of the error, such as `requiredLength` and `actualLength` for `minlength`; Signal Forms errors also get the names of Reactive forms (`requiredLength` for `minLength`).
     */
    params: Record<string, unknown>;
}

/**
 * Context given to a message function.
 * @group Interface
 */
export interface FormFieldErrorContext {
    /**
     * Key of the error.
     */
    key: string;
    /**
     * Parameters of the error.
     */
    params: Record<string, unknown>;
    /**
     * Label of the field, when it is a text.
     */
    label: string | undefined;
}

/**
 * A message: a text with `{param}` placeholders, such as `Enter at least {requiredLength} characters.` (`{label}` is the label of the field), or a function that returns it. A function that reads signals, such as the current language, is called again when they change.
 * @group Types
 */
export type FormFieldMessage = string | ((context: FormFieldErrorContext) => string);

/**
 * Messages by error key. Keys are matched as they are, then in lower case, so `minlength` also covers the `minLength` errors of Signal Forms.
 * @group Types
 */
export type FormFieldMessages = Record<string, FormFieldMessage>;

/**
 * Texts of the component. They default to the `fieldRequired`, `fieldOptional`, `characterLimit`, `charactersRemaining` and `charactersOver` keys of the `aria` translation, then to English.
 * @group Interface
 */
export interface FormFieldLabels {
    /** Hidden text of a required checkbox or radio button group, which cannot carry aria-required. */
    required: string;
    /** Text after the label of a field that is not required, with `requiredIndicator="optional"`. */
    optional: string;
    /** Description of the character limit read with the field, `{max}` is the limit, as an ICU plural message: `{max, plural, one {Up to # character} other {Up to # characters}}`. */
    characterLimit: string;
    /** Announcement after typing, `{remaining}` is the number of characters left, as an ICU plural message: `{remaining, plural, one {# character remaining} other {# characters remaining}}`. */
    charactersRemaining: string;
    /** Announcement after typing beyond the limit, `{over}` is the number of characters too many, as an ICU plural message: `{over, plural, one {# character too many} other {# characters too many}}`. */
    charactersOver: string;
}

/**
 * Context of the label template.
 * @group Interface
 */
export interface FormFieldLabelTemplateContext {
    /**
     * Label input.
     */
    $implicit: string | undefined;
    /**
     * Whether the field is required.
     */
    required: boolean;
}

/**
 * Context of the hint template.
 * @group Interface
 */
export interface FormFieldHintTemplateContext {
    /**
     * Hint input.
     */
    $implicit: string | undefined;
}

/**
 * Context of the error template.
 * @group Interface
 */
export interface FormFieldErrorTemplateContext {
    /**
     * Errors shown.
     */
    $implicit: FormFieldErrorItem[];
    /**
     * Errors shown.
     */
    errors: FormFieldErrorItem[];
    /**
     * Texts of the errors shown.
     */
    messages: string[];
}

/**
 * Context of a pFormFieldError template.
 * @group Interface
 */
export interface FormFieldErrorDirectiveContext {
    /**
     * Parameters of the error.
     */
    $implicit: Record<string, unknown>;
    /**
     * The error.
     */
    error: FormFieldErrorItem;
}

/**
 * Context of the counter template.
 * @group Interface
 */
export interface FormFieldCounterTemplateContext {
    /**
     * Number of characters.
     */
    $implicit: number;
    /**
     * Character limit, when the control has one.
     */
    max: number | undefined;
}

/**
 * Defines valid templates in FormField.
 * @group Templates
 */
export interface FormFieldTemplates {
    /**
     * Custom content of the label.
     * @param {FormFieldLabelTemplateContext} context - label context.
     */
    label(context: FormFieldLabelTemplateContext): TemplateRef<FormFieldLabelTemplateContext>;
    /**
     * Custom content of the hint.
     * @param {FormFieldHintTemplateContext} context - hint context.
     */
    hint(context: FormFieldHintTemplateContext): TemplateRef<FormFieldHintTemplateContext>;
    /**
     * Custom content of the error region, in place of the messages.
     * @param {FormFieldErrorTemplateContext} context - error context.
     */
    error(context: FormFieldErrorTemplateContext): TemplateRef<FormFieldErrorTemplateContext>;
    /**
     * Custom content of the visible counter.
     * @param {FormFieldCounterTemplateContext} context - counter context.
     */
    counter(context: FormFieldCounterTemplateContext): TemplateRef<FormFieldCounterTemplateContext>;
}
