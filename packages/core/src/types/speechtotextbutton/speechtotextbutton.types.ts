import { ElementRef, TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { ButtonPassThrough } from '@exhaustive-ui/core/types/button';
import type { TooltipPassThrough } from '@exhaustive-ui/core/types/tooltip';
import type { Observable } from 'rxjs';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link SpeechToTextButton.pt}
 * @group Interface
 */
export interface SpeechToTextButtonPassThroughOptions<I = unknown> {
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
     * Used to pass attributes to the element that holds the button and the tooltip, when a tooltip is shown.
     */
    tooltipTarget?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the Tooltip directive.
     */
    tooltip?: TooltipPassThrough;
    /**
     * Used to pass attributes to the microphone, stop or error icon.
     */
    icon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the live region that announces the start, the end and the errors.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in SpeechToTextButton component.
 * @see {@link SpeechToTextButtonPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type SpeechToTextButtonPassThrough<I = unknown> = PassThrough<I, SpeechToTextButtonPassThroughOptions<I>>;

/**
 * State of the button: `idle`, `listening` while the engine records, `error` for a moment after a failure.
 * @group Types
 */
export type SpeechToTextState = 'idle' | 'listening' | 'error';

/**
 * Reason of a failure. The first ones are those of the Web Speech API; `unsupported` when no engine is available, `unknown` for any other error of a custom provider.
 * @group Types
 */
export type SpeechToTextErrorCode = 'not-allowed' | 'service-not-allowed' | 'no-speech' | 'network' | 'audio-capture' | 'language-not-supported' | 'bad-grammar' | 'aborted' | 'unsupported' | 'unknown';

/**
 * Element that receives the transcript: an input or a textarea, an ElementRef of one, a CSS selector, or an element with the pSpeechToText directive.
 * @group Types
 */
export type SpeechToTextTarget = HTMLInputElement | HTMLTextAreaElement | ElementRef<HTMLInputElement | HTMLTextAreaElement> | string | { readonly element: HTMLInputElement | HTMLTextAreaElement } | null | undefined;

/**
 * One possible transcript of a phrase.
 * @group Interface
 */
export interface SpeechToTextAlternative {
    /**
     * Recognized text.
     */
    transcript: string;
    /**
     * Confidence of the engine, between 0 and 1, 0 when it does not give one.
     */
    confidence: number;
}

/**
 * A recognized phrase. An interim result replaces the previous interim one; a final result is given once, and the next interim results follow it.
 * @group Interface
 */
export interface SpeechToTextResult {
    /**
     * Most likely transcript.
     */
    transcript: string;
    /**
     * Whether the engine will not change this phrase anymore.
     */
    isFinal: boolean;
    /**
     * Possible transcripts, the most likely first, up to maxAlternatives.
     */
    alternatives: SpeechToTextAlternative[];
}

/**
 * Options given to a provider when the dictation starts.
 * @group Interface
 */
export interface SpeechToTextOptions {
    /**
     * BCP 47 language tag, such as `en-US` or `fr-FR`.
     */
    lang: string;
    /**
     * Whether the engine keeps listening after a pause, until stop is called.
     */
    continuous: boolean;
    /**
     * Whether interim results are wanted, while the user is still speaking.
     */
    interimResults: boolean;
    /**
     * Maximum number of alternatives of each result.
     */
    maxAlternatives: number;
}

/**
 * Error reported by a provider through the error notification of its results observable.
 * @group Interface
 */
export interface SpeechToTextProviderError {
    /**
     * Reason of the failure.
     */
    error: SpeechToTextErrorCode;
    /**
     * Message of the engine, if any.
     */
    message?: string;
}

/**
 * A dictation started by a provider.
 * @group Interface
 */
export interface SpeechToTextSession {
    /**
     * Results of the dictation. It completes when the engine stops listening, after stop or a pause, and errors with a SpeechToTextProviderError on a failure.
     */
    readonly results: Observable<SpeechToTextResult>;
    /**
     * Stops listening; the results of what was already said are still given, then results completes.
     */
    stop(): void;
    /**
     * Stops listening right away and drops what was not recognized yet; results completes.
     */
    abort(): void;
}

/**
 * A speech recognition engine. The default one uses the Web Speech API of the browser; provide your own through the `provider` input or the SPEECH_TO_TEXT_PROVIDER token, for example to send the audio to your server or to a model that runs in the browser.
 * @group Interface
 */
export interface SpeechToTextProvider {
    /**
     * Whether the engine can be used here. Called in the browser only.
     */
    isSupported(): boolean;
    /**
     * Starts a dictation.
     * @param {SpeechToTextOptions} options - language and options.
     */
    start(options: SpeechToTextOptions): SpeechToTextSession;
}

/**
 * Texts of the component. They default to the `startDictation`, `stopDictation`, `dictationUnsupported`, `dictationStarted` and `dictationStopped` keys of the `aria` translation, then to English.
 * @group Interface
 */
export interface SpeechToTextButtonLabels {
    /** Text of the button while idle, and its accessible name when it has no visible text. */
    start: string;
    /** Text of the button while listening. */
    stop: string;
    /** Text of the disabled button and of its tooltip when the browser cannot recognize speech. */
    unsupported: string;
    /** Accessible name of the button with visible text when the browser cannot recognize speech. `{0}` text of the button, `{1}` the unsupported text. */
    unavailable: string;
    /** Announced when the dictation starts. */
    listening: string;
    /** Announced when the dictation ends. */
    stopped: string;
    /** Announced when the microphone or the speech service is refused. */
    notAllowed: string;
    /** Announced when nothing was heard. */
    noSpeech: string;
    /** Announced when the speech service cannot be reached. */
    network: string;
    /** Announced when no microphone is available. */
    audioCapture: string;
    /** Announced when the language is not supported. */
    languageNotSupported: string;
    /** Announced for any other error. */
    unknown: string;
}

/**
 * Custom start event.
 * @see {@link SpeechToTextButton.onStart}
 * @group Events
 */
export interface SpeechToTextStartEvent {
    /**
     * Options of the dictation.
     */
    options: SpeechToTextOptions;
    /**
     * Browser event that started the dictation, undefined when `start()` is called from code.
     */
    originalEvent?: Event;
}

/**
 * Custom end event.
 * @see {@link SpeechToTextButton.onEnd}
 * @group Events
 */
export interface SpeechToTextEndEvent {
    /**
     * Final text recognized during the dictation.
     */
    transcript: string;
    /**
     * Why the dictation ended: stopped by the user or the code, ended by the engine after a pause, or by an error.
     */
    reason: 'stopped' | 'ended' | 'error';
}

/**
 * Custom error event.
 * @see {@link SpeechToTextButton.onError}
 * @group Events
 */
export interface SpeechToTextErrorEvent {
    /**
     * Reason of the failure.
     */
    error: SpeechToTextErrorCode;
    /**
     * Readable message, from the labels.
     */
    message: string;
    /**
     * Original error of the engine.
     */
    originalError?: unknown;
}

/**
 * Context of the icon template.
 * @group Interface
 */
export interface SpeechToTextButtonIconTemplateContext {
    /**
     * State of the button.
     */
    $implicit: SpeechToTextState;
    /**
     * State of the button.
     */
    state: SpeechToTextState;
    /**
     * Style class of the icon.
     */
    class: string;
}

/**
 * Defines valid templates in SpeechToTextButton.
 * @group Templates
 */
export interface SpeechToTextButtonTemplates {
    /**
     * Custom icon, in place of the microphone, stop and error icons.
     * @param {SpeechToTextButtonIconTemplateContext} context - icon context.
     */
    icon(context: SpeechToTextButtonIconTemplateContext): TemplateRef<SpeechToTextButtonIconTemplateContext>;
}
