import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { fakeAIAssistAdapter, provideAIAssist } from '@exhaustive-ui/core/aiassist';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { AIAssistAdapter, AIAssistCompletionRequest, AIAssistRequest } from '@exhaustive-ui/core/types/aiassist';
import { Observable } from 'rxjs';
import { cleanCompletion, matchPhrase, SmartTextarea } from './smarttextarea';

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

/** An adapter that records the requests and answers with the text given to respond, at once or after the latency. */
function recordingAdapter(respond: (request: AIAssistCompletionRequest) => string, latency = 0, chunkDelay = 0) {
    const requests: AIAssistCompletionRequest[] = [];
    const adapter = fakeAIAssistAdapter({
        latency,
        chunkDelay,
        respond: (request) => {
            requests.push(request as AIAssistCompletionRequest);
            return respond(request as AIAssistCompletionRequest);
        }
    });
    return { adapter, requests };
}

@Component({
    standalone: true,
    imports: [SmartTextarea, FormsModule],
    template: `<p-smart-textarea [(ngModel)]="text" [adapter]="adapter" [delay]="0" [phrases]="phrases" [acceptKey]="acceptKey" ariaLabel="Reply" (onAccept)="accepted = $event.suggestion" (onError)="errors = errors + 1" />`
})
class ModelHost {
    text = '';
    adapter: AIAssistAdapter | null = null;
    phrases: string[] = [];
    acceptKey: 'Tab' | 'ArrowRight' | 'Enter' = 'Tab';
    accepted = '';
    errors = 0;
}

@Component({
    standalone: true,
    imports: [SmartTextarea, ReactiveFormsModule],
    template: `<p-smart-textarea [formControl]="control" [delay]="0" ariaLabel="Notes" role="A writer of meeting notes" />`,
    providers: [provideAIAssist({ complete: () => ' about the delivery.' })]
})
class ReactiveHost {
    control = new FormControl('');
}

@Component({
    standalone: true,
    imports: [SmartTextarea, FormField],
    template: `<p-smart-textarea [formField]="f.notes" [delay]="0" [adapter]="adapter" ariaLabel="Notes" />`
})
class SignalFormsHost {
    model = signal({ notes: '' });
    f = form(this.model);
    adapter = fakeAIAssistAdapter({ latency: 0, chunkDelay: 0, respond: () => ' and thanks.' });
}

describe('SmartTextarea', () => {
    let fixture: ComponentFixture<ModelHost>;
    let host: ModelHost;
    let root: HTMLElement;
    let component: SmartTextarea;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ModelHost, ReactiveHost, SignalFormsHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        fixture = TestBed.createComponent(ModelHost);
        host = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();
        root = fixture.nativeElement.querySelector('p-smart-textarea');
        component = fixture.debugElement.children[0].componentInstance;
    });

    afterEach(() => {
        fixture.destroy();
    });

    const render = async (f: ComponentFixture<any> = fixture) => {
        f.detectChanges();
        await f.whenStable();
        f.detectChanges();
    };

    const field = (el: HTMLElement = root) => el.querySelector('textarea') as HTMLTextAreaElement;

    const setAdapter = async (adapter: AIAssistAdapter | null) => {
        host.adapter = adapter;
        fixture.componentRef.changeDetectorRef.markForCheck();
        await render();
    };

    const type = async (text: string, { f = fixture as ComponentFixture<any>, el = field() } = {}) => {
        el.focus();
        const caret = el.selectionStart ?? el.value.length;
        el.value = el.value.slice(0, caret) + text + el.value.slice(caret);
        el.setSelectionRange(caret + text.length, caret + text.length);
        el.dispatchEvent(new InputEvent('input', { bubbles: true, data: text, inputType: 'insertText' }));
        await render(f);
    };

    const key = async (name: string, options: KeyboardEventInit = {}, el = field()) => {
        const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...options });
        el.dispatchEvent(event);
        await render();
        return event;
    };

    const ghost = (el: HTMLElement = root) => el.querySelector('.p-smarttextarea-suggestion')?.textContent ?? null;

    const liveRegion = () => root.querySelector('[aria-live="polite"]')!.textContent!.trim();

    describe('Rendering', () => {
        it('should render a labelled textarea described by the keys', () => {
            expect(root.classList).toContain('p-smarttextarea');
            const textarea = field();
            expect(textarea.classList).toContain('p-textarea');
            expect(textarea.classList).toContain('p-smarttextarea-input');
            expect(textarea.getAttribute('aria-label')).toBe('Reply');
            const hint = document.getElementById(textarea.getAttribute('aria-describedby')!)!;
            expect(hint.textContent).toContain('Press Tab to accept');
            expect(hint.classList).toContain('p-hidden-accessible');
            expect(root.querySelector('.p-smarttextarea-mirror')).toBeNull();
        });

        it('should keep the ids given to ariaDescribedBy', async () => {
            const f = TestBed.createComponent(SmartTextarea);
            f.componentRef.setInput('ariaDescribedBy', 'help');
            await render(f);
            expect(field(f.nativeElement).getAttribute('aria-describedby')).toMatch(/^help pn_id_\w+_hint$/);
            f.componentRef.setInput('suggestions', false);
            await render(f);
            expect(field(f.nativeElement).getAttribute('aria-describedby')).toBe('help');
            f.destroy();
        });

        it('should pass rows, placeholder, name, inputId and maxlength to the textarea', async () => {
            const f = TestBed.createComponent(SmartTextarea);
            f.componentRef.setInput('rows', 4);
            f.componentRef.setInput('placeholder', 'Write a reply');
            f.componentRef.setInput('name', 'reply');
            f.componentRef.setInput('inputId', 'reply-field');
            f.componentRef.setInput('maxlength', 500);
            f.componentRef.setInput('fluid', true);
            await render(f);
            const textarea = field(f.nativeElement);
            expect(textarea.getAttribute('rows')).toBe('4');
            expect(textarea.getAttribute('placeholder')).toBe('Write a reply');
            expect(textarea.getAttribute('name')).toBe('reply');
            expect(textarea.id).toBe('reply-field');
            expect(textarea.getAttribute('maxlength')).toBe('500');
            expect(f.nativeElement.classList).toContain('p-smarttextarea-fluid');
            f.destroy();
        });
    });

    describe('Translation', () => {
        const hint = (el: HTMLElement = root) => document.getElementById(field(el).getAttribute('aria-describedby')!)!.textContent!.trim();

        it('should use the smartTextarea section of the translation and follow its changes', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ smartTextarea: { hint: 'Appuyez sur {0} pour accepter.', tabKey: 'Tabulation' } });
            await render();
            expect(hint()).toBe('Appuyez sur Tabulation pour accepter.');
            config.setTranslation({ smartTextarea: { tabKey: 'Tab ⇥' } });
            await render();
            expect(hint()).toBe('Appuyez sur Tab ⇥ pour accepter.');
        });

        it('should prefer the section to the legacy aria texts, and the labels input to both', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ aria: { smartTextareaHint: 'Ancien : {0}', aiSuggestion: 'Proposition : {0}. {1} pour accepter.' } });
            await render();
            expect(hint()).toBe('Ancien : Tab');
            config.setTranslation({ smartTextarea: { hint: 'Nouveau : {0}' } });
            await render();
            expect(hint()).toBe('Nouveau : Tab');
            expect(component.mergedLabels().suggestion).toBe('Proposition : {0}. {1} pour accepter.');
            expect(component.mergedLabels().accepted).toBe('Suggestion accepted');
            const f = TestBed.createComponent(SmartTextarea);
            f.componentRef.setInput('labels', { hint: 'Le mien : {0}' });
            await render(f);
            expect(hint(f.nativeElement)).toBe('Le mien : Tab');
            f.destroy();
        });

        it('should translate the name of the accept key and the accepted announcement', async () => {
            TestBed.inject(Exhaustive).setTranslation({ smartTextarea: { enterKey: 'Entrée', arrowRightKey: 'Flèche droite', accepted: 'Suggestion acceptée' } });
            const f = TestBed.createComponent(SmartTextarea);
            f.componentRef.setInput('acceptKey', 'Enter');
            await render(f);
            expect(hint(f.nativeElement)).toContain('Entrée');
            f.componentRef.setInput('acceptKey', 'ArrowRight');
            await render(f);
            expect(hint(f.nativeElement)).toContain('Flèche droite');
            expect(f.componentInstance.mergedLabels().accepted).toBe('Suggestion acceptée');
            f.destroy();
        });
    });

    describe('Suggestions', () => {
        it('should suggest the end of a phrase at once, without the adapter', async () => {
            const { adapter, requests } = recordingAdapter(() => ' never used');
            host.phrases = ['Thanks for your patience.'];
            await setAdapter(adapter);
            await type('Hello, thanks for');
            expect(ghost()).toBe(' your patience.');
            expect(field().getAttribute('data-p-suggesting')).toBe('');
            expect(liveRegion()).toBe('Suggestion: your patience.. Press Tab to accept.');
            await wait(20);
            expect(requests.length).toBe(0);
        });

        it('should ask the adapter after the delay and show the cleaned answer', async () => {
            const { adapter, requests } = recordingAdapter(() => 'Your order ships tomorrow. Anything else?');
            await setAdapter(adapter);
            await type('Hi Anna,');
            await wait(50);
            await render();
            expect(requests.length).toBe(1);
            expect(requests[0].task).toBe('completion');
            expect(requests[0].text).toBe('Hi Anna,');
            expect(requests[0].instructions).toContain('rest of the current sentence');
            expect(requests[0].context.after).toBe('');
            expect(requests[0].context.maxWords).toBe(12);
            expect(ghost()).toBe(' Your order ships tomorrow.');
            expect(component.status()).toBe('done');
        });

        it('should stream the suggestion as it arrives', async () => {
            const { adapter } = recordingAdapter(() => ' we will call you back soon.', 0, 15);
            await setAdapter(adapter);
            await type('Thank you,');
            await wait(25);
            await render();
            expect(component.status()).toBe('streaming');
            expect(ghost()!.length).toBeGreaterThan(0);
            expect(ghost()!.length).toBeLessThan(' we will call you back soon.'.length);
            await wait(120);
            await render();
            expect(component.status()).toBe('done');
            expect(ghost()).toBe(' we will call you back soon.');
        });

        it('should accept the suggestion with Tab as typed text', async () => {
            await setAdapter(fakeAIAssistAdapter({ latency: 0, chunkDelay: 0, respond: () => ' to book a table.' }));
            await type('I would like');
            await wait(50);
            await render();
            const event = await key('Tab');
            expect(event.defaultPrevented).toBe(true);
            expect(field().value).toBe('I would like to book a table.');
            expect(host.text).toBe('I would like to book a table.');
            expect(host.accepted).toBe(' to book a table.');
            expect(field().selectionStart).toBe(field().value.length);
            expect(ghost()).toBeNull();
            expect(liveRegion()).toBe('Suggestion accepted');
        });

        it('should let Tab move the focus when there is no suggestion', async () => {
            const event = await key('Tab');
            expect(event.defaultPrevented).toBe(false);
            const shifted = await key('Tab', { shiftKey: true });
            expect(shifted.defaultPrevented).toBe(false);
        });

        it('should accept with another key', async () => {
            host.acceptKey = 'ArrowRight';
            host.phrases = ['Kind regards'];
            fixture.componentRef.changeDetectorRef.markForCheck();
            await render();
            await type('Kind');
            expect(field().getAttribute('aria-describedby')).toBeTruthy();
            expect(document.getElementById(field().getAttribute('aria-describedby')!)!.textContent).toContain('Right Arrow');
            expect((await key('Tab')).defaultPrevented).toBe(false);
            const event = await key('ArrowRight');
            expect(event.defaultPrevented).toBe(true);
            expect(field().value).toBe('Kind regards');
        });

        it('should dismiss the suggestion with Escape and not ask again for the same text', async () => {
            const { adapter, requests } = recordingAdapter(() => ' soon.');
            await setAdapter(adapter);
            await type('See you');
            await wait(50);
            await render();
            expect(ghost()).toBe(' soon.');
            const event = await key('Escape');
            expect(event.defaultPrevented).toBe(true);
            expect(ghost()).toBeNull();
            component.suggest();
            await wait(50);
            expect(requests.length).toBe(1);
        });

        it('should keep the rest of the suggestion while its next characters are typed', async () => {
            host.phrases = ['Best regards, the team'];
            fixture.componentRef.changeDetectorRef.markForCheck();
            await render();
            await type('Best');
            expect(ghost()).toBe(' regards, the team');
            await type(' reg');
            expect(ghost()).toBe('ards, the team');
            await type('x');
            expect(ghost()).toBeNull();
        });

        it('should not suggest in the middle of a line', async () => {
            const { adapter, requests } = recordingAdapter(() => ' more');
            await setAdapter(adapter);
            await type('Hello world');
            await wait(50);
            requests.length = 0;
            field().setSelectionRange(5, 5);
            component.suggest();
            await wait(50);
            expect(requests.length).toBe(0);
        });

        it('should wait for the minimum length', async () => {
            const { adapter, requests } = recordingAdapter(() => 'llo');
            await setAdapter(adapter);
            await type('He');
            await wait(50);
            expect(requests.length).toBe(0);
        });

        it('should abort the request in progress when the user types', async () => {
            const signals: AbortSignal[] = [];
            await setAdapter({
                complete: (request: AIAssistRequest) => {
                    signals.push(request.signal);
                    return new Observable<string>(() => undefined);
                }
            });
            await type('First words');
            await wait(50);
            expect(signals.length).toBe(1);
            expect(component.status()).toBe('loading');
            expect(field().getAttribute('aria-busy')).toBe('true');
            await type(' and more');
            expect(signals[0].aborted).toBe(true);
            await wait(50);
            expect(signals.length).toBe(2);
            fixture.destroy();
            expect(signals[1].aborted).toBe(true);
        });

        it('should keep working when the adapter fails', async () => {
            await setAdapter({
                complete: () => {
                    throw new Error('offline');
                }
            });
            await type('Hello there');
            await wait(50);
            await render();
            expect(host.errors).toBe(1);
            expect(component.status()).toBe('error');
            expect(ghost()).toBeNull();
            await type('!');
            expect(host.text).toBe('Hello there!');
        });

        it('should wait for the end of an IME composition', async () => {
            const { adapter, requests } = recordingAdapter(() => 'です');
            await setAdapter(adapter);
            const textarea = field();
            textarea.focus();
            textarea.dispatchEvent(new CompositionEvent('compositionstart'));
            textarea.value = 'こんにちは';
            textarea.setSelectionRange(5, 5);
            textarea.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
            await render();
            await wait(50);
            expect(requests.length).toBe(0);
            expect(host.text).toBe('こんにちは');
            const composingTab = await key('Tab', { isComposing: true });
            expect(composingTab.defaultPrevented).toBe(false);
            textarea.dispatchEvent(new CompositionEvent('compositionend'));
            await wait(50);
            await render();
            expect(requests.length).toBe(1);
        });

        it('should not suggest when disabled or readonly', async () => {
            const { adapter, requests } = recordingAdapter(() => ' more');
            const f = TestBed.createComponent(SmartTextarea);
            f.componentRef.setInput('adapter', adapter);
            f.componentRef.setInput('delay', 0);
            f.componentRef.setInput('readonly', true);
            await render(f);
            await type('Some text', { f, el: field(f.nativeElement) });
            await wait(50);
            expect(requests.length).toBe(0);
            f.destroy();
        });

        it('should clear the suggestion on blur and when the caret moves', async () => {
            host.phrases = ['Thanks a lot'];
            fixture.componentRef.changeDetectorRef.markForCheck();
            await render();
            await type('Thanks');
            expect(ghost()).toBe(' a lot');
            field().setSelectionRange(2, 2);
            field().dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowLeft', bubbles: true }));
            await render();
            expect(ghost()).toBeNull();
            field().setSelectionRange(6, 6);
            await type('');
            field().dispatchEvent(new FocusEvent('blur'));
            await render();
            expect(ghost()).toBeNull();
        });

        it('should send the role, the context and the phrases', async () => {
            const { adapter, requests } = recordingAdapter(() => ' ok');
            const f = TestBed.createComponent(SmartTextarea);
            f.componentRef.setInput('adapter', adapter);
            f.componentRef.setInput('delay', 0);
            f.componentRef.setInput('role', 'A support agent');
            f.componentRef.setInput('context', 'Order 42 ships Monday');
            f.componentRef.setInput('phrases', ['Have a nice day']);
            f.componentRef.setInput('maxWords', 5);
            await render(f);
            expect(f.nativeElement.hasAttribute('role')).toBe(false);
            await type('Your order', { f, el: field(f.nativeElement) });
            await wait(50);
            expect(requests[0].context).toEqual({ role: 'A support agent', context: 'Order 42 ships Monday', phrases: ['Have a nice day'], after: '', maxWords: 5 });
            expect(requests[0].instructions).toContain('The user is: A support agent.');
            expect(requests[0].instructions).toContain('Order 42 ships Monday');
            expect(requests[0].instructions).toContain('- Have a nice day');
            f.destroy();
        });
    });

    describe('Mirror', () => {
        it('should lay the mirror over the textarea with its box and scroll', async () => {
            host.phrases = ['Thanks for everything'];
            fixture.componentRef.changeDetectorRef.markForCheck();
            await render();
            const textarea = field();
            textarea.style.height = '3rem';
            await type('Line\n'.repeat(10) + 'Thanks');
            await wait(20);
            const mirror = root.querySelector('.p-smarttextarea-mirror') as HTMLElement;
            expect(mirror).not.toBeNull();
            expect(mirror.getAttribute('aria-hidden')).toBe('true');
            expect(mirror.offsetWidth).toBe(textarea.offsetWidth);
            expect(mirror.offsetHeight).toBe(textarea.offsetHeight);
            expect(mirror.offsetTop).toBe(textarea.offsetTop);
            expect(mirror.style.whiteSpace).toBe('pre-wrap');
            textarea.scrollTop = textarea.scrollHeight;
            textarea.dispatchEvent(new Event('scroll'));
            expect(textarea.scrollTop).toBeGreaterThan(0);
            expect(mirror.scrollTop).toBe(textarea.scrollTop);
            expect(root.querySelector('.p-smarttextarea-typed')!.textContent).toBe('Line\n'.repeat(10) + 'Thanks');
            expect(root.querySelector('.p-smarttextarea-key')!.textContent).toBe('Tab');
            // the suggestion starts where the typed text ends
            const typedRange = document.createRange();
            typedRange.selectNodeContents(root.querySelector('.p-smarttextarea-typed')!);
            const rects = typedRange.getClientRects();
            const last = rects[rects.length - 1];
            const ghostRect = root.querySelector('.p-smarttextarea-suggestion')!.getClientRects()[0];
            expect(Math.abs(ghostRect.left - last.right)).toBeLessThan(1);
            expect(Math.abs(ghostRect.top - last.top)).toBeLessThan(1);
        });

        it('should copy the direction and make room for the scrollbar on its side', async () => {
            host.phrases = ['Merci beaucoup'];
            fixture.componentRef.changeDetectorRef.markForCheck();
            await render();
            const textarea = field();
            textarea.style.height = '3rem';
            textarea.style.overflowY = 'scroll';
            textarea.dir = 'rtl';
            await type('Merci');
            await wait(20);
            const mirror = root.querySelector('.p-smarttextarea-mirror') as HTMLElement;
            expect(mirror.style.direction).toBe('rtl');
            const scrollbar = textarea.offsetWidth - textarea.clientWidth - parseFloat(getComputedStyle(textarea).borderLeftWidth) - parseFloat(getComputedStyle(textarea).borderRightWidth);
            expect(parseFloat(mirror.style.paddingLeft)).toBeCloseTo(parseFloat(getComputedStyle(textarea).paddingLeft) + scrollbar, 1);
        });
    });

    describe('Forms', () => {
        it('should work with ngModel', async () => {
            host.text = 'Initial';
            fixture.componentRef.changeDetectorRef.markForCheck();
            await render();
            await render();
            expect(field().value).toBe('Initial');
            await type(' text');
            expect(host.text).toBe('Initial text');
        });

        it('should work with reactive forms and the provided adapter', async () => {
            const f = TestBed.createComponent(ReactiveHost);
            await render(f);
            const el = f.nativeElement.querySelector('p-smart-textarea');
            // the role input is not an ARIA role
            expect(el.hasAttribute('role')).toBe(false);
            await type('A question', { f, el: field(el) });
            await wait(50);
            await render(f);
            expect(ghost(el)).toBe(' about the delivery.');
            field(el).dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
            await render(f);
            expect(f.componentInstance.control.value).toBe('A question about the delivery.');
            expect(f.componentInstance.control.dirty).toBe(true);
            field(el).dispatchEvent(new FocusEvent('blur'));
            expect(f.componentInstance.control.touched).toBe(true);
            f.componentInstance.control.disable();
            await render(f);
            expect(field(el).disabled).toBe(true);
            f.destroy();
        });

        it('should work with Signal Forms', async () => {
            const f = TestBed.createComponent(SignalFormsHost);
            await render(f);
            const el = f.nativeElement.querySelector('p-smart-textarea');
            await type('See you soon', { f, el: field(el) });
            await wait(50);
            await render(f);
            field(el).dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
            await render(f);
            expect(f.componentInstance.model().notes).toBe('See you soon and thanks.');
            f.componentInstance.model.set({ notes: 'Reset' });
            await render(f);
            expect(field(el).value).toBe('Reset');
            f.destroy();
        });
    });

    describe('Pass through and unstyled', () => {
        it('should apply pass-through attributes', async () => {
            const f = TestBed.createComponent(SmartTextarea);
            f.componentRef.setInput('pt', { root: { 'data-test': 'root' }, pcTextarea: { root: { 'data-test': 'textarea' } }, suggestion: { 'data-test': 'ghost' } });
            f.componentRef.setInput('phrases', ['Good morning']);
            await render(f);
            expect(f.nativeElement.getAttribute('data-test')).toBe('root');
            expect(field(f.nativeElement).getAttribute('data-test')).toBe('textarea');
            await type('Good', { f, el: field(f.nativeElement) });
            expect(f.nativeElement.querySelector('.p-smarttextarea-suggestion').getAttribute('data-test')).toBe('ghost');
            f.destroy();
        });

        it('should render without classes when unstyled', async () => {
            const f = TestBed.createComponent(SmartTextarea);
            f.componentRef.setInput('unstyled', true);
            await render(f);
            expect(f.nativeElement.classList).not.toContain('p-smarttextarea');
            expect(field(f.nativeElement).classList).not.toContain('p-textarea');
            f.destroy();
        });
    });

    describe('Helpers', () => {
        it('should clean the answers of the model', () => {
            expect(cleanCompletion(' to you.\nSecond line', 'Hello', 12)).toBe(' to you.');
            expect(cleanCompletion('"see you soon"', 'Bye, ', 12)).toBe('see you soon');
            expect(cleanCompletion('thanks for your order, we ship today', 'Many thanks for your', 12)).toBe(' order, we ship today');
            expect(cleanCompletion('one two three four', 'Count: ', 2)).toBe('one two');
            expect(cleanCompletion('First. Second.', 'Text ', 12)).toBe('First.');
            expect(cleanCompletion('  spaced', 'Ends with space ', 12)).toBe('spaced');
            expect(cleanCompletion('', 'x', 12)).toBe('');
            expect(cleanCompletion('Your order', 'Hi Anna,', 12)).toBe(' Your order');
            expect(cleanCompletion('ing', 'Writ', 12)).toBe('ing');
        });

        it('should match the phrases from the longest typed part', () => {
            expect(matchPhrase('Hello, thanks for', ['Thanks for your patience.'])).toBe(' your patience.');
            expect(matchPhrase('Th', ['Thanks'])).toBe('');
            expect(matchPhrase('Done. Best', ['Best regards'])).toBe(' regards');
            expect(matchPhrase('Kind regards', ['Kind regards'])).toBe('');
            expect(matchPhrase('abc', null)).toBe('');
        });
    });
});
