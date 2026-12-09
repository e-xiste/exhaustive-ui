import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { AIAssistFieldOption, AIAssistFieldType } from '@exhaustive-ui/core/types/aiassist';
import type { ButtonPassThrough } from '@exhaustive-ui/core/types/button';

/**
 * Custom pass-through(pt) options.
 * @template I Type of instance.
 *
 * @see {@link SmartPasteButton.pt}
 * @group Interface
 */
export interface SmartPasteButtonPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the Button component.
     */
    pcButton?: ButtonPassThrough;
    /**
     * Used to pass attributes to the icon.
     */
    icon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the error message and its retry button.
     */
    error?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the Retry button.
     */
    pcRetryButton?: ButtonPassThrough;
    /**
     * Used to pass attributes to the dialog, to paste the text when the clipboard cannot be read, or to check the values.
     */
    dialog?: PassThroughOption<HTMLDialogElement, I>;
    /**
     * Used to pass attributes to the title of the dialog.
     */
    dialogTitle?: PassThroughOption<HTMLHeadingElement, I>;
    /**
     * Used to pass attributes to the text under the title of the dialog.
     */
    dialogDescription?: PassThroughOption<HTMLParagraphElement, I>;
    /**
     * Used to pass attributes to the textarea where the text is pasted.
     */
    pasteInput?: PassThroughOption<HTMLTextAreaElement, I>;
    /**
     * Used to pass attributes to the list of values to check.
     */
    previewList?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to a value to check.
     */
    previewItem?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the buttons of the dialog.
     */
    dialogFooter?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the buttons of the dialog.
     */
    pcDialogButton?: ButtonPassThrough;
    /**
     * Used to pass attributes to the live region.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in SmartPasteButton.
 * @see {@link SmartPasteButtonPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type SmartPasteButtonPassThrough<I = unknown> = PassThrough<I, SmartPasteButtonPassThroughOptions<I>>;

/**
 * Texts of SmartPasteButton.
 * @group Interface
 */
export interface SmartPasteButtonLabels {
    /** Text of the button. */
    label: string;
    /** Text of the button while the form is filled, to stop. */
    stop: string;
    /** Announcement when the request starts. */
    loading: string;
    /**
     * Announcement of the filled fields. `{count}` (or `{0}`) is their number, `{fields}` (or `{1}`) their labels, as an ICU plural message:
     * `{count, plural, one {# field filled: {fields}} other {# fields filled: {fields}}}`.
     */
    filled: string;
    /**
     * Announcement of one filled field, instead of filled. `{0}` is its label.
     * @deprecated Use the `one` branch of the plural message of filled.
     */
    filledOne?: string;
    /** Announcement when no field could be filled. */
    filledNone: string;
    /** Announcement when the request is stopped. */
    stopped: string;
    /** Message of an error. */
    error: string;
    /** Message when no adapter is provided. */
    noAdapter: string;
    /** Message when no form or no field is found. */
    noFields: string;
    /** Retry button. */
    retry: string;
    /** Title of the dialog to paste the text. */
    pasteTitle: string;
    /** Text of the dialog to paste the text. */
    pasteDescription: string;
    /** Accessible name of the textarea of the dialog. */
    pasteInput: string;
    /** Button that fills the form with the pasted text. */
    fill: string;
    /** Button that closes the dialog. */
    cancel: string;
    /** Title of the dialog to check the values. */
    previewTitle: string;
    /** Text of the dialog to check the values. */
    previewDescription: string;
    /** Button that applies the checked values. */
    apply: string;
    /** Text of a value that replaces another one. `{0}` is the new value, `{1}` the current one. */
    replaces: string;
    /** Text of a true value. */
    yes: string;
    /** Text of a false value. */
    no: string;
}

/**
 * Settings of a field, from the fields input or the pSmartPasteField directive, that complete or replace what is read from the form.
 * @group Interface
 */
export interface SmartPasteFieldSettings {
    /**
     * Label sent to the model.
     */
    label?: string;
    /**
     * Extra explanation for the model, such as "The date of birth, not the date of the letter".
     */
    description?: string;
    /**
     * Type of the value.
     */
    type?: AIAssistFieldType;
    /**
     * Allowed values: options with a label and a value, or plain values.
     */
    options?: (AIAssistFieldOption | string | number | boolean)[];
    /**
     * Whether the field is left out.
     */
    ignore?: boolean;
}

/**
 * A field filled, or left as it was, by a smart paste.
 * @group Interface
 */
export interface SmartPasteChange {
    /**
     * Name of the field.
     */
    name: string;
    /**
     * Label of the field.
     */
    label: string;
    /**
     * The new value, converted to the type of the field.
     */
    value: unknown;
    /**
     * The value before the paste.
     */
    previous: unknown;
}

/**
 * Reason why a value of the answer was not written.
 * @group Types
 */
export type SmartPasteSkipReason = 'unknown' | 'disabled' | 'filled' | 'invalid' | 'unchecked';

/**
 * Event of a form filled.
 * @group Events
 */
export interface SmartPasteFillEvent {
    /**
     * The pasted text.
     */
    text: string;
    /**
     * The fields filled.
     */
    changes: SmartPasteChange[];
    /**
     * The values of the answer that were not written, with the reason.
     */
    skipped: { name: string; value: unknown; reason: SmartPasteSkipReason }[];
}

/**
 * Event of a failed smart paste.
 * @group Events
 */
export interface SmartPasteErrorEvent {
    /**
     * The error thrown or returned by the adapter, or the reason: no adapter, no field.
     */
    error: unknown;
}

/**
 * Form filled by a SmartPasteButton: a FormGroup, a FormGroupDirective, an NgForm or a Signal Forms FieldTree. Defaults to the form around the button.
 * @group Types
 */
export type SmartPasteTarget = object | ((...args: any[]) => unknown) | null | undefined;
