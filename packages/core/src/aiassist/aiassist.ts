import { InjectionToken, Provider } from '@angular/core';
import type { AIAssistAdapter, AIAssistCompleteFn, AIAssistRequest, AIAssistResponse, FakeAIAssistAdapterOptions } from '@exhaustive-ui/core/types/aiassist';
import { isObservable, Observable, Subscription } from 'rxjs';

/**
 * Adapter of the AI assisted components (InlineAIAssist, SmartPasteButton, SmartTextarea) that have no adapter input. Null by default: provide one with provideAIAssist.
 * @group Constants
 */
export const AI_ASSIST_ADAPTER = new InjectionToken<AIAssistAdapter | null>('AI_ASSIST_ADAPTER', {
    providedIn: 'root',
    factory: () => null
});

/**
 * Provides the adapter of the AI assisted components, in the providers of the application or of a component: `provideAIAssist({ complete: (request) => ... })`.
 * @param adapter - An adapter, or its complete function.
 * @group Functions
 */
export function provideAIAssist(adapter: AIAssistAdapter | AIAssistCompleteFn): Provider {
    return { provide: AI_ASSIST_ADAPTER, useValue: toAIAssistAdapter(adapter) };
}

/**
 * Turns a complete function into an adapter; an adapter is returned as is.
 * @group Functions
 */
export function toAIAssistAdapter(adapter: AIAssistAdapter | AIAssistCompleteFn | null | undefined): AIAssistAdapter | null {
    if (!adapter) {
        return null;
    }
    return typeof adapter === 'function' ? { complete: adapter } : adapter;
}

/**
 * Progress of a request run with runAIAssist.
 * @group Interface
 */
export interface AIAssistUpdate {
    /**
     * Text received so far: the chunks joined, or the whole text.
     */
    text: string;
    /**
     * Structured answer, when the adapter returned an object.
     */
    data?: object;
    /**
     * Whether the answer is complete.
     */
    done: boolean;
}

type DistributiveOmit<T, K extends keyof any> = T extends unknown ? Omit<T, K> : never;

/**
 * A request without its signal: runAIAssist adds one, aborted on unsubscribe.
 * @group Types
 */
export type AIAssistRequestInit = DistributiveOmit<AIAssistRequest, 'signal'>;

const isAsyncIterable = (value: unknown): value is AsyncIterable<string> => !!value && typeof (value as any)[Symbol.asyncIterator] === 'function';

const isPromiseLike = (value: unknown): value is PromiseLike<unknown> => !!value && typeof (value as any).then === 'function';

/**
 * Runs a request with an adapter, whatever the shape of its answer: emits the text received so far on each chunk, then a last update with done true. Unsubscribing aborts the signal of the request.
 * @param adapter - The adapter.
 * @param request - The request, without its signal.
 * @group Functions
 */
export function runAIAssist(adapter: AIAssistAdapter, request: AIAssistRequestInit): Observable<AIAssistUpdate> {
    return new Observable<AIAssistUpdate>((subscriber) => {
        const controller = new AbortController();
        let text = '';
        let finished = false;
        let inner: Subscription | null = null;
        let iterator: AsyncIterator<string> | null = null;

        const append = (chunk: unknown) => {
            if (finished || controller.signal.aborted) {
                return;
            }
            text += chunk == null ? '' : String(chunk);
            subscriber.next({ text, done: false });
        };
        const finish = (data?: object) => {
            if (finished || controller.signal.aborted) {
                return;
            }
            finished = true;
            subscriber.next(data ? { text, data, done: true } : { text, done: true });
            subscriber.complete();
        };
        const fail = (error: unknown) => {
            if (finished || controller.signal.aborted) {
                return;
            }
            finished = true;
            subscriber.error(error);
        };
        const handle = (response: AIAssistResponse | unknown) => {
            if (isObservable(response)) {
                inner = response.subscribe({ next: append, error: fail, complete: () => finish() });
            } else if (isAsyncIterable(response)) {
                iterator = response[Symbol.asyncIterator]();
                const pull = (): Promise<void> =>
                    iterator!.next().then((result) => {
                        if (result.done) {
                            finish();
                        } else {
                            append(result.value);
                            return pull();
                        }
                    });
                pull().catch(fail);
            } else if (isPromiseLike(response)) {
                response.then(handle, fail);
            } else if (typeof response === 'string') {
                append(response);
                finish();
            } else if (response && typeof response === 'object') {
                finish(response);
            } else {
                finish();
            }
        };

        try {
            handle(adapter.complete({ ...request, signal: controller.signal } as AIAssistRequest));
        } catch (error) {
            fail(error);
        }

        return () => {
            if (!finished) {
                controller.abort();
            }
            inner?.unsubscribe();
            const it = iterator as AsyncIterator<string> | null;
            if (!finished && it?.return) {
                Promise.resolve()
                    .then(() => it.return!())
                    .catch(() => undefined);
            }
        };
    });
}

/**
 * Reads the JSON object of an answer: the object itself, or the first JSON object of a text, with or without a Markdown code fence around it. Null when there is none.
 * @group Functions
 */
export function parseAIAssistJson(answer: unknown): Record<string, unknown> | null {
    if (answer && typeof answer === 'object') {
        return Array.isArray(answer) ? null : (answer as Record<string, unknown>);
    }
    if (typeof answer !== 'string') {
        return null;
    }
    const start = answer.indexOf('{');
    const end = answer.lastIndexOf('}');
    if (start === -1 || end <= start) {
        return null;
    }
    try {
        const value = JSON.parse(answer.slice(start, end + 1));
        return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    } catch {
        return null;
    }
}

/**
 * An adapter that answers without any model, for demos and tests: the respond function gives a canned answer, a text streamed word by word or an object returned at once, after a short latency. Throwing in respond simulates an error.
 * @group Functions
 */
export function fakeAIAssistAdapter(options: FakeAIAssistAdapterOptions): AIAssistAdapter {
    const latency = options.latency ?? 300;
    const chunkDelay = options.chunkDelay ?? 40;
    return {
        complete: (request) =>
            new Observable<string>((subscriber) => {
                const timers: ReturnType<typeof setTimeout>[] = [];
                const later = (delay: number, fn: () => void) => timers.push(setTimeout(fn, delay));
                later(latency, () => {
                    let answer: string | object | null | undefined;
                    try {
                        answer = options.respond(request);
                    } catch (error) {
                        subscriber.error(error);
                        return;
                    }
                    if (answer && typeof answer === 'object') {
                        subscriber.next(JSON.stringify(answer));
                        subscriber.complete();
                        return;
                    }
                    const text = typeof answer === 'string' ? answer : '';
                    const chunks = chunkDelay > 0 ? (text.match(/\s*\S+/g) ?? []) : [text];
                    const trailing = chunkDelay > 0 ? (text.match(/\s+$/)?.[0] ?? '') : '';
                    if (trailing) {
                        chunks.push(trailing);
                    }
                    chunks.forEach((chunk, index) => later(chunkDelay * index, () => subscriber.next(chunk)));
                    later(chunkDelay * chunks.length, () => subscriber.complete());
                });
                return () => timers.forEach((timer) => clearTimeout(timer));
            })
    };
}

/**
 * Replaces a range of the text of an input or a textarea, through the editing commands of the browser when it has them, so that the change can be undone with Ctrl+Z or ⌘Z, and with setRangeText otherwise. An input event is dispatched either way, so that forms see the change. The caret ends after the text.
 * @param field - The input or the textarea.
 * @param start - Start of the replaced range.
 * @param end - End of the replaced range.
 * @param text - The new text.
 * @group Functions
 */
export function replaceFieldText(field: HTMLInputElement | HTMLTextAreaElement, start: number, end: number, text: string): void {
    const doc = field.ownerDocument;
    const expected = field.value.slice(0, start) + text + field.value.slice(end);
    try {
        if (doc.activeElement !== field) {
            field.focus({ preventScroll: true });
        }
        field.setSelectionRange(start, end);
        // execCommand is deprecated but remains the only way to edit a field with the native undo stack
        if (doc.activeElement === field && (doc as any).execCommand?.('insertText', false, text) && field.value === expected) {
            return;
        }
    } catch {
        // inputs such as email or number have no selection
    }
    if (field.value !== expected) {
        try {
            field.setRangeText(text, start, end, 'end');
        } catch {
            field.value = expected;
        }
        field.dispatchEvent(new Event('input', { bubbles: true }));
    }
}

const CARET_PROPERTIES = [
    'direction',
    'boxSizing',
    'width',
    'borderTopWidth',
    'borderRightWidth',
    'borderBottomWidth',
    'borderLeftWidth',
    'borderStyle',
    'paddingTop',
    'paddingRight',
    'paddingBottom',
    'paddingLeft',
    'fontStyle',
    'fontVariant',
    'fontWeight',
    'fontStretch',
    'fontSize',
    'lineHeight',
    'fontFamily',
    'textAlign',
    'textTransform',
    'textIndent',
    'letterSpacing',
    'wordSpacing',
    'tabSize'
] as const;

/**
 * Position in the viewport of a character of an input or a textarea, measured on a hidden copy of the field, clamped to the field: its left edge (right edge in a right-to-left field) and the top and bottom of its line.
 * @group Functions
 */
export function fieldCaretRect(field: HTMLInputElement | HTMLTextAreaElement, position: number): { top: number; bottom: number; left: number } {
    const doc = field.ownerDocument;
    const view = doc.defaultView!;
    const computed = view.getComputedStyle(field);
    const rect = field.getBoundingClientRect();
    const mirror = doc.createElement('div');
    const style = mirror.style as any;
    CARET_PROPERTIES.forEach((property) => (style[property] = (computed as any)[property]));
    style.position = 'absolute';
    style.visibility = 'hidden';
    style.top = '0';
    style.left = '-9999px';
    style.overflow = 'hidden';
    const multiline = field.tagName === 'TEXTAREA';
    style.whiteSpace = multiline ? 'pre-wrap' : 'pre';
    style.overflowWrap = multiline ? 'break-word' : 'normal';
    if (multiline && field.scrollHeight > field.clientHeight) {
        style.overflowY = 'scroll';
    }
    const value = field.value;
    mirror.textContent = value.slice(0, position);
    const marker = doc.createElement('span');
    marker.textContent = value.slice(position, position + 1) || '.';
    mirror.appendChild(marker);
    doc.body.appendChild(mirror);
    const rtl = computed.direction === 'rtl';
    const lineHeight = parseFloat(computed.lineHeight) || marker.offsetHeight;
    const top = Math.min(Math.max(rect.top + marker.offsetTop + (parseFloat(computed.borderTopWidth) || 0) - field.scrollTop, rect.top), rect.bottom - lineHeight);
    const left = Math.min(Math.max(rect.left + marker.offsetLeft + (rtl ? marker.offsetWidth : 0) + (parseFloat(computed.borderLeftWidth) || 0) - field.scrollLeft, rect.left), rect.right);
    doc.body.removeChild(mirror);
    return { top, bottom: top + lineHeight, left };
}

/**
 * Replaces `{0}`, `{1}`... in a text with the values.
 */
export function formatAIAssistText(text: string, ...values: (string | number)[]): string {
    return values.reduce<string>((acc, value, index) => acc.split(`{${index}}`).join(String(value)), text);
}

/**
 * Words of a text, at most max, keeping its spacing.
 */
export function limitWords(text: string, max: number): string {
    if (!max || max < 1) {
        return text;
    }
    const words = text.match(/\s*\S+/g) ?? [];
    return words.length > max ? words.slice(0, max).join('') : text;
}
