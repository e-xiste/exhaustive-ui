import { ElementRef, TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { ButtonPassThrough } from '@exhaustive-ui/core/types/button';
import type { TooltipPassThrough } from '@exhaustive-ui/core/types/tooltip';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link CopyButton.pt}
 * @group Interface
 */
export interface CopyButtonPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the Button component.
     */
    pcButton?: ButtonPassThrough;
    /**
     * Used to pass attributes to the element that holds the button and the tooltip, when tooltip is enabled.
     */
    tooltipTarget?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the Tooltip directive.
     */
    tooltip?: TooltipPassThrough;
    /**
     * Used to pass attributes to the copy, check or error icon.
     */
    icon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the live region that announces the result.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in CopyButton component.
 * @see {@link CopyButtonPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type CopyButtonPassThrough<I = unknown> = PassThrough<I, CopyButtonPassThroughOptions<I>>;

/**
 * Text to copy: a string, or a function called on each copy that returns a string or a promise of a string, such as a request for a token.
 * @group Types
 */
export type CopyButtonValue = string | (() => string | Promise<string>) | null | undefined;

/**
 * Element whose text is copied: an element, an ElementRef or a CSS selector. The value of an input, a textarea or a select is copied, the text content of any other element.
 * @group Types
 */
export type CopyButtonTarget = HTMLElement | ElementRef<HTMLElement> | string | null | undefined;

/**
 * State of the visual feedback: `idle`, `copied` during feedbackDuration after a copy, `failed` after an error.
 * @group Types
 */
export type CopyButtonState = 'idle' | 'copied' | 'failed';

/**
 * Texts of the component. They default to the `copy`, `copied` and `copyFailed` keys of the `aria` translation, then to English.
 * @group Interface
 */
export interface CopyButtonLabels {
    /** Text of the button, and its accessible name when it has no visible text. */
    copy: string;
    /** Text shown and announced after a successful copy. */
    copied: string;
    /** Text shown and announced when the copy failed. */
    failed: string;
}

/**
 * Custom copied event.
 * @see {@link CopyButton.copied}
 * @group Events
 */
export interface CopyButtonCopyEvent {
    /**
     * Plain text written to the clipboard.
     */
    text: string;
    /**
     * HTML written to the clipboard next to the text, for a rich copy.
     */
    html?: string;
    /**
     * Browser event that started the copy, undefined when `copy()` is called from code.
     */
    originalEvent?: Event;
}

/**
 * Custom copy error event.
 * @see {@link CopyButton.copyError}
 * @group Events
 */
export interface CopyButtonErrorEvent {
    /**
     * Error thrown by the clipboard, by the value function or by the browser.
     */
    error: unknown;
    /**
     * Browser event that started the copy, undefined when `copy()` is called from code.
     */
    originalEvent?: Event;
}

/**
 * Context of the icon template.
 * @group Interface
 */
export interface CopyButtonIconTemplateContext {
    /**
     * State of the feedback.
     */
    $implicit: CopyButtonState;
    /**
     * State of the feedback.
     */
    state: CopyButtonState;
    /**
     * Style class of the icon.
     */
    class: string;
}

/**
 * Defines valid templates in CopyButton.
 * @group Templates
 */
export interface CopyButtonTemplates {
    /**
     * Custom icon, in place of the copy, check and error icons.
     * @param {CopyButtonIconTemplateContext} context - icon context.
     */
    icon(context: CopyButtonIconTemplateContext): TemplateRef<CopyButtonIconTemplateContext>;
}
