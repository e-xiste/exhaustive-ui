import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { TextareaPassThrough } from '@exhaustive-ui/core/types/textarea';

/**
 * Custom pass-through(pt) options.
 * @template I Type of instance.
 *
 * @see {@link SmartTextarea.pt}
 * @group Interface
 */
export interface SmartTextareaPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the Textarea.
     * @see {@link TextareaPassThrough}
     */
    pcTextarea?: TextareaPassThrough;
    /**
     * Used to pass attributes to the mirror element laid over the textarea, that shows the suggestion after the text.
     */
    mirror?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the suggestion, the ghost text.
     */
    suggestion?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the accept key shown after the suggestion.
     */
    key?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the hidden description of the keys.
     */
    hint?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the live region that announces the suggestions.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in SmartTextarea.
 * @see {@link SmartTextareaPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type SmartTextareaPassThrough<I = unknown> = PassThrough<I, SmartTextareaPassThroughOptions<I>>;

/**
 * Texts of SmartTextarea.
 * @group Interface
 */
export interface SmartTextareaLabels {
    /**
     * Description of the field, read with its name: how to accept or dismiss a suggestion. `{0}` is the accept key.
     */
    hint: string;
    /**
     * Announcement of a suggestion. `{0}` is the suggestion, `{1}` the accept key.
     */
    suggestion: string;
    /**
     * Announcement when a suggestion is accepted.
     */
    accepted: string;
    /**
     * Name of the Tab key, in the hint and the announcement.
     */
    tabKey: string;
    /**
     * Name of the right arrow key, in the hint and the announcement.
     */
    arrowRightKey: string;
    /**
     * Name of the Enter key, in the hint and the announcement.
     */
    enterKey: string;
}

/**
 * Key that accepts the suggestion.
 * @group Types
 */
export type SmartTextareaAcceptKey = 'Tab' | 'ArrowRight' | 'Enter';

/**
 * Event of a suggestion shown after the text.
 * @group Events
 */
export interface SmartTextareaSuggestEvent {
    /**
     * The suggestion.
     */
    suggestion: string;
    /**
     * Whether it came from the phrases input, without asking the adapter.
     */
    fromPhrase: boolean;
}

/**
 * Event of an accepted suggestion.
 * @group Events
 */
export interface SmartTextareaAcceptEvent {
    /**
     * The accepted text.
     */
    suggestion: string;
    /**
     * The new value of the field.
     */
    value: string;
    /**
     * Browser event.
     */
    originalEvent?: Event;
}

/**
 * Event of an adapter error.
 * @group Events
 */
export interface SmartTextareaErrorEvent {
    /**
     * The error thrown or returned by the adapter.
     */
    error: unknown;
}
