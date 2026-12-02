import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, Injectable, InjectionToken, PLATFORM_ID } from '@angular/core';
import type { SpeechToTextAlternative, SpeechToTextErrorCode, SpeechToTextOptions, SpeechToTextProvider, SpeechToTextProviderError, SpeechToTextResult, SpeechToTextSession } from '@exhaustive-ui/core/types/speechtotextbutton';
import { Observable } from 'rxjs';

/** The parts of the Web Speech API that are used, typed here since lib.dom does not declare them in every TypeScript version. */
interface RecognitionAlternativeLike {
    readonly transcript: string;
    readonly confidence: number;
}

interface RecognitionResultLike {
    readonly isFinal: boolean;
    readonly length: number;
    readonly [index: number]: RecognitionAlternativeLike;
}

interface RecognitionEventLike {
    readonly resultIndex: number;
    readonly results: { readonly length: number; readonly [index: number]: RecognitionResultLike };
}

interface RecognitionErrorEventLike {
    readonly error: string;
    readonly message?: string;
}

interface RecognitionLike {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    maxAlternatives: number;
    onresult: ((event: RecognitionEventLike) => void) | null;
    onerror: ((event: RecognitionErrorEventLike) => void) | null;
    onend: (() => void) | null;
    start(): void;
    stop(): void;
    abort(): void;
}

type RecognitionConstructor = new () => RecognitionLike;

const ERROR_CODES: ReadonlySet<string> = new Set<SpeechToTextErrorCode>(['not-allowed', 'service-not-allowed', 'no-speech', 'network', 'audio-capture', 'language-not-supported', 'bad-grammar', 'aborted', 'unsupported', 'unknown']);

/**
 * Returns the SpeechRecognition constructor of a window, prefixed or not, or null.
 * @group Utils
 */
export function speechRecognitionConstructor(win: Window | null | undefined): RecognitionConstructor | null {
    const w = win as unknown as Record<string, RecognitionConstructor | undefined> | null | undefined;
    return (w && (w['SpeechRecognition'] || w['webkitSpeechRecognition'])) || null;
}

/**
 * Normalizes an error of an engine into a SpeechToTextProviderError.
 * @group Utils
 */
export function toSpeechToTextError(error: unknown): SpeechToTextProviderError {
    if (error && typeof error === 'object' && 'error' in error) {
        const code = String((error as { error: unknown }).error);
        const message = (error as { message?: unknown }).message;
        return { error: (ERROR_CODES.has(code) ? code : 'unknown') as SpeechToTextErrorCode, message: typeof message === 'string' && message ? message : undefined };
    }
    if (error instanceof DOMException && error.name === 'NotAllowedError') {
        return { error: 'not-allowed', message: error.message };
    }
    return { error: 'unknown', message: error instanceof Error ? error.message : typeof error === 'string' ? error : undefined };
}

function alternativesOf(result: RecognitionResultLike, max: number): SpeechToTextAlternative[] {
    const alternatives: SpeechToTextAlternative[] = [];
    for (let i = 0; i < Math.min(result.length, Math.max(1, max)); i++) {
        alternatives.push({ transcript: result[i].transcript, confidence: result[i].confidence || 0 });
    }
    return alternatives;
}

/**
 * Speech recognition with the Web Speech API of the browser: `SpeechRecognition`, or `webkitSpeechRecognition` in Chrome, Edge and Safari. Firefox does not implement it. In Chrome and Edge, the browser sends the audio to the speech service of its vendor; Safari may recognize on the device.
 * @group Components
 */
@Injectable({ providedIn: 'root' })
export class WebSpeechToTextProvider implements SpeechToTextProvider {
    private readonly document = inject(DOCUMENT);

    private readonly platformId = inject(PLATFORM_ID);

    isSupported(): boolean {
        return isPlatformBrowser(this.platformId) && speechRecognitionConstructor(this.document.defaultView) !== null;
    }

    start(options: SpeechToTextOptions): SpeechToTextSession {
        const Recognition = isPlatformBrowser(this.platformId) ? speechRecognitionConstructor(this.document.defaultView) : null;
        if (!Recognition) {
            return {
                results: new Observable<SpeechToTextResult>((subscriber) => subscriber.error({ error: 'unsupported' } satisfies SpeechToTextProviderError)),
                stop: () => {},
                abort: () => {}
            };
        }
        const recognition = new Recognition();
        recognition.lang = options.lang;
        recognition.continuous = options.continuous;
        recognition.interimResults = options.interimResults;
        recognition.maxAlternatives = options.maxAlternatives;
        let aborted = false;
        let ended = false;

        const results = new Observable<SpeechToTextResult>((subscriber) => {
            const finals = new Set<number>();
            let lastInterim = '';
            recognition.onresult = (event) => {
                let interim = '';
                let interimAlternatives: SpeechToTextAlternative[] = [];
                let interimCount = 0;
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const result = event.results[i];
                    if (!result || result.length === 0) {
                        continue;
                    }
                    if (result.isFinal) {
                        if (!finals.has(i)) {
                            finals.add(i);
                            lastInterim = '';
                            const alternatives = alternativesOf(result, options.maxAlternatives);
                            subscriber.next({ transcript: alternatives[0].transcript, isFinal: true, alternatives });
                        }
                    } else {
                        interim += result[0].transcript;
                        interimAlternatives = alternativesOf(result, options.maxAlternatives);
                        interimCount++;
                    }
                }
                if (options.interimResults && interim && interim !== lastInterim) {
                    lastInterim = interim;
                    subscriber.next({ transcript: interim, isFinal: false, alternatives: interimCount === 1 ? interimAlternatives : [{ transcript: interim, confidence: 0 }] });
                }
            };
            recognition.onerror = (event) => {
                if (aborted && event.error === 'aborted') {
                    return;
                }
                ended = true;
                subscriber.error(toSpeechToTextError(event));
            };
            recognition.onend = () => {
                ended = true;
                subscriber.complete();
            };
            try {
                recognition.start();
            } catch (error) {
                ended = true;
                subscriber.error(toSpeechToTextError(error));
            }
            return () => {
                recognition.onresult = null;
                recognition.onerror = null;
                recognition.onend = null;
                if (!ended) {
                    aborted = true;
                    recognition.abort();
                }
            };
        });

        return {
            results,
            stop: () => recognition.stop(),
            abort: () => {
                aborted = true;
                recognition.abort();
            }
        };
    }
}

/**
 * Speech recognition engine of the SpeechToTextButton components that have no provider input. Defaults to WebSpeechToTextProvider, the Web Speech API of the browser.
 * @group Constants
 */
export const SPEECH_TO_TEXT_PROVIDER = new InjectionToken<SpeechToTextProvider>('SPEECH_TO_TEXT_PROVIDER', {
    providedIn: 'root',
    factory: () => inject(WebSpeechToTextProvider)
});

/**
 * Joins two texts with a space, unless one of them is empty or the first ends with a space.
 * @group Utils
 */
export function joinTranscript(before: string, text: string): string {
    const next = text.trim();
    if (!next) {
        return before;
    }
    if (!before || /\s$/.test(before)) {
        return before + next;
    }
    return before + ' ' + next;
}

/**
 * Writes a dictation into a text, a field or a model: the final phrases are kept and the interim one is replaced on each result. When the text is edited during the dictation, the next phrases are written after the edit.
 * @group Utils
 */
export class TranscriptWriter {
    private prefix: string;

    private suffix: string;

    private skip = '';

    private lastCommitted = '';

    private lastValue: string;

    /**
     * @param read - Returns the current text.
     * @param write - Writes the new text and the caret position, after the inserted text.
     * @param selection - Range replaced by the dictation, the end of the text by default.
     */
    constructor(
        private readonly read: () => string,
        private readonly write: (value: string, caret: number) => void,
        selection?: [number, number] | null
    ) {
        const value = read() ?? '';
        const start = selection ? Math.min(selection[0], value.length) : value.length;
        const end = selection ? Math.min(Math.max(selection[1], start), value.length) : value.length;
        this.prefix = value.slice(0, start);
        this.suffix = value.slice(end);
        this.lastValue = value;
    }

    /**
     * Writes the final text of the dictation followed by the interim one.
     */
    update(committed: string, interim: string) {
        const current = this.read() ?? '';
        if (current !== this.lastValue) {
            this.prefix = current;
            this.suffix = '';
            this.skip = this.lastCommitted;
        }
        this.lastCommitted = committed;
        const fresh = joinTranscript(committed.slice(this.skip.length).trim(), interim);
        const before = joinTranscript(this.prefix, fresh);
        const value = before + (fresh && this.suffix && !/^\s/.test(this.suffix) ? ' ' : '') + this.suffix;
        if (value !== current) {
            this.write(value, before.length);
        }
        this.lastValue = value;
    }
}
