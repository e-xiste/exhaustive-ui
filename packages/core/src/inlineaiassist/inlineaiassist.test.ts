import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import type { AIAssistAdapter, AIAssistInlineRequest, AIAssistRequest } from '@exhaustive-ui/core/types/aiassist';
import type { InlineAIAssistAction } from '@exhaustive-ui/core/types/inlineaiassist';
import { Observable } from 'rxjs';
import { InlineAIAssist, InlineAIAssistField } from './inlineaiassist';

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
    standalone: true,
    imports: [InlineAIAssist, FormsModule],
    template: `
        <textarea #field aria-label="Notes" [(ngModel)]="text"></textarea>
        <p-inline-ai-assist #assist [for]="field" [adapter]="adapter()" [actions]="actions()" [disabled]="disabled()" (onAccept)="accepted.push($event)" (onError)="errors = errors + 1" />
    `
})
class FieldHost {
    text = 'Hello world, this is a long sentence.';
    adapter = signal<AIAssistAdapter | null>(null);
    actions = signal<any[] | null>(null);
    disabled = signal(false);
    accepted: any[] = [];
    errors = 0;
    assist = viewChild.required<InlineAIAssist>('assist');
}

@Component({
    standalone: true,
    imports: [InlineAIAssistField],
    template: `<textarea pInlineAIAssist aria-label="Bio">Short bio</textarea>`
})
class DirectiveHost {}

@Component({
    standalone: true,
    imports: [InlineAIAssist, InlineAIAssistField],
    template: `
        <input type="text" aria-label="Title" value="A title" [pInlineAIAssist]="assist" />
        <p-inline-ai-assist #assist [adapter]="adapter" shortcut="Alt+Shift+A" />
    `
})
class LinkedHost {
    adapter = fakeAIAssistAdapter({ latency: 0, chunkDelay: 0, respond: () => 'A better title' });
}

@Component({
    standalone: true,
    imports: [InlineAIAssist],
    template: `
        <div #editor contenteditable="true" aria-label="Editor"><p>First words here.</p></div>
        <p-inline-ai-assist [for]="editor" [adapter]="adapter" />
    `
})
class EditableHost {
    adapter = fakeAIAssistAdapter({ latency: 0, chunkDelay: 0, respond: () => 'Opening' });
}

describe('InlineAIAssist', () => {
    let fixture: ComponentFixture<FieldHost>;
    let host: FieldHost;
    let assist: InlineAIAssist;
    let requests: AIAssistInlineRequest[];

    const recording = (respond: (request: AIAssistInlineRequest) => string, chunkDelay = 0) =>
        fakeAIAssistAdapter({
            latency: 0,
            chunkDelay,
            respond: (request) => {
                requests.push(request as AIAssistInlineRequest);
                return respond(request as AIAssistInlineRequest);
            }
        });

    beforeEach(async () => {
        requests = [];
        await TestBed.configureTestingModule({
            imports: [FieldHost, DirectiveHost, LinkedHost, EditableHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        fixture = TestBed.createComponent(FieldHost);
        host = fixture.componentInstance;
        document.body.appendChild(fixture.nativeElement);
        await render();
        assist = host.assist();
    });

    afterEach(() => {
        fixture.destroy();
        fixture.nativeElement.remove();
    });

    async function render(f: ComponentFixture<any> = fixture) {
        f.detectChanges();
        await f.whenStable();
        f.detectChanges();
    }

    const field = () => fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    const panel = () => document.querySelector('.p-inlineaiassist-panel') as HTMLElement | null;
    const prompt = () => panel()!.querySelector('input') as HTMLInputElement;
    const options = () => Array.from(panel()!.querySelectorAll('[role="option"]')) as HTMLElement[];
    const action = (name: string) => panel()!.querySelector(`[data-p-action="${name}"]`) as HTMLButtonElement | null;
    const live = () => fixture.nativeElement.querySelector('[aria-live="polite"]').textContent.trim();

    const press = async (target: HTMLElement, key: string, init: KeyboardEventInit = {}) => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
        target.dispatchEvent(event);
        await render();
        return event;
    };

    const select = async (start: number, end: number) => {
        await render();
        field().focus();
        field().setSelectionRange(start, end);
    };

    /** Opens the panel with the shortcut, after the selection. */
    const open = async (start = 0, end = 0) => {
        await select(start, end);
        await press(field(), 'j', { ctrlKey: true, code: 'KeyJ' });
        await wait();
        await render();
    };

    const settle = async (ms = 10) => {
        await wait(ms);
        await render();
        await wait();
    };

    describe('Rendering', () => {
        it('should render the trigger button and describe the shortcut on the field', () => {
            const button = fixture.nativeElement.querySelector('.p-inlineaiassist-trigger-button') as HTMLButtonElement;
            expect(button.textContent).toContain('Ask AI');
            expect(button.getAttribute('aria-expanded')).toBe('false');
            expect(field().getAttribute('aria-keyshortcuts')).toBe('Control+J');
            expect(panel()).toBeNull();
        });

        it('should hide the button and remove the shortcut when asked', async () => {
            const f = TestBed.createComponent(InlineAIAssist);
            f.componentRef.setInput('button', false);
            f.componentRef.setInput('shortcut', null);
            await render(f);
            expect(f.nativeElement.querySelector('button')).toBeNull();
            f.destroy();
        });
    });

    describe('Translation', () => {
        const trigger = (f: ComponentFixture<any> = fixture) => f.nativeElement.querySelector('.p-inlineaiassist-trigger-button') as HTMLButtonElement;

        it('should use the inlineAiAssist section of the translation and follow its changes', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ inlineAiAssist: { trigger: 'Demander à l’IA', promptLabel: 'Demander à l’IA de modifier ou d’écrire', improve: 'Améliorer le texte', assistant: 'Assistant IA' } });
            await render();
            expect(trigger().textContent).toContain('Demander à l’IA');
            await open();
            expect(panel()!.getAttribute('aria-label')).toBe('Assistant IA');
            expect(prompt().getAttribute('aria-label')).toBe('Demander à l’IA de modifier ou d’écrire');
            expect(options()[0].textContent!.trim()).toBe('Améliorer le texte');
            config.setTranslation({ inlineAiAssist: { improve: 'Mieux écrire', shorten: 'Raccourcir' } });
            await render();
            expect(options()[0].textContent!.trim()).toBe('Mieux écrire');
            expect(options()[2].textContent!.trim()).toBe('Raccourcir');
        });

        it('should prefer the section to the legacy aria texts, and those to the defaults', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ aria: { aiAssist: 'IA', aiAssistant: 'Assistant' } });
            await render();
            expect(trigger().textContent).toContain('IA');
            config.setTranslation({ inlineAiAssist: { trigger: 'Demander' } });
            await render();
            expect(trigger().textContent).toContain('Demander');
            await open();
            expect(panel()!.getAttribute('aria-label')).toBe('Assistant');
        });

        it('should write the shortcut with the keyNames group of the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ keyNames: { ctrl: 'Strg', shift: 'Umschalt', space: 'Leertaste' } });
            const f = TestBed.createComponent(InlineAIAssist);
            f.componentRef.setInput('shortcut', 'Ctrl+Shift+Space');
            await render(f);
            expect(f.componentInstance.shortcutText()).toBe('Strg+Umschalt+Leertaste');
            f.destroy();
        });

        it('should prefer the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ inlineAiAssist: { trigger: 'Demander à l’IA' } });
            const f = TestBed.createComponent(InlineAIAssist);
            f.componentRef.setInput('labels', { trigger: 'IA' });
            await render(f);
            expect(trigger(f).textContent!.trim()).toBe('IA');
            f.destroy();
        });

        it('should translate the free prompt option and the placeholder', async () => {
            TestBed.inject(Exhaustive).setTranslation({ inlineAiAssist: { custom: 'Demander : {0}', promptPlaceholder: 'Demandez…' } });
            await open();
            expect(prompt().placeholder).toBe('Demandez…');
            prompt().value = 'traduire';
            prompt().dispatchEvent(new Event('input', { bubbles: true }));
            await render();
            expect(options().at(-1)!.textContent!.trim()).toBe('Demander : traduire');
        });
    });

    describe('Panel', () => {
        it('should open with the shortcut as a labelled dialog with a combobox of actions', async () => {
            await open();
            expect(panel()).not.toBeNull();
            expect(panel()!.getAttribute('role')).toBe('dialog');
            expect(panel()!.getAttribute('aria-label')).toBe('AI assistant');
            expect(document.activeElement).toBe(prompt());
            expect(prompt().getAttribute('role')).toBe('combobox');
            expect(prompt().getAttribute('aria-label')).toBe('Ask AI to edit or write');
            const list = panel()!.querySelector('[role="listbox"]')!;
            expect(prompt().getAttribute('aria-controls')).toBe(list.id);
            expect(options().map((option) => option.textContent!.trim())).toEqual(['Improve writing', 'Fix spelling and grammar', 'Make shorter', 'Make longer', 'Simplify', 'Make it professional', 'Make it friendly']);
            expect(prompt().getAttribute('aria-activedescendant')).toBe(options()[0].id);
            expect(options()[0].getAttribute('aria-selected')).toBe('true');
            const button = fixture.nativeElement.querySelector('.p-inlineaiassist-trigger-button') as HTMLButtonElement;
            expect(button.getAttribute('aria-expanded')).toBe('true');
            expect(button.getAttribute('aria-controls')).toBe(panel()!.id);
        });

        it('should move through the actions with the arrows, wrapping around', async () => {
            await open();
            await press(prompt(), 'ArrowDown');
            expect(prompt().getAttribute('aria-activedescendant')).toBe(options()[1].id);
            await press(prompt(), 'ArrowUp');
            await press(prompt(), 'ArrowUp');
            expect(prompt().getAttribute('aria-activedescendant')).toBe(options()[6].id);
            await press(prompt(), 'PageUp');
            expect(prompt().getAttribute('aria-activedescendant')).toBe(options()[0].id);
        });

        it('should filter the actions and offer the typed instructions', async () => {
            await open();
            prompt().value = 'tone';
            prompt().dispatchEvent(new Event('input'));
            await render();
            expect(options().map((option) => option.textContent!.trim())).toEqual(['Make it professional', 'Make it friendly', 'Ask: tone']);
            prompt().value = 'translate to French';
            prompt().dispatchEvent(new Event('input'));
            await render();
            expect(options().map((option) => option.textContent!.trim())).toEqual(['Ask: translate to French']);
        });

        it('should close with Escape and give the focus and the selection back', async () => {
            await open(6, 11);
            await press(prompt(), 'Escape');
            expect(panel()).toBeNull();
            expect(document.activeElement).toBe(field());
            expect([field().selectionStart, field().selectionEnd]).toEqual([6, 11]);
        });

        it('should not open when disabled', async () => {
            host.disabled.set(true);
            await open();
            expect(panel()).toBeNull();
        });
    });

    describe('Requests', () => {
        it('should send the selection with its context and stream the answer into a preview', async () => {
            host.adapter.set(recording(() => 'planet', 5));
            await open(6, 11);
            await press(prompt(), 'ArrowDown');
            await press(prompt(), 'ArrowDown');
            await press(prompt(), 'Enter');
            expect(requests.length).toBe(0);
            await settle(1);
            expect(requests[0].task).toBe('inline');
            expect(requests[0].text).toBe('world');
            expect(requests[0].context).toEqual({ action: 'shorten', prompt: undefined, before: 'Hello ', after: ', this is a long sentence.', wholeField: false });
            expect(requests[0].instructions).toContain('Make the text shorter');
            expect(requests[0].instructions).toContain('selected in a longer text');
            await settle(30);
            const preview = panel()!.querySelector('.p-inlineaiassist-preview')!;
            expect(preview.textContent).toBe('planet');
            expect(preview.getAttribute('tabindex')).toBe('0');
            expect(action('accept')!.textContent!.trim()).toBe('Replace');
            expect(action('accept')!.getAttribute('aria-describedby')).toBe(preview.id);
            expect(document.activeElement).toBe(action('accept'));
            expect(live()).toBe('Suggestion ready');
        });

        it('should focus the stop button while generating and keep the partial text when stopped', async () => {
            let signal: AbortSignal | null = null;
            host.adapter.set({
                complete: (request: AIAssistRequest) => {
                    signal = request.signal;
                    return new Observable<string>((subscriber) => {
                        subscriber.next('Partial');
                    });
                }
            });
            await open();
            await press(prompt(), 'Enter');
            await settle();
            expect(panel()!.querySelector('.p-inlineaiassist-result')!.getAttribute('aria-busy')).toBe('true');
            expect(document.activeElement).toBe(action('stop'));
            action('stop')!.click();
            await settle();
            expect(signal!.aborted).toBe(true);
            expect(panel()!.querySelector('.p-inlineaiassist-preview')!.textContent).toBe('Partial');
            expect(action('accept')).not.toBeNull();
            expect(live()).toBe('Generation stopped');
        });

        it('should replace the selection as an edit that can be undone', async () => {
            host.adapter.set(recording(() => 'planet'));
            await open(6, 11);
            await press(prompt(), 'Enter');
            await settle();
            action('accept')!.click();
            await settle();
            expect(panel()).toBeNull();
            expect(field().value).toBe('Hello planet, this is a long sentence.');
            expect(host.text).toBe('Hello planet, this is a long sentence.');
            expect(document.activeElement).toBe(field());
            expect([field().selectionStart, field().selectionEnd]).toEqual([6, 12]);
            expect(host.accepted).toEqual([{ action: 'improve', original: 'world', text: 'planet' }]);
            expect(live()).toBe('Text replaced. Press Ctrl+Z to undo.');
            document.execCommand('undo');
            expect(field().value).toBe('Hello world, this is a long sentence.');
        });

        it('should work on the whole field when nothing is selected', async () => {
            host.adapter.set(recording(() => 'Hi.'));
            await open(3, 3);
            await press(prompt(), 'Enter');
            await settle();
            expect(requests[0].text).toBe('Hello world, this is a long sentence.');
            expect(requests[0].context.wholeField).toBe(true);
            expect(requests[0].context.before).toBe('');
            action('accept')!.click();
            await settle();
            expect(field().value).toBe('Hi.');
        });

        it('should send free instructions', async () => {
            host.adapter.set(recording(() => 'Bonjour le monde'));
            await open(0, 11);
            prompt().value = 'Translate into French';
            prompt().dispatchEvent(new Event('input'));
            await render();
            await press(prompt(), 'Enter');
            await settle();
            expect(requests[0].context.action).toBe('prompt');
            expect(requests[0].context.prompt).toBe('Translate into French');
            expect(requests[0].instructions).toContain('Translate into French');
            expect(panel()!.querySelector('.p-inlineaiassist-result-title')!.textContent).toContain('Translate into French');
        });

        it('should run custom actions with their instructions', async () => {
            const custom: InlineAIAssistAction = { id: 'emoji', label: 'Add emojis', instructions: 'Add a few emojis.' };
            host.actions.set(['fix', custom]);
            host.adapter.set(recording(() => 'Hello world 👋'));
            await open(0, 11);
            expect(options().map((option) => option.textContent!.trim())).toEqual(['Fix spelling and grammar', 'Add emojis']);
            options()[1].click();
            await settle();
            expect(requests[0].context.action).toBe('emoji');
            expect(requests[0].instructions).toContain('Add a few emojis.');
        });

        it('should show an error with a retry that runs the action again', async () => {
            let calls = 0;
            host.adapter.set({
                complete: () => {
                    calls++;
                    if (calls === 1) {
                        throw new Error('rate limited');
                    }
                    return 'Fixed';
                }
            });
            await open();
            await press(prompt(), 'Enter');
            await settle();
            expect(host.errors).toBe(1);
            expect(panel()!.querySelector('.p-inlineaiassist-error')!.textContent).toContain('The text could not be generated.');
            expect(action('accept')).toBeNull();
            expect(document.activeElement).toBe(action('retry'));
            action('retry')!.click();
            await settle();
            expect(calls).toBe(2);
            expect(panel()!.querySelector('.p-inlineaiassist-preview')!.textContent).toBe('Fixed');
        });

        it('should explain that no adapter is configured', async () => {
            await open();
            await press(prompt(), 'Enter');
            await settle();
            expect(panel()!.querySelector('.p-inlineaiassist-error')!.textContent).toContain('No AI adapter is configured.');
        });

        it('should abort the request when discarded', async () => {
            let signal: AbortSignal | null = null;
            host.adapter.set({ complete: (request: AIAssistRequest) => ((signal = request.signal), new Observable<string>(() => undefined)) });
            await open(6, 11);
            await press(prompt(), 'Enter');
            await settle();
            await press(panel()!, 'Escape');
            expect(signal!.aborted).toBe(true);
            expect(panel()).toBeNull();
            expect(document.activeElement).toBe(field());
            expect(field().value).toBe('Hello world, this is a long sentence.');
        });

        it('should insert into an empty field from free instructions only', async () => {
            host.text = '';
            fixture.componentRef.changeDetectorRef.markForCheck();
            await render();
            host.adapter.set(recording(() => 'A short bio.'));
            await open();
            expect(options().length).toBe(0);
            prompt().value = 'Write a bio';
            prompt().dispatchEvent(new Event('input'));
            await render();
            await press(prompt(), 'Enter');
            await settle();
            expect(requests[0].instructions).toContain('Write a text for a field');
            expect(action('accept')!.textContent!.trim()).toBe('Insert');
        });
    });

    describe('Directive', () => {
        it('should add an assistant without button to a field', async () => {
            const f = TestBed.createComponent(DirectiveHost);
            document.body.appendChild(f.nativeElement);
            await render(f);
            const textarea = f.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
            const created = f.nativeElement.querySelector('p-inline-ai-assist') as HTMLElement;
            expect(created).not.toBeNull();
            expect(created.previousElementSibling).toBe(textarea);
            expect(created.querySelector('.p-inlineaiassist-trigger-button')).toBeNull();
            expect(textarea.getAttribute('aria-keyshortcuts')).toBe('Control+J');
            textarea.focus();
            textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'j', ctrlKey: true, bubbles: true, cancelable: true }));
            await render(f);
            await wait();
            expect(document.querySelector('.p-inlineaiassist-panel')).not.toBeNull();
            f.destroy();
            f.nativeElement.remove();
            expect(textarea.hasAttribute('aria-keyshortcuts')).toBe(false);
        });

        it('should link a field to a configured assistant', async () => {
            const f = TestBed.createComponent(LinkedHost);
            document.body.appendChild(f.nativeElement);
            await render(f);
            const input = f.nativeElement.querySelector('input') as HTMLInputElement;
            expect(f.nativeElement.querySelectorAll('p-inline-ai-assist').length).toBe(1);
            expect(input.getAttribute('aria-keyshortcuts')).toBe('Alt+Shift+A');
            input.focus();
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Å', code: 'KeyA', altKey: true, shiftKey: true, bubbles: true, cancelable: true }));
            await render(f);
            await wait();
            const promptInput = document.querySelector('.p-inlineaiassist-prompt') as HTMLInputElement;
            promptInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
            await render(f);
            await wait(10);
            await render(f);
            (document.querySelector('[data-p-action="accept"]') as HTMLButtonElement).click();
            await render(f);
            expect(input.value).toBe('A better title');
            f.destroy();
            f.nativeElement.remove();
        });
    });

    describe('Contenteditable', () => {
        it('should replace the selected text of an editable element', async () => {
            const f = TestBed.createComponent(EditableHost);
            document.body.appendChild(f.nativeElement);
            await render(f);
            const editor = f.nativeElement.querySelector('[contenteditable]') as HTMLElement;
            const text = editor.querySelector('p')!.firstChild as Text;
            editor.focus();
            const range = document.createRange();
            range.setStart(text, 0);
            range.setEnd(text, 11);
            const selection = document.getSelection()!;
            selection.removeAllRanges();
            selection.addRange(range);
            editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'j', ctrlKey: true, bubbles: true, cancelable: true }));
            await render(f);
            await wait();
            const promptInput = document.querySelector('.p-inlineaiassist-prompt') as HTMLInputElement;
            expect(document.activeElement).toBe(promptInput);
            promptInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
            await render(f);
            await wait(10);
            await render(f);
            (document.querySelector('[data-p-action="accept"]') as HTMLButtonElement).click();
            await render(f);
            expect(editor.textContent).toBe('Opening here.');
            f.destroy();
            f.nativeElement.remove();
        });
    });

    describe('Pass through and unstyled', () => {
        it('should apply pass-through attributes', async () => {
            const f = TestBed.createComponent(InlineAIAssist);
            f.componentRef.setInput('pt', { root: { 'data-test': 'root' }, pcTriggerButton: { root: { 'data-test': 'trigger' } } });
            await render(f);
            expect(f.nativeElement.getAttribute('data-test')).toBe('root');
            expect(f.nativeElement.querySelector('[data-test="trigger"]')).not.toBeNull();
            f.destroy();
        });

        it('should render without classes when unstyled', async () => {
            const f = TestBed.createComponent(InlineAIAssist);
            f.componentRef.setInput('unstyled', true);
            await render(f);
            expect(f.nativeElement.classList).not.toContain('p-inlineaiassist');
            f.destroy();
        });
    });
});

describe('InlineAIAssist - locale (i18n)', () => {
    const actions = [
        { id: 'summary', label: 'Résumer', instructions: 'Summarize the text.' },
        { id: 'translate', label: 'Traduire', instructions: 'Translate the text.', keywords: ['langue étrangère'] }
    ];

    async function actionIds(filterIgnoreAccents: boolean, query: string) {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideExhaustive({ locale: 'fr', filterIgnoreAccents })] });
        const f = TestBed.createComponent(InlineAIAssist);
        f.componentRef.setInput('button', false);
        f.componentRef.setInput('actions', actions);
        await f.whenStable();
        f.componentInstance.query.set(query);
        const ids = f.componentInstance
            .options()
            .filter((option) => option.action)
            .map((option) => option.action!.id);
        f.destroy();
        return ids;
    }

    it('filters the actions without case, accents counting unless filterIgnoreAccents is set', async () => {
        expect(await actionIds(false, 'RÉSU')).toEqual(['summary']);
        expect(await actionIds(false, 'resu')).toEqual([]);
        expect(await actionIds(true, 'resu')).toEqual(['summary']);
        expect(await actionIds(true, 'etrang')).toEqual(['translate']);
    });
});
