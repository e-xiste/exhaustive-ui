import type { ElementRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { ButtonPassThrough } from '@exhaustive-ui/core/types/button';

/**
 * Custom pass-through(pt) options.
 * @template I Type of instance.
 *
 * @see {@link InlineAIAssist.pt}
 * @group Interface
 */
export interface InlineAIAssistPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the button that opens the assistant.
     */
    pcTriggerButton?: ButtonPassThrough;
    /**
     * Used to pass attributes to the small button shown next to a selection.
     */
    selectionButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the panel, the non-modal dialog of the assistant.
     */
    panel?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the element around the prompt input.
     */
    promptBox?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the prompt input, a combobox.
     */
    prompt?: PassThroughOption<HTMLInputElement, I>;
    /**
     * Used to pass attributes to the list of actions.
     */
    list?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to an action.
     */
    option?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the result area.
     */
    result?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the title of the result.
     */
    resultTitle?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the preview of the new text.
     */
    preview?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the error message.
     */
    error?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the buttons under the result.
     */
    footer?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the Replace, Try again, Discard and Stop buttons.
     */
    pcActionButton?: ButtonPassThrough;
    /**
     * Used to pass attributes to the live region.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in InlineAIAssist.
 * @see {@link InlineAIAssistPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type InlineAIAssistPassThrough<I = unknown> = PassThrough<I, InlineAIAssistPassThroughOptions<I>>;

/**
 * Identifier of a built-in action.
 * @group Types
 */
export type InlineAIAssistDefaultAction = 'improve' | 'fix' | 'shorten' | 'expand' | 'simplify' | 'professional' | 'friendly';

/**
 * An action of the assistant.
 * @group Interface
 */
export interface InlineAIAssistAction {
    /**
     * Unique identifier, sent to the adapter as context.action.
     */
    id: string;
    /**
     * Text of the action in the list.
     */
    label: string;
    /**
     * What the model has to do with the text, such as "Translate the text into French.".
     */
    instructions: string;
    /**
     * Words that also find the action when typed in the prompt input.
     */
    keywords?: string[];
}

/**
 * Element the assistant works on: an input, a textarea, a contenteditable element or an element that holds one, such as an Editor; an ElementRef of one, a CSS selector, or an element with the pInlineAIAssist directive.
 * @group Types
 */
export type InlineAIAssistTarget = HTMLElement | ElementRef<HTMLElement> | string | { readonly element: HTMLElement } | null | undefined;

/**
 * Texts of InlineAIAssist.
 * @group Interface
 */
export interface InlineAIAssistLabels {
    /** Text of the button that opens the assistant, and accessible name of the selection button. */
    trigger: string;
    /** Accessible name of the panel. */
    assistant: string;
    /** Accessible name of the prompt input. */
    promptLabel: string;
    /** Placeholder of the prompt input. */
    promptPlaceholder: string;
    /** Accessible name of the list of actions. */
    actions: string;
    /** Option that sends what was typed in the prompt input. `{0}` is the prompt. */
    custom: string;
    /** Title of the result while it is written. */
    generating: string;
    /** Title of the result. */
    preview: string;
    /** Replace button. */
    accept: string;
    /** Insert button, when the field was empty. */
    insert: string;
    /** Try again button. */
    retry: string;
    /** Discard button. */
    discard: string;
    /** Stop button. */
    stop: string;
    /** Message of an error. */
    error: string;
    /** Message when no adapter is provided. */
    noAdapter: string;
    /** Announcement when the result is complete. */
    ready: string;
    /** Announcement when the text is replaced. `{0}` is the undo shortcut. */
    replaced: string;
    /** Announcement when the result is discarded. */
    discarded: string;
    /** Announcement when the generation is stopped. */
    stopped: string;
    /** Built-in action improve. */
    improve: string;
    /** Built-in action fix. */
    fix: string;
    /** Built-in action shorten. */
    shorten: string;
    /** Built-in action expand. */
    expand: string;
    /** Built-in action simplify. */
    simplify: string;
    /** Built-in action professional. */
    professional: string;
    /** Built-in action friendly. */
    friendly: string;
}

/**
 * Event of the assistant opening.
 * @group Events
 */
export interface InlineAIAssistOpenEvent {
    /**
     * The text the assistant works on.
     */
    text: string;
    /**
     * Whether it is the whole field, there was no selection.
     */
    wholeField: boolean;
}

/**
 * Event of a result accepted.
 * @group Events
 */
export interface InlineAIAssistAcceptEvent {
    /**
     * Identifier of the action, `prompt` for a free prompt.
     */
    action: string;
    /**
     * The replaced text.
     */
    original: string;
    /**
     * The new text.
     */
    text: string;
}

/**
 * Event of a failed request.
 * @group Events
 */
export interface InlineAIAssistErrorEvent {
    /**
     * Identifier of the action, `prompt` for a free prompt.
     */
    action: string;
    /**
     * The error thrown or returned by the adapter.
     */
    error: unknown;
}
