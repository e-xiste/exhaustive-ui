import { Component, inject, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { AIAssistAdapter, AIAssistRequest } from '@exhaustive-ui/core/types/aiassist';
import { Observable, of, throwError } from 'rxjs';
import { AI_ASSIST_ADAPTER, AIAssistRequestInit, AIAssistUpdate, fakeAIAssistAdapter, fieldCaretRect, formatAIAssistText, limitWords, parseAIAssistJson, provideAIAssist, replaceFieldText, runAIAssist, toAIAssistAdapter } from './aiassist';

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

const REQUEST: AIAssistRequestInit = { task: 'inline', text: 'Hello', instructions: 'Shorten', context: { action: 'shorten', before: '', after: '', wholeField: true } };

/** Collects the updates of a run until it completes or fails. */
function collect(adapter: AIAssistAdapter) {
    const updates: AIAssistUpdate[] = [];
    let error: unknown = null;
    let completed = false;
    const subscription = runAIAssist(adapter, REQUEST).subscribe({
        next: (update) => updates.push(update),
        error: (e) => (error = e),
        complete: () => (completed = true)
    });
    return {
        updates,
        subscription,
        get error() {
            return error;
        },
        get completed() {
            return completed;
        }
    };
}

@Component({ standalone: true, template: '', providers: [provideAIAssist((request) => `local ${request.text}`)] })
class LocalHost {
    adapter = inject(AI_ASSIST_ADAPTER);
}

describe('AI assist', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
    });

    describe('provideAIAssist', () => {
        it('should provide no adapter by default', () => {
            expect(TestBed.inject(AI_ASSIST_ADAPTER)).toBeNull();
        });

        it('should provide an adapter or a complete function, globally or per component', () => {
            TestBed.resetTestingModule();
            const adapter: AIAssistAdapter = { complete: () => 'global' };
            TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideAIAssist(adapter)] });
            expect(TestBed.inject(AI_ASSIST_ADAPTER)).toBe(adapter);
            const local = TestBed.createComponent(LocalHost).componentInstance.adapter!;
            expect(local.complete({ ...REQUEST, signal: new AbortController().signal } as AIAssistRequest)).toBe('local Hello');
        });

        it('should turn a function into an adapter', () => {
            const complete = () => 'x';
            expect(toAIAssistAdapter(complete)!.complete).toBe(complete);
            expect(toAIAssistAdapter(null)).toBeNull();
        });
    });

    describe('runAIAssist', () => {
        it('should give the request with a signal to the adapter', () => {
            let received: AIAssistRequest | null = null;
            collect({ complete: (request) => ((received = request), 'ok') });
            expect(received!.task).toBe('inline');
            expect(received!.text).toBe('Hello');
            expect(received!.signal).toBeInstanceOf(AbortSignal);
            expect(received!.signal.aborted).toBe(false);
        });

        it('should handle a text', () => {
            const run = collect({ complete: () => 'Hi' });
            expect(run.updates).toEqual([
                { text: 'Hi', done: false },
                { text: 'Hi', done: true }
            ]);
            expect(run.completed).toBe(true);
        });

        it('should handle a promise of a text and of an object', async () => {
            const text = collect({ complete: () => Promise.resolve('Later') });
            const data = collect({ complete: () => Promise.resolve({ name: 'Ada' }) });
            await wait();
            expect(text.updates.at(-1)).toEqual({ text: 'Later', done: true });
            expect(data.updates).toEqual([{ text: '', data: { name: 'Ada' }, done: true }]);
        });

        it('should join the chunks of an Observable', () => {
            const run = collect({ complete: () => of('Hel', 'lo', ' world') });
            expect(run.updates.map((update) => update.text)).toEqual(['Hel', 'Hello', 'Hello world', 'Hello world']);
            expect(run.updates.at(-1)!.done).toBe(true);
        });

        it('should join the chunks of an AsyncIterable', async () => {
            async function* chunks() {
                yield 'A';
                yield 'B';
            }
            const run = collect({ complete: () => chunks() });
            await wait(10);
            expect(run.updates.map((update) => update.text)).toEqual(['A', 'AB', 'AB']);
            expect(run.completed).toBe(true);
        });

        it('should report the errors of every shape', async () => {
            const thrown = collect({
                complete: () => {
                    throw new Error('sync');
                }
            });
            const rejected = collect({ complete: () => Promise.reject(new Error('async')) });
            const failed = collect({ complete: () => throwError(() => new Error('stream')) });
            await wait();
            expect((thrown.error as Error).message).toBe('sync');
            expect((rejected.error as Error).message).toBe('async');
            expect((failed.error as Error).message).toBe('stream');
        });

        it('should abort the signal and stop the stream on unsubscribe', async () => {
            let signal: AbortSignal | null = null;
            let tornDown = false;
            const run = collect({
                complete: (request) => {
                    signal = request.signal;
                    return new Observable<string>(() => () => (tornDown = true));
                }
            });
            run.subscription.unsubscribe();
            expect(signal!.aborted).toBe(true);
            expect(tornDown).toBe(true);
        });

        it('should stop an AsyncIterable on unsubscribe', async () => {
            let returned = false;
            const iterable: AsyncIterable<string> = {
                [Symbol.asyncIterator]: () => ({
                    next: () => new Promise(() => undefined),
                    return: () => {
                        returned = true;
                        return Promise.resolve({ done: true, value: undefined });
                    }
                })
            };
            const run = collect({ complete: () => iterable });
            run.subscription.unsubscribe();
            await wait();
            expect(returned).toBe(true);
        });

        it('should not abort the signal of a complete answer', () => {
            let signal: AbortSignal | null = null;
            const run = collect({ complete: (request) => ((signal = request.signal), 'done') });
            run.subscription.unsubscribe();
            expect(signal!.aborted).toBe(false);
        });
    });

    describe('fakeAIAssistAdapter', () => {
        it('should stream a canned text word by word', async () => {
            const adapter = fakeAIAssistAdapter({ latency: 5, chunkDelay: 5, respond: (request) => `Echo: ${request.text}` });
            const run = collect(adapter);
            expect(run.updates.length).toBe(0);
            await wait(60);
            expect(run.updates.map((update) => update.text)).toEqual(['Echo:', 'Echo: Hello', 'Echo: Hello']);
        });

        it('should answer an object as JSON and fail when respond throws', async () => {
            const data = collect(fakeAIAssistAdapter({ latency: 0, respond: () => ({ city: 'Lyon' }) }));
            const failed = collect(
                fakeAIAssistAdapter({
                    latency: 0,
                    respond: () => {
                        throw new Error('quota');
                    }
                })
            );
            await wait(10);
            expect(parseAIAssistJson(data.updates.at(-1)!.text)).toEqual({ city: 'Lyon' });
            expect((failed.error as Error).message).toBe('quota');
        });

        it('should clear its timers when aborted', async () => {
            let calls = 0;
            const run = collect(fakeAIAssistAdapter({ latency: 5, respond: () => (calls++, 'never') }));
            run.subscription.unsubscribe();
            await wait(20);
            expect(calls).toBe(0);
            expect(run.updates.length).toBe(0);
        });
    });

    describe('Helpers', () => {
        it('should read a JSON object in an answer', () => {
            expect(parseAIAssistJson('```json\n{"a": 1}\n```')).toEqual({ a: 1 });
            expect(parseAIAssistJson('Here: {"a": {"b": 2}} done')).toEqual({ a: { b: 2 } });
            expect(parseAIAssistJson({ a: 1 })).toEqual({ a: 1 });
            expect(parseAIAssistJson('not json')).toBeNull();
            expect(parseAIAssistJson('{broken')).toBeNull();
            expect(parseAIAssistJson([1])).toBeNull();
            expect(parseAIAssistJson(42)).toBeNull();
        });

        it('should format and limit texts', () => {
            expect(formatAIAssistText('{0} of {1}, {0}', 2, 'three')).toBe('2 of three, 2');
            expect(limitWords(' one two  three', 2)).toBe(' one two');
            expect(limitWords('one', 0)).toBe('one');
        });

        it('should replace the text of a field as an edit that can be undone', () => {
            const textarea = document.createElement('textarea');
            document.body.appendChild(textarea);
            textarea.value = 'Hello world';
            let inputs = 0;
            textarea.addEventListener('input', () => inputs++);
            replaceFieldText(textarea, 6, 11, 'there');
            expect(textarea.value).toBe('Hello there');
            expect(textarea.selectionStart).toBe(11);
            expect(inputs).toBe(1);
            expect(document.activeElement).toBe(textarea);
            document.execCommand('undo');
            expect(textarea.value).toBe('Hello world');
            textarea.remove();
        });

        it('should place a character of a field in the viewport', () => {
            const input = document.createElement('input');
            input.style.cssText = 'position: fixed; top: 100px; left: 50px; width: 300px; font: 16px monospace; padding: 4px; border: 1px solid;';
            input.value = 'abcdefghij';
            document.body.appendChild(input);
            const start = fieldCaretRect(input, 0);
            const later = fieldCaretRect(input, 5);
            expect(start.top).toBeGreaterThanOrEqual(100);
            expect(start.bottom).toBeGreaterThan(start.top);
            expect(start.left).toBeGreaterThanOrEqual(50);
            expect(later.left).toBeGreaterThan(start.left + 30);
            input.remove();
        });
    });
});
