import { Component, ElementRef, PLATFORM_ID, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { SpeechToTextEndEvent, SpeechToTextErrorEvent, SpeechToTextOptions, SpeechToTextProvider, SpeechToTextResult, SpeechToTextStartEvent } from '@exhaustive-ui/core/types/speechtotextbutton';
import { Subject } from 'rxjs';
import { joinTranscript, SPEECH_TO_TEXT_PROVIDER, speechRecognitionConstructor, toSpeechToTextError, TranscriptWriter, WebSpeechToTextProvider } from './speechrecognition';
import { SpeechToText, SpeechToTextButton } from './speechtotextbutton';

const MIC_PATH = 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3';
const STOP_PATH = 'M8 8h8v8H8z';
const ERROR_PATH = MIC_PATH + 'M3 3l18 18';

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

/** A fake SpeechRecognition: tests drive its events. */
class MockRecognition {
    static instances: MockRecognition[] = [];

    lang = '';
    continuous = false;
    interimResults = false;
    maxAlternatives = 1;
    onresult: ((event: unknown) => void) | null = null;
    onerror: ((event: unknown) => void) | null = null;
    onend: (() => void) | null = null;
    started = false;
    stopped = false;
    aborted = false;
    results: { isFinal: boolean; alternatives: { transcript: string; confidence: number }[] }[] = [];

    constructor() {
        MockRecognition.instances.push(this);
    }

    start() {
        if (this.started) {
            throw new DOMException('already started', 'InvalidStateError');
        }
        this.started = true;
    }

    stop() {
        this.stopped = true;
    }

    abort() {
        this.aborted = true;
        this.onerror?.({ error: 'aborted', message: '' });
        this.onend?.();
    }

    /** Sets the result at an index, as the browser does, and fires a result event from there. */
    say(index: number, transcript: string, isFinal: boolean, alternatives: { transcript: string; confidence: number }[] = []) {
        this.results[index] = { isFinal, alternatives: [{ transcript, confidence: 0.9 }, ...alternatives] };
        this.results.length = index + 1;
        const results = this.results.map((r) => Object.assign([...r.alternatives], { isFinal: r.isFinal }));
        this.onresult?.({ resultIndex: index, results });
    }

    fail(error: string) {
        this.onerror?.({ error, message: `engine: ${error}` });
        this.onend?.();
    }

    end() {
        this.onend?.();
    }
}

const RECOGNITION_KEYS = ['SpeechRecognition', 'webkitSpeechRecognition'] as const;
let savedDescriptors: Record<string, PropertyDescriptor | undefined> = {};

/** Installs or removes the SpeechRecognition constructors of window; restoreRecognition() puts the originals back. */
function mockRecognition(mode: 'standard' | 'webkit' | 'none' = 'standard') {
    for (const key of RECOGNITION_KEYS) {
        if (!(key in savedDescriptors)) {
            savedDescriptors[key] = Object.getOwnPropertyDescriptor(window, key);
        }
        const install = (mode === 'standard' && key === 'SpeechRecognition') || (mode === 'webkit' && key === 'webkitSpeechRecognition');
        Object.defineProperty(window, key, { configurable: true, writable: true, value: install ? MockRecognition : undefined });
    }
    MockRecognition.instances = [];
}

function restoreRecognition() {
    for (const key of RECOGNITION_KEYS) {
        const descriptor = savedDescriptors[key];
        if (descriptor) {
            Object.defineProperty(window, key, descriptor);
        } else {
            delete (window as unknown as Record<string, unknown>)[key];
        }
    }
    savedDescriptors = {};
    MockRecognition.instances = [];
}

const last = () => MockRecognition.instances[MockRecognition.instances.length - 1];

/** A provider driven by subjects, as an application would write one for its own engine. */
class FakeProvider implements SpeechToTextProvider {
    supported = true;
    options: SpeechToTextOptions[] = [];
    results = new Subject<SpeechToTextResult>();
    stop = vi.fn(() => this.results.complete());
    abort = vi.fn();
    throwOnStart = false;

    isSupported() {
        return this.supported;
    }

    start(options: SpeechToTextOptions) {
        if (this.throwOnStart) {
            throw new Error('no engine');
        }
        this.options.push(options);
        this.results = new Subject<SpeechToTextResult>();
        return { results: this.results.asObservable(), stop: this.stop, abort: this.abort };
    }
}

@Component({
    standalone: true,
    imports: [SpeechToTextButton, SpeechToText, FormsModule],
    template: `
        <textarea #plain aria-label="Plain" [value]="'Hello'"></textarea>
        <textarea pSpeechToText #notes="pSpeechToText" aria-label="Notes" [(ngModel)]="text"></textarea>
        <input id="stt-selector-target" aria-label="Selector" />
        <p-speech-to-text-button id="b-plain" [for]="plain" />
        <p-speech-to-text-button id="b-directive" [for]="notes" />
        <p-speech-to-text-button id="b-selector" for="#stt-selector-target" />
        <p-speech-to-text-button id="b-ref" [for]="plainRef()" />
    `
})
class TargetHost {
    text = '';
    readonly plainRef = viewChild<ElementRef<HTMLTextAreaElement>>('plain');
}

@Component({
    standalone: true,
    imports: [SpeechToTextButton],
    template: `<p-speech-to-text-button [(transcript)]="text" [continuous]="true" />`
})
class ModelHost {
    text = signal('Note:');
}

@Component({
    standalone: true,
    imports: [SpeechToTextButton],
    template: `
        <p-speechtotextbutton>
            <ng-template #icon let-state let-iconClass="class">
                <span class="custom-icon" [class]="iconClass" [attr.data-state]="state"></span>
            </ng-template>
        </p-speechtotextbutton>
    `
})
class TemplateHost {}

describe('SpeechToTextButton', () => {
    let fixture: ComponentFixture<SpeechToTextButton>;
    let component: SpeechToTextButton;
    let host: HTMLElement;
    let results: SpeechToTextResult[];
    let starts: SpeechToTextStartEvent[];
    let ends: SpeechToTextEndEvent[];
    let errors: SpeechToTextErrorEvent[];

    const button = () => host.querySelector('button') as HTMLButtonElement;
    const label = () => host.querySelector('.p-button-label') as HTMLElement | null;
    const iconPath = () => host.querySelector('svg.p-speechtotextbutton-icon path')!.getAttribute('d');
    const liveRegion = () => host.querySelector('[aria-live="polite"]') as HTMLElement;
    const stable = async () => {
        await wait();
        await fixture.whenStable();
    };
    const click = async () => {
        button().click();
        await stable();
    };

    async function create(mode: 'standard' | 'webkit' | 'none' = 'standard', providers: unknown[] = []) {
        mockRecognition(mode);
        await TestBed.configureTestingModule({
            imports: [SpeechToTextButton, TargetHost, ModelHost, TemplateHost],
            providers: [provideZonelessChangeDetection(), ...(providers as never[])]
        }).compileComponents();
        fixture = TestBed.createComponent(SpeechToTextButton);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        results = [];
        starts = [];
        ends = [];
        errors = [];
        component.onResult.subscribe((e) => results.push(e));
        component.onStart.subscribe((e) => starts.push(e));
        component.onEnd.subscribe((e) => ends.push(e));
        component.onError.subscribe((e) => errors.push(e));
        document.body.appendChild(host);
        await fixture.whenStable();
    }

    afterEach(() => {
        host?.remove();
        document.querySelectorAll('.p-tooltip').forEach((el) => el.remove());
        restoreRecognition();
        vi.restoreAllMocks();
    });

    describe('Rendering', () => {
        beforeEach(() => create());

        it('renders a secondary button with the microphone and the Start dictation text', () => {
            expect(host.classList).toContain('p-speechtotextbutton');
            expect(button().classList).toContain('p-button');
            expect(button().classList).toContain('p-speechtotextbutton-button');
            expect(button().classList).toContain('p-button-secondary');
            expect(button().getAttribute('type')).toBe('button');
            expect(button().disabled).toBe(false);
            expect(label()!.textContent!.trim()).toBe('Start dictation');
            expect(iconPath()).toBe(MIC_PATH);
            expect(host.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
            expect(host.getAttribute('data-p-state')).toBe('idle');
            expect(component.isSupported()).toBe(true);
        });

        it('is a toggle button that is not pressed', () => {
            expect(button().getAttribute('aria-pressed')).toBe('false');
            expect(button().hasAttribute('aria-label')).toBe(false);
        });

        it('shows only the icon with the text as accessible name', async () => {
            fixture.componentRef.setInput('iconOnly', true);
            await stable();

            expect(label()).toBeNull();
            expect(button().getAttribute('aria-label')).toBe('Start dictation');
            expect(button().classList).toContain('p-button-icon-only');
        });

        it('uses ariaLabel as accessible name while idle', async () => {
            fixture.componentRef.setInput('iconOnly', true);
            fixture.componentRef.setInput('ariaLabel', 'Dictate the message');
            await stable();
            expect(button().getAttribute('aria-label')).toBe('Dictate the message');

            await click();
            expect(button().getAttribute('aria-label')).toBe('Stop dictation');
        });

        it('applies the button styles', async () => {
            fixture.componentRef.setInput('severity', 'contrast');
            fixture.componentRef.setInput('variant', 'text');
            fixture.componentRef.setInput('size', 'small');
            fixture.componentRef.setInput('rounded', true);
            fixture.componentRef.setInput('raised', true);
            await stable();

            const classes = button().classList;
            expect(classes).toContain('p-button-contrast');
            expect(classes).toContain('p-button-text');
            expect(classes).toContain('p-button-sm');
            expect(classes).toContain('p-button-rounded');
            expect(classes).toContain('p-button-raised');
        });

        it('supports the legacy selector and an icon template', async () => {
            const templateFixture = TestBed.createComponent(TemplateHost);
            await templateFixture.whenStable();
            const icon = (templateFixture.nativeElement as HTMLElement).querySelector('.custom-icon') as HTMLElement;

            expect(icon).not.toBeNull();
            expect(icon.getAttribute('data-state')).toBe('idle');
            expect(icon.classList).toContain('p-speechtotextbutton-icon');
        });
    });

    describe('Dictation with the Web Speech API', () => {
        beforeEach(() => create());

        it('starts on click with the options', async () => {
            fixture.componentRef.setInput('lang', 'fr-FR');
            fixture.componentRef.setInput('continuous', true);
            fixture.componentRef.setInput('interimResults', false);
            fixture.componentRef.setInput('maxAlternatives', 3);
            await stable();
            await click();

            const recognition = last();
            expect(recognition.started).toBe(true);
            expect(recognition.lang).toBe('fr-FR');
            expect(recognition.continuous).toBe(true);
            expect(recognition.interimResults).toBe(false);
            expect(recognition.maxAlternatives).toBe(3);
            expect(starts.length).toBe(1);
            expect(starts[0].options).toEqual({ lang: 'fr-FR', continuous: true, interimResults: false, maxAlternatives: 3 });
            expect(starts[0].originalEvent).toBeInstanceOf(MouseEvent);
        });

        it('shows the listening state', async () => {
            await click();

            expect(component.state()).toBe('listening');
            expect(host.getAttribute('data-p-state')).toBe('listening');
            expect(host.classList).toContain('p-speechtotextbutton-listening');
            expect(button().getAttribute('aria-pressed')).toBe('true');
            expect(button().classList).toContain('p-button-danger');
            expect(label()!.textContent!.trim()).toBe('Stop dictation');
            expect(iconPath()).toBe(STOP_PATH);
            expect(liveRegion().textContent!.trim()).toBe('Listening');
        });

        it('keeps the severity while listening when listeningSeverity is null', async () => {
            fixture.componentRef.setInput('listeningSeverity', null);
            await stable();
            await click();

            expect(button().classList).toContain('p-button-secondary');
        });

        it('defaults the language to the lang of the document, then of the browser', async () => {
            const html = document.documentElement;
            const previous = html.getAttribute('lang');
            try {
                html.setAttribute('lang', 'de-DE');
                await click();
                expect(last().lang).toBe('de-DE');
                await click();
                last().end();

                html.removeAttribute('lang');
                component.start();
                expect(last().lang).toBe(navigator.language);
            } finally {
                previous === null ? html.removeAttribute('lang') : html.setAttribute('lang', previous);
            }
        });

        it('emits interim then final results and keeps the transcript', async () => {
            fixture.componentRef.setInput('maxAlternatives', 2);
            await stable();
            await click();
            const recognition = last();

            recognition.say(0, 'hello', false);
            await stable();
            expect(component.interimTranscript()).toBe('hello');
            expect(component.transcript()).toBe('hello');

            recognition.say(0, 'hello world', true, [{ transcript: 'hello word', confidence: 0.4 }]);
            await stable();
            expect(component.interimTranscript()).toBe('');
            expect(component.transcript()).toBe('hello world');

            expect(results).toEqual([
                { transcript: 'hello', isFinal: false, alternatives: [{ transcript: 'hello', confidence: 0.9 }] },
                {
                    transcript: 'hello world',
                    isFinal: true,
                    alternatives: [
                        { transcript: 'hello world', confidence: 0.9 },
                        { transcript: 'hello word', confidence: 0.4 }
                    ]
                }
            ]);
        });

        it('joins the phrases of a continuous dictation', async () => {
            fixture.componentRef.setInput('continuous', true);
            await stable();
            await click();
            const recognition = last();

            recognition.say(0, 'first phrase', true);
            recognition.say(1, ' second', false);
            await stable();
            expect(component.transcript()).toBe('first phrase second');

            recognition.say(1, ' second phrase', true);
            await stable();
            expect(component.transcript()).toBe('first phrase second phrase');
            expect(results.filter((r) => r.isFinal).length).toBe(2);
        });

        it('does not repeat a final result', async () => {
            await click();
            const recognition = last();
            recognition.say(0, 'once', true);
            recognition.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: 'once', confidence: 1 }], { isFinal: true })] });
            await stable();

            expect(results.length).toBe(1);
            expect(component.transcript()).toBe('once');
        });

        it('appends to the transcript of a previous dictation', async () => {
            await click();
            last().say(0, 'one', true);
            last().end();
            await stable();
            await click();
            last().say(0, 'two', true);
            await stable();

            expect(component.transcript()).toBe('one two');
        });

        it('stops on a second click and still writes the last phrase', async () => {
            await click();
            const recognition = last();
            recognition.say(0, 'almost', false);
            await click();

            expect(recognition.stopped).toBe(true);
            expect(component.state()).toBe('idle');
            expect(button().getAttribute('aria-pressed')).toBe('false');
            expect(ends.length).toBe(0);

            recognition.say(0, 'almost done', true);
            recognition.end();
            await stable();

            expect(component.transcript()).toBe('almost done');
            expect(ends).toEqual([{ transcript: 'almost done', reason: 'stopped' }]);
            expect(liveRegion().textContent!.trim()).toBe('Dictation stopped');
        });

        it('stops with Escape on the button', async () => {
            await click();
            const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
            button().dispatchEvent(event);
            await stable();

            expect(last().stopped).toBe(true);
            expect(event.defaultPrevented).toBe(true);
            expect(component.state()).toBe('idle');
        });

        it('lets Escape through while idle', async () => {
            const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
            button().dispatchEvent(event);

            expect(event.defaultPrevented).toBe(false);
        });

        it('ends after a pause and keeps an interim text left', async () => {
            await click();
            last().say(0, 'pending words', false);
            last().end();
            await stable();

            expect(component.state()).toBe('idle');
            expect(component.transcript()).toBe('pending words');
            expect(ends).toEqual([{ transcript: 'pending words', reason: 'ended' }]);
        });

        it('aborts and drops the interim text', async () => {
            await click();
            last().say(0, 'kept', true);
            last().say(1, 'dropped', false);
            await stable();
            component.abort();
            await stable();

            expect(last().aborted).toBe(true);
            expect(component.transcript()).toBe('kept');
            expect(errors.length).toBe(0);
            expect(ends).toEqual([{ transcript: 'kept', reason: 'stopped' }]);
        });

        it('aborts the previous engine when a new dictation starts before the end', async () => {
            await click();
            const first = last();
            await click();
            expect(first.stopped).toBe(true);

            await click();
            expect(MockRecognition.instances.length).toBe(2);
            expect(first.aborted).toBe(true);
            expect(component.state()).toBe('listening');
        });

        it('aborts on destroy', async () => {
            await click();
            const recognition = last();
            fixture.destroy();

            expect(recognition.aborted).toBe(true);
        });

        it('does not start when disabled and stops when disabled while listening', async () => {
            fixture.componentRef.setInput('disabled', true);
            await stable();
            expect(button().disabled).toBe(true);
            expect(component.start()).toBe(false);
            expect(MockRecognition.instances.length).toBe(0);

            fixture.componentRef.setInput('disabled', false);
            await stable();
            await click();
            fixture.componentRef.setInput('disabled', true);
            await stable();

            expect(last().stopped).toBe(true);
            expect(component.state()).toBe('idle');
        });

        it('does not announce when announce is false', async () => {
            fixture.componentRef.setInput('announce', false);
            await stable();
            await click();

            expect(liveRegion().textContent!.trim()).toBe('');
        });
    });

    describe('Errors', () => {
        beforeEach(() => create());

        const cases: [string, string, string][] = [
            ['not-allowed', 'not-allowed', 'Microphone access was denied'],
            ['service-not-allowed', 'service-not-allowed', 'Microphone access was denied'],
            ['no-speech', 'no-speech', 'No speech was detected'],
            ['network', 'network', 'The speech service could not be reached'],
            ['audio-capture', 'audio-capture', 'No microphone was found'],
            ['language-not-supported', 'language-not-supported', 'This language is not supported'],
            ['something-new', 'unknown', 'Dictation failed']
        ];

        for (const [engineError, code, message] of cases) {
            it(`reports ${engineError} with a readable message`, async () => {
                await click();
                last().fail(engineError);
                await stable();

                expect(errors.length).toBe(1);
                expect(errors[0].error).toBe(code);
                expect(errors[0].message).toBe(message);
                expect(errors[0].originalError).toEqual({ error: code, message: `engine: ${engineError}` });
                expect(component.error()).toBe(code);
            });
        }

        it('shows the error state, announces it, then goes back to idle', async () => {
            fixture.componentRef.setInput('errorDuration', 30);
            await stable();
            await click();
            last().say(0, 'partial', false);
            last().fail('network');
            await stable();

            expect(component.state()).toBe('error');
            expect(host.classList).toContain('p-speechtotextbutton-error');
            expect(iconPath()).toBe(ERROR_PATH);
            expect(button().getAttribute('aria-pressed')).toBe('false');
            expect(label()!.textContent!.trim()).toBe('Start dictation');
            expect(liveRegion().textContent!.trim()).toBe('The speech service could not be reached');
            expect(component.transcript()).toBe('');
            expect(ends).toEqual([{ transcript: '', reason: 'error' }]);

            await wait(60);
            await fixture.whenStable();
            expect(component.state()).toBe('idle');
        });

        it('starts again after an error', async () => {
            await click();
            last().fail('no-speech');
            await stable();
            await click();

            expect(component.state()).toBe('listening');
            expect(component.error()).toBeNull();
        });

        it('reports an engine that refuses to start', async () => {
            await click();
            last().end();
            const original = MockRecognition.prototype.start;
            MockRecognition.prototype.start = function () {
                throw new DOMException('denied', 'NotAllowedError');
            };
            try {
                component.start();
                await stable();
            } finally {
                MockRecognition.prototype.start = original;
            }

            expect(errors.at(-1)!.error).toBe('not-allowed');
            expect(component.state()).toBe('error');
        });
    });

    describe('Unsupported browsers', () => {
        it('is disabled and says why when there is no SpeechRecognition', async () => {
            await create('none');

            expect(component.isSupported()).toBe(false);
            expect(button().disabled).toBe(true);
            expect(button().hasAttribute('aria-pressed')).toBe(false);
            expect(button().getAttribute('aria-label')).toBe('Start dictation (Dictation is not supported in this browser)');
            expect(host.classList).toContain('p-speechtotextbutton-unsupported');
            expect(host.querySelector('.p-speechtotextbutton-tooltip-target')).not.toBeNull();
            expect(component.start()).toBe(false);
        });

        it('names an icon only button with the reason', async () => {
            await create('none');
            fixture.componentRef.setInput('iconOnly', true);
            await stable();

            expect(button().getAttribute('aria-label')).toBe('Dictation is not supported in this browser');
        });

        it('shows the reason in a tooltip on hover', async () => {
            await create('none');
            const target = host.querySelector('.p-speechtotextbutton-tooltip-target') as HTMLElement;
            target.dispatchEvent(new MouseEvent('mouseenter'));
            await wait(50);

            expect(document.querySelector('.p-tooltip')?.textContent).toContain('Dictation is not supported in this browser');
        });

        it('uses the prefixed webkitSpeechRecognition', async () => {
            await create('webkit');

            expect(component.isSupported()).toBe(true);
            await click();
            expect(last().started).toBe(true);
        });
    });

    describe('Custom provider', () => {
        it('uses the provider input instead of the browser', async () => {
            await create('none');
            const provider = new FakeProvider();
            fixture.componentRef.setInput('provider', provider);
            fixture.componentRef.setInput('lang', 'es-ES');
            await stable();

            expect(component.isSupported()).toBe(true);
            await click();
            expect(provider.options).toEqual([{ lang: 'es-ES', continuous: false, interimResults: true, maxAlternatives: 1 }]);

            provider.results.next({ transcript: 'hola', isFinal: false, alternatives: [] });
            provider.results.next({ transcript: 'hola mundo', isFinal: true, alternatives: [] });
            await stable();
            expect(component.transcript()).toBe('hola mundo');

            await click();
            expect(provider.stop).toHaveBeenCalled();
            expect(ends).toEqual([{ transcript: 'hola mundo', reason: 'stopped' }]);
        });

        it('is disabled when the provider is not supported', async () => {
            await create();
            const provider = new FakeProvider();
            provider.supported = false;
            fixture.componentRef.setInput('provider', provider);
            await stable();

            expect(button().disabled).toBe(true);
        });

        it('reports errors of the provider', async () => {
            await create('none');
            const provider = new FakeProvider();
            fixture.componentRef.setInput('provider', provider);
            await stable();
            await click();
            provider.results.error({ error: 'network', message: 'offline' });
            await stable();

            expect(errors[0].error).toBe('network');
            expect(component.state()).toBe('error');
        });

        it('reports a provider that throws on start', async () => {
            await create('none');
            const provider = new FakeProvider();
            provider.throwOnStart = true;
            fixture.componentRef.setInput('provider', provider);
            await stable();

            expect(component.start()).toBe(false);
            expect(errors[0].error).toBe('unknown');
            expect(errors[0].message).toBe('Dictation failed');
            expect(starts.length).toBe(0);
        });

        it('uses the provider of the SPEECH_TO_TEXT_PROVIDER token', async () => {
            const provider = new FakeProvider();
            await create('none', [{ provide: SPEECH_TO_TEXT_PROVIDER, useValue: provider }]);

            expect(component.isSupported()).toBe(true);
            await click();
            expect(provider.options.length).toBe(1);
        });

        it('aborts the provider session on destroy', async () => {
            await create('none');
            const provider = new FakeProvider();
            fixture.componentRef.setInput('provider', provider);
            await stable();
            await click();
            fixture.destroy();

            expect(provider.abort).toHaveBeenCalled();
        });
    });

    describe('Labels', () => {
        beforeEach(() => create());

        it('merges the labels input', async () => {
            fixture.componentRef.setInput('labels', { start: 'Dictate', stop: 'Done', listening: 'Speak now' });
            await stable();
            expect(label()!.textContent!.trim()).toBe('Dictate');

            await click();
            expect(label()!.textContent!.trim()).toBe('Done');
            expect(liveRegion().textContent!.trim()).toBe('Speak now');
        });

        it('reads the dictation keys of the aria translation', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ aria: { ...config.translation.aria, startDictation: 'Diktieren', stopDictation: 'Diktat beenden', dictationStarted: 'Hört zu', dictationStopped: 'Diktat beendet' } });
            await stable();
            expect(label()!.textContent!.trim()).toBe('Diktieren');

            await click();
            expect(label()!.textContent!.trim()).toBe('Diktat beenden');
            expect(liveRegion().textContent!.trim()).toBe('Hört zu');

            await click();
            last().end();
            await stable();
            expect(liveRegion().textContent!.trim()).toBe('Diktat beendet');
        });

        it('translates the error messages through labels', async () => {
            fixture.componentRef.setInput('labels', { noSpeech: 'Rien entendu' });
            await stable();
            await click();
            last().fail('no-speech');
            await stable();

            expect(errors[0].message).toBe('Rien entendu');
        });

        it('shows the text in a tooltip on focus and the error after a failure', async () => {
            fixture.componentRef.setInput('tooltip', true);
            fixture.componentRef.setInput('iconOnly', true);
            await stable();
            const target = host.querySelector('.p-speechtotextbutton-tooltip-target') as HTMLElement;
            target.dispatchEvent(new MouseEvent('mouseenter'));
            await wait(50);
            expect(document.querySelector('.p-tooltip')?.textContent).toContain('Start dictation');
            expect(component.tooltipText()).toBe('Start dictation');

            await click();
            last().fail('audio-capture');
            await stable();
            expect(component.tooltipText()).toBe('No microphone was found');
        });
    });

    describe('Translation', () => {
        it('uses the speechToTextButton section of the translation and follows its changes', async () => {
            await create();
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ speechToTextButton: { start: 'Dicter' } });
            await stable();
            expect(label()!.textContent!.trim()).toBe('Dicter');

            config.setTranslation({ speechToTextButton: { start: 'Lancer la dictée', stop: 'Arrêter la dictée' } });
            await stable();
            expect(label()!.textContent!.trim()).toBe('Lancer la dictée');
            await click();
            expect(label()!.textContent!.trim()).toBe('Arrêter la dictée');
        });

        it('prefers the section to the dictation keys of aria, and the labels input to both', async () => {
            await create();
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ aria: { startDictation: 'Diktieren', stopDictation: 'Diktat beenden' }, speechToTextButton: { start: 'Dicter' } });
            await stable();
            expect(label()!.textContent!.trim()).toBe('Dicter');

            fixture.componentRef.setInput('labels', { start: 'Parler' });
            await stable();
            expect(label()!.textContent!.trim()).toBe('Parler');

            await click();
            expect(label()!.textContent!.trim()).toBe('Diktat beenden');
        });

        it('translates the error messages through the section', async () => {
            await create();
            TestBed.inject(Exhaustive).setTranslation({ speechToTextButton: { noSpeech: 'Rien entendu' } });
            await stable();
            await click();
            last().fail('no-speech');
            await stable();

            expect(errors[0].message).toBe('Rien entendu');
        });

        it('translates the accessible name of an unsupported button', async () => {
            await create('none');
            TestBed.inject(Exhaustive).setTranslation({ speechToTextButton: { start: 'Dicter', unsupported: 'Dictée indisponible', unavailable: '{0} : {1}' } });
            await stable();

            expect(button().getAttribute('aria-label')).toBe('Dicter : Dictée indisponible');
        });
    });

    describe('Pass through and unstyled', () => {
        beforeEach(() => create());

        it('passes attributes to the parts', async () => {
            fixture.componentRef.setInput('pt', {
                root: { 'data-test': 'root' },
                pcButton: { root: { 'data-test': 'button' } },
                icon: { 'data-test': 'icon' },
                liveRegion: { 'data-test': 'live' }
            });
            await stable();

            expect(host.getAttribute('data-test')).toBe('root');
            expect(button().getAttribute('data-test')).toBe('button');
            expect(host.querySelector('svg[data-test="icon"]')).not.toBeNull();
            expect(liveRegion().getAttribute('data-test')).toBe('live');
        });

        it('has no classes when unstyled', async () => {
            fixture.componentRef.setInput('unstyled', true);
            await stable();

            expect(host.classList).not.toContain('p-speechtotextbutton');
            expect(button().classList).not.toContain('p-button');
            expect(host.querySelector('.p-speechtotextbutton-icon')).toBeNull();
            expect(host.querySelector('svg')).not.toBeNull();
        });
    });

    describe('Writing into a field', () => {
        let hostFixture: ComponentFixture<TargetHost>;
        let root: HTMLElement;

        const buttonOf = (id: string) => root.querySelector(`#${id} button`) as HTMLButtonElement;
        const field = (selector: string) => root.querySelector(selector) as HTMLTextAreaElement;
        const settle = async () => {
            await wait();
            await hostFixture.whenStable();
        };

        beforeEach(async () => {
            await create();
            hostFixture = TestBed.createComponent(TargetHost);
            root = hostFixture.nativeElement;
            document.body.appendChild(root);
            await hostFixture.whenStable();
        });

        afterEach(() => root.remove());

        it('appends to a field, replaces the interim text and dispatches input events', async () => {
            const plain = field('textarea[aria-label="Plain"]');
            const inputs: string[] = [];
            plain.addEventListener('input', () => inputs.push(plain.value));
            buttonOf('b-plain').click();
            await settle();

            last().say(0, 'brave new', false);
            await settle();
            expect(plain.value).toBe('Hello brave new');

            last().say(0, 'brave new world', true);
            await settle();
            expect(plain.value).toBe('Hello brave new world');
            expect(inputs).toEqual(['Hello brave new', 'Hello brave new world']);
        });

        it('inserts at the caret of a focused field', async () => {
            const plain = field('textarea[aria-label="Plain"]');
            plain.value = 'Start end';
            plain.focus();
            plain.setSelectionRange(5, 5);
            const component = hostFixture.debugElement.children.find((c) => c.nativeElement.id === 'b-plain')!.componentInstance as SpeechToTextButton;
            component.start();
            last().say(0, 'middle', true);
            await settle();

            expect(plain.value).toBe('Start middle end');
            expect(plain.selectionStart).toBe(12);
        });

        it('writes after the user edit when the field changes during the dictation', async () => {
            const plain = field('textarea[aria-label="Plain"]');
            buttonOf('b-plain').click();
            await settle();
            last().say(0, 'one', true);
            await settle();
            plain.value = 'Edited';
            last().say(1, 'two', true);
            await settle();

            expect(plain.value).toBe('Edited two');
        });

        it('updates ngModel through the directive, marks the field and stops with Escape in it', async () => {
            const notes = field('textarea[aria-label="Notes"]');
            buttonOf('b-directive').click();
            await settle();
            expect(notes.hasAttribute('data-p-dictating')).toBe(true);

            last().say(0, 'dictated note', true);
            await settle();
            expect(hostFixture.componentInstance.text).toBe('dictated note');

            const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
            notes.dispatchEvent(event);
            await settle();
            expect(event.defaultPrevented).toBe(true);
            expect(last().stopped).toBe(true);
            expect(notes.hasAttribute('data-p-dictating')).toBe(false);
        });

        it('inserts at the selection the directive field had when it lost the focus', async () => {
            const notes = field('textarea[aria-label="Notes"]');
            notes.value = 'AB';
            notes.focus();
            notes.setSelectionRange(1, 1);
            buttonOf('b-directive').focus();
            buttonOf('b-directive').click();
            await settle();
            last().say(0, 'x', true);
            await settle();

            expect(notes.value).toBe('A x B');
        });

        it('finds a field by selector or ElementRef', async () => {
            buttonOf('b-selector').click();
            await settle();
            last().say(0, 'by selector', true);
            await settle();
            expect((root.querySelector('#stt-selector-target') as HTMLInputElement).value).toBe('by selector');

            buttonOf('b-ref').click();
            await settle();
            last().say(0, 'by ref', true);
            await settle();
            expect(field('textarea[aria-label="Plain"]').value).toBe('Hello by ref');
        });
    });

    describe('Two-way transcript', () => {
        it('appends to the bound value', async () => {
            await create();
            const modelFixture = TestBed.createComponent(ModelHost);
            await modelFixture.whenStable();
            (modelFixture.nativeElement as HTMLElement).querySelector('button')!.click();
            await wait();
            last().say(0, 'buy milk', true);
            await modelFixture.whenStable();

            expect(modelFixture.componentInstance.text()).toBe('Note: buy milk');
            expect(last().continuous).toBe(true);
        });
    });
});

describe('SpeechToTextButton on the server', () => {
    afterEach(() => restoreRecognition());

    it('renders a disabled button without touching SpeechRecognition', async () => {
        mockRecognition('standard');
        await TestBed.configureTestingModule({
            imports: [SpeechToTextButton],
            providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }]
        }).compileComponents();
        const fixture = TestBed.createComponent(SpeechToTextButton);
        await fixture.whenStable();

        expect(fixture.componentInstance.isSupported()).toBe(false);
        expect((fixture.nativeElement as HTMLElement).querySelector('button')!.disabled).toBe(true);
        expect(fixture.componentInstance.start()).toBe(false);
        expect(MockRecognition.instances.length).toBe(0);
        expect(TestBed.inject(WebSpeechToTextProvider).isSupported()).toBe(false);
    });

    it('gives an unsupported session from the Web Speech provider', async () => {
        await TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
        const session = TestBed.inject(WebSpeechToTextProvider).start({ lang: 'en', continuous: false, interimResults: true, maxAlternatives: 1 });
        const error = await new Promise((resolve) => session.results.subscribe({ error: resolve }));

        expect(error).toEqual({ error: 'unsupported' });
        expect(() => session.stop()).not.toThrow();
    });
});

describe('speech recognition helpers', () => {
    afterEach(() => restoreRecognition());

    it('finds the constructor', () => {
        mockRecognition('webkit');
        expect(speechRecognitionConstructor(window)).toBe(MockRecognition);
        mockRecognition('none');
        expect(speechRecognitionConstructor(window)).toBeNull();
        expect(speechRecognitionConstructor(null)).toBeNull();
    });

    it('normalizes errors', () => {
        expect(toSpeechToTextError({ error: 'network', message: 'down' })).toEqual({ error: 'network', message: 'down' });
        expect(toSpeechToTextError({ error: 'weird' })).toEqual({ error: 'unknown', message: undefined });
        expect(toSpeechToTextError(new DOMException('no', 'NotAllowedError'))).toEqual({ error: 'not-allowed', message: 'no' });
        expect(toSpeechToTextError(new Error('boom'))).toEqual({ error: 'unknown', message: 'boom' });
        expect(toSpeechToTextError('text')).toEqual({ error: 'unknown', message: 'text' });
    });

    it('joins transcripts with one space', () => {
        expect(joinTranscript('', ' hello ')).toBe('hello');
        expect(joinTranscript('a', 'b')).toBe('a b');
        expect(joinTranscript('a ', 'b')).toBe('a b');
        expect(joinTranscript('a', '  ')).toBe('a');
    });

    it('writes into a text with a selection', () => {
        let value = 'Hello world';
        const writes: [string, number][] = [];
        const writer = new TranscriptWriter(
            () => value,
            (next, caret) => {
                value = next;
                writes.push([next, caret]);
            },
            [6, 11]
        );
        writer.update('', 'there');
        expect(value).toBe('Hello there');
        writer.update('there friend', '');
        expect(value).toBe('Hello there friend');
        expect(writes.at(-1)![1]).toBe(18);
    });

    it('keeps the text after the caret', () => {
        let value = 'AB';
        const writer = new TranscriptWriter(
            () => value,
            (next) => (value = next),
            [1, 1]
        );
        writer.update('x', '');
        expect(value).toBe('A x B');
        writer.update('x', '');
        expect(value).toBe('A x B');
    });

    it('gives interim results of several pending phrases as one', async () => {
        mockRecognition('standard');
        TestBed.configureTestingModule({});
        const session = TestBed.inject(WebSpeechToTextProvider).start({ lang: 'en', continuous: true, interimResults: true, maxAlternatives: 1 });
        const received: SpeechToTextResult[] = [];
        let completed = false;
        session.results.subscribe({ next: (r) => received.push(r), complete: () => (completed = true) });
        const recognition = last();
        recognition.results = [
            { isFinal: false, alternatives: [{ transcript: 'one', confidence: 0 }] },
            { isFinal: false, alternatives: [{ transcript: ' two', confidence: 0 }] }
        ];
        recognition.onresult?.({ resultIndex: 0, results: recognition.results.map((r) => Object.assign([...r.alternatives], { isFinal: r.isFinal })) });
        session.stop();
        recognition.end();

        expect(received).toEqual([{ transcript: 'one two', isFinal: false, alternatives: [{ transcript: 'one two', confidence: 0 }] }]);
        expect(recognition.stopped).toBe(true);
        expect(completed).toBe(true);
    });

    it('does not emit interim results when they are not wanted', () => {
        mockRecognition('standard');
        TestBed.configureTestingModule({});
        const session = TestBed.inject(WebSpeechToTextProvider).start({ lang: 'en', continuous: false, interimResults: false, maxAlternatives: 1 });
        const received: SpeechToTextResult[] = [];
        const subscription = session.results.subscribe((r) => received.push(r));
        last().say(0, 'partial', false);
        subscription.unsubscribe();

        expect(received).toEqual([]);
        expect(last().aborted).toBe(true);
    });
});
