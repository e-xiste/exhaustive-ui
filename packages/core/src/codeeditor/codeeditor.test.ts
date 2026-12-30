import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField as FormFieldDirective, required } from '@angular/forms/signals';
import { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { AI_ASSIST_ADAPTER } from '@exhaustive-ui/core/aiassist';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { UIFormField } from '@exhaustive-ui/core/formfield';
import type { AIAssistAdapter, AIAssistRequest } from '@exhaustive-ui/core/types/aiassist';
import type { CodeEditorCompletionContext, CodeEditorProblem } from '@exhaustive-ui/core/types/codeeditor';
import Aura from '@exhaustive-ui/themes/aura';
import Lara from '@exhaustive-ui/themes/lara';
import Material from '@exhaustive-ui/themes/material';
import Nora from '@exhaustive-ui/themes/nora';
import { Observable, Subject } from 'rxjs';
import { userEvent } from 'vitest/browser';
import { cleanCodeEditorProposal, CodeEditor } from './codeeditor';
import { importAgain, isUnresolved } from './engine/modules';

const waitFor = async (predicate: () => unknown, what = 'condition', timeout = 4000) => {
    const start = Date.now();
    while (!predicate()) {
        if (Date.now() - start > timeout) {
            throw new Error(`waitFor timed out: ${what}`);
        }
        await new Promise((resolve) => setTimeout(resolve, 10));
    }
};

@Component({ standalone: true, imports: [CodeEditor, FormsModule], template: `<p-code-editor [(ngModel)]="code" language="text" (onChange)="changes.push($event.value)" />` })
class NgModelHost {
    readonly editor = viewChild.required(CodeEditor);
    code: string | null = 'one\r\ntwo';
    changes: string[] = [];
}

@Component({ standalone: true, imports: [CodeEditor, ReactiveFormsModule], template: `<p-codeeditor [formControl]="control" language="text" />` })
class ReactiveHost {
    readonly editor = viewChild.required(CodeEditor);
    control = new FormControl<string | null>(null, Validators.required);
}

@Component({ standalone: true, imports: [CodeEditor, FormFieldDirective], template: `<p-code-editor [formField]="f.body" language="text" />` })
class SignalFormsHost {
    readonly editor = viewChild.required(CodeEditor);
    model = signal({ body: 'draft' });
    f = form(this.model, (path) => {
        required(path.body);
    });
}

@Component({
    standalone: true,
    imports: [CodeEditor, UIFormField, ReactiveFormsModule],
    template: `<p-form-field label="Settings" hint="In JSON"><p-code-editor [formControl]="control" [languages]="['json', 'sql']" /></p-form-field>`
})
class FormFieldHost {
    readonly editor = viewChild.required(CodeEditor);
    control = new FormControl('{}');
}

@Component({
    standalone: true,
    imports: [CodeEditor],
    template: `
        <button id="before">Before</button>
        <p-code-editor [(value)]="code" language="text" [showStatusBar]="false" [toolbar]="['copy']">
            <ng-template #toolbarStart let-code let-locked="locked"
                ><span class="start">{{ code.length }} {{ locked }}</span></ng-template
            >
            <ng-template #toolbarEnd><button type="button" class="end">Run</button></ng-template>
        </p-code-editor>
        <button id="after">After</button>
    `
})
class TemplateHost {
    readonly editor = viewChild.required(CodeEditor);
    readonly code = signal('abc');
}

@Component({ standalone: true, imports: [CodeEditor, ReactiveFormsModule], template: `<input id="other" /><p-code-editor [formControl]="control" language="text" [aiAssist]="ai" />` })
class AIHost {
    readonly editor = viewChild.required(CodeEditor);
    control = new FormControl('a');
    answers = new Subject<string>();
    ai = () => this.answers;
}

const JSON_CODE = '{\n  "name": "Hook",\n  "level": 2\n}';

describe('CodeEditor', () => {
    let fixture: ComponentFixture<any>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
    });

    afterEach(() => {
        fixture?.destroy();
        fixture?.nativeElement.remove();
    });

    const el = () => fixture.nativeElement as HTMLElement;

    const $ = <T extends HTMLElement = HTMLElement>(selector: string) => el().querySelector<T>(selector)!;

    const item = (name: string) => $<HTMLButtonElement>(`[data-item="${name}"]`);

    const text = (selector: string) => $(selector)?.textContent?.trim();

    const stable = () => fixture.whenStable();

    const button = (label: string) => Array.from(el().querySelectorAll('button')).find((candidate) => (candidate.getAttribute('aria-label') ?? candidate.textContent!.trim()) === label)!;

    /** A CodeEditor with some inputs, once CodeMirror is loaded. */
    const create = async (inputs: Record<string, unknown> = {}, prepare?: (component: CodeEditor) => void) => {
        const created = TestBed.createComponent(CodeEditor);
        fixture = created;
        document.body.appendChild(created.nativeElement);
        Object.entries({ validationDelay: 0, ...inputs }).forEach(([name, value]) => created.componentRef.setInput(name, value));
        prepare?.(created.componentInstance);
        await waitFor(() => created.componentInstance.engine() || created.componentInstance.failed(), 'the editor');
        await stable();
        return created.componentInstance;
    };

    const createHost = async <T extends { editor: () => CodeEditor }>(type: new () => T) => {
        const created = TestBed.createComponent(type);
        fixture = created;
        document.body.appendChild(created.nativeElement);
        await stable();
        await waitFor(() => created.componentInstance.editor().engine(), 'the editor');
        await stable();
        return created.componentInstance;
    };

    const view = (component: CodeEditor) => component.engine()!.view;

    const type = async (component: CodeEditor, typed: string) => {
        component.focus();
        await userEvent.keyboard(typed);
        await stable();
    };

    describe('Rendering', () => {
        it('should show the code as plain text until CodeMirror is loaded', async () => {
            let load!: () => void;
            const created = TestBed.createComponent(CodeEditor);
            fixture = created;
            document.body.appendChild(created.nativeElement);
            created.componentRef.setInput('value', 'a\nb');
            created.componentRef.setInput('ariaLabel', 'Script');
            const original = created.componentInstance.loadEngine.bind(created.componentInstance);
            created.componentInstance.loadEngine = () => new Promise<void>((resolve) => (load = resolve)).then(original) as never;
            await stable();
            const plain = $('.p-codeeditor-plain');
            expect(plain.querySelector('code')!.textContent).toBe('a\nb');
            expect(plain.querySelector('[aria-hidden]')!.textContent).toBe('1\n2');
            expect(plain.getAttribute('role')).toBe('textbox');
            expect(plain.getAttribute('aria-label')).toBe('Script');
            plain.focus();
            load();
            await waitFor(() => created.componentInstance.engine(), 'the editor');
            await stable();
            expect($('.p-codeeditor-plain')).toBeNull();
            expect(document.activeElement).toBe($('.cm-content'));
        });

        it('should render the toolbar, the code and the status bar', async () => {
            const component = await create({ value: JSON_CODE });
            expect(el().classList).toContain('p-codeeditor');
            expect(Array.from(el().querySelectorAll('[data-item]')).map((control) => control.getAttribute('data-item'))).toEqual(['format', 'find', 'wrap', 'copy']);
            expect($('.cm-content').textContent).toContain('"Hook"');
            expect(text('.p-codeeditor-position')).toBe('Line 1, column 1');
            expect(text('.p-codeeditor-help')).toMatch(/indents\. Press .+ to leave\./);
            expect($('.p-codeeditor-editor').dir).toBe('ltr');
            expect(component.getSelection()).toEqual({ from: 0, to: 0, text: '' });
        });

        it('should label and describe the text box', async () => {
            await create({ inputId: 'code', required: true, invalid: true, ariaDescribedBy: 'hint', placeholder: 'Type here' });
            const content = $('.cm-content');
            expect(content.id).toBe('code');
            expect(content.getAttribute('role')).toBe('textbox');
            expect(content.getAttribute('aria-multiline')).toBe('true');
            expect(content.getAttribute('aria-label')).toBe('Code');
            expect(content.getAttribute('aria-required')).toBe('true');
            expect(content.getAttribute('aria-invalid')).toBe('true');
            const [hint, help] = content.getAttribute('aria-describedby')!.split(' ');
            expect(hint).toBe('hint');
            expect(document.getElementById(help)!.textContent).toContain('indents');
            expect(text('.cm-placeholder')).toBe('Type here');
        });

        it('should keep the help of the Tab key without a status bar', async () => {
            await create({ showStatusBar: false });
            expect($('.p-codeeditor-status-bar')).toBeNull();
            const help = $('.cm-content').getAttribute('aria-describedby')!;
            expect(document.getElementById(help)!.classList).toContain('p-hidden-accessible');
        });

        it('should apply the size, the variant and the heights', async () => {
            await create({ size: 'small', variant: 'filled', minHeight: '100px', maxHeight: '200px', height: '300px' });
            expect(el().className).toContain('p-codeeditor-sm');
            expect(el().className).toContain('p-codeeditor-filled');
            expect(el().style.height).toBe('300px');
            expect($('.p-codeeditor-editor').style.minHeight).toBe('100px');
            expect($('.p-codeeditor-editor').style.maxHeight).toBe('200px');
        });

        it('should show the numbers, the folding and the wrapping as asked', async () => {
            const component = await create({ value: JSON_CODE });
            expect($('.cm-lineNumbers')).not.toBeNull();
            expect($('.cm-foldGutter')).not.toBeNull();
            fixture.componentRef.setInput('lineNumbers', false);
            fixture.componentRef.setInput('foldable', false);
            await stable();
            expect($('.cm-lineNumbers')).toBeNull();
            expect($('.cm-foldGutter')).toBeNull();
            item('wrap').click();
            await stable();
            expect(component.wrap()).toBe(true);
            expect(item('wrap').getAttribute('aria-pressed')).toBe('true');
            expect($('.cm-content').classList).toContain('cm-lineWrapping');
        });

        it('should use the labels input and the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ codeEditor: { find: 'Rechercher', problemCount: '{count, plural, =0 {Aucun problème} one {# problème} other {# problèmes}}' } });
            await create({ labels: { copy: 'Copier' }, value: '{' });
            expect(text('[data-item="find"]')).toBe('Rechercher');
            expect(text('[data-item="copy"]')).toBe('Copier');
            await waitFor(() => button('1 problème'), 'the problem count');
        });

        it('should pass the pass-through attributes and the nonce', async () => {
            TestBed.inject(Exhaustive).csp.set({ nonce: 'abc123' });
            const component = await create({ pt: { root: { 'data-test': 'root' }, toolbar: { 'data-test': 'toolbar' }, status: 'my-status' } });
            expect(el().getAttribute('data-test')).toBe('root');
            expect($('[role="toolbar"]').getAttribute('data-test')).toBe('toolbar');
            expect($('.p-codeeditor-status').classList).toContain('my-status');
            expect(view(component).state.facet(EditorView.cspNonce)).toBe('abc123');
        });

        it('should drop its classes when unstyled', async () => {
            const component = await create({ unstyled: true, value: '{"a": 1}' });
            expect(el().className).not.toContain('p-codeeditor');
            expect(component.engine()!.getValue()).toBe('{"a": 1}');
            expect($('.tok-propertyName')).not.toBeNull();
        });

        it('should render the templates of the toolbar and hide its controls', async () => {
            const host = await createHost(TemplateHost);
            expect(text('.start')).toBe('3 false');
            expect($('.end')).not.toBeNull();
            expect(item('find')).toBeNull();
            host.editor().insertText('x');
            await stable();
            expect(host.code()).toBe('xabc');
            expect(text('.start')).toBe('4 false');
        });

        it('should hide the toolbar', async () => {
            await create({ showToolbar: false });
            expect($('[role="toolbar"]')).toBeNull();
        });

        it('should fall back to a textarea when the packages are missing', async () => {
            const error = vi.spyOn(console, 'error').mockImplementation(() => {});
            const component = await create({ value: 'abc', ariaLabel: 'Script' }, (created) => {
                created.loadEngine = () => import('./engine/modules').then(({ rejectLoad }) => rejectLoad(new TypeError('Failed to resolve module specifier "@codemirror/state"')));
            });
            const changes: string[] = [];
            component.onChange.subscribe(({ value }) => changes.push(value));
            const textarea = $<HTMLTextAreaElement>('textarea');
            expect(textarea.value).toBe('abc');
            expect(textarea.getAttribute('aria-label')).toBe('Script');
            expect(text('.p-codeeditor-load-error')).toContain('could not be loaded');
            expect(text('.p-codeeditor-load-error')).toContain('npm install @codemirror/state');
            expect(button('Try again')).toBeUndefined();
            expect(String(error.mock.calls[0][0])).toContain('npm install @codemirror/state');
            expect(Array.from(el().querySelectorAll('[data-item]')).map((control) => control.getAttribute('data-item'))).toEqual(['copy']);
            expect($('.p-codeeditor-status-bar')).toBeNull();
            textarea.value = 'abcd';
            textarea.dispatchEvent(new Event('input'));
            expect(component.value()).toBe('abcd');
            expect(changes).toEqual(['abcd']);
            component.focus();
            expect(document.activeElement).toBe(textarea);
        });
    });

    describe('Loading', () => {
        const colored = () => $('.cm-line span:not(.cm-matchingBracket)');

        const failOnce = (component: CodeEditor) => {
            const load = component.loadEngine.bind(component);
            let calls = 0;
            component.loadEngine = () => (calls++ ? load() : Promise.reject(new TypeError('Failed to fetch dynamically imported module')));
        };

        it('should try again after a failure, with what was typed meanwhile, and not blame the packages', async () => {
            const error = vi.spyOn(console, 'error').mockImplementation(() => {});
            const component = await create({ value: 'abc', language: 'text' }, failOnce);
            expect(text('.p-codeeditor-load-error')).not.toContain('npm install');
            expect(String(error.mock.calls[0][0])).not.toContain('npm install');
            const textarea = $<HTMLTextAreaElement>('textarea');
            textarea.value = 'abcd';
            textarea.dispatchEvent(new Event('input'));
            button('Try again').focus();
            button('Try again').click();
            await waitFor(() => component.engine(), 'the editor');
            await stable();
            expect(component.failed()).toBe(false);
            expect($('textarea')).toBeNull();
            expect(component.engine()!.getValue()).toBe('abcd');
            expect(document.activeElement).toBe($('.cm-content'));
        });

        it('should tell a missing package from a network failure', () => {
            expect(isUnresolved(new TypeError('Failed to resolve module specifier "@codemirror/state"'))).toBe(true);
            expect(isUnresolved(new Error("Cannot find module '@codemirror/state'"))).toBe(true);
            expect(isUnresolved(new TypeError('Failed to fetch dynamically imported module: https://a.b/c.js'))).toBe(false);
            expect(isUnresolved(new TypeError('Importing a module script failed.'))).toBe(false);
        });

        it('should ask for a file that failed twice under another address', async () => {
            const address = `${location.origin}/missing-chunk.js`;
            const failure = new TypeError(`Failed to fetch dynamically imported module: ${address}`);
            await expect(importAgain(failure)).rejects.toBe(failure);
            await expect(importAgain(failure)).rejects.toThrow('retry=1');
            await expect(importAgain(failure)).rejects.toThrow('retry=2');
            const other = new Error('down');
            await expect(importAgain(other)).rejects.toBe(other);
            await expect(importAgain(other)).rejects.toBe(other);
        });

        it('should keep the focus when the editor cannot be loaded', async () => {
            vi.spyOn(console, 'error').mockImplementation(() => {});
            let fail!: () => void;
            const created = TestBed.createComponent(CodeEditor);
            fixture = created;
            document.body.appendChild(created.nativeElement);
            created.componentInstance.loadEngine = () => new Promise((_resolve, reject) => (fail = () => reject(new Error('down'))));
            await stable();
            $('.p-codeeditor-plain').focus();
            fail();
            await waitFor(() => created.componentInstance.failed(), 'the failure');
            expect(document.activeElement).toBe($('textarea'));
        });

        it('should show plain text when CodeMirror refuses a language, at first or later', async () => {
            const error = vi.spyOn(console, 'error').mockImplementation(() => {});
            const languages = [{ name: 'bad', load: async () => ({ foreign: true }) }, 'json'];
            const component = await create({ value: '{"a": 1}', language: 'bad', languages });
            expect(component.failed()).toBe(false);
            expect(component.engine()!.getValue()).toBe('{"a": 1}');
            expect(String(error.mock.calls[0][0])).toContain('"bad"');
            fixture.componentRef.setInput('language', 'json');
            await waitFor(() => colored(), 'the colors');
            error.mockClear();
            fixture.componentRef.setInput('language', 'bad');
            await waitFor(() => error.mock.calls.length, 'the error');
            await waitFor(() => !colored(), 'plain text');
        });

        it('should use the language chosen while another one was loading', async () => {
            let release!: (extension: []) => void;
            const slow = { name: 'slow', load: () => new Promise<[]>((resolve) => (release = resolve)) };
            const created = TestBed.createComponent(CodeEditor);
            fixture = created;
            document.body.appendChild(created.nativeElement);
            Object.entries({ value: '{"a": 1}', language: 'slow', languages: [slow, 'json'] }).forEach(([name, value]) => created.componentRef.setInput(name, value));
            await waitFor(() => release, 'the first language');
            created.componentRef.setInput('language', 'json');
            await stable();
            release([]);
            await waitFor(() => colored(), 'the colors');
        });

        it('should use the SQL schema received while SQL was loading', async () => {
            const created = TestBed.createComponent(CodeEditor);
            fixture = created;
            document.body.appendChild(created.nativeElement);
            created.componentRef.setInput('language', 'sql');
            const component = created.componentInstance;
            const load = component.loadEngine.bind(component);
            let calls = 0;
            component.loadEngine = async () => {
                const [engine, languages, modules] = await load();
                const loadLanguage: typeof languages.loadLanguage = async (...parameters) => {
                    const extension = await languages.loadLanguage(...parameters);
                    if (!calls++) {
                        created.componentRef.setInput('sqlSchema', { orders: ['id'] });
                        await stable();
                    }
                    return extension;
                };
                return [engine, { ...languages, loadLanguage }, modules];
            };
            await waitFor(() => component.engine(), 'the editor');
            await stable();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await type(component, 'ord');
            await waitFor(() => Array.from(document.querySelectorAll('.cm-tooltip-autocomplete li')).some((option) => option.textContent!.includes('orders')), 'the table');
        });
    });

    describe('Forms', () => {
        it('should work with ngModel, with line breaks as \\n', async () => {
            const host = await createHost(NgModelHost);
            expect(host.editor().engine()!.getValue()).toBe('one\ntwo');
            expect(host.changes).toEqual([]);
            host.editor().insertText('1');
            expect(host.code).toBe('1one\ntwo');
            expect(host.changes).toEqual(['1one\ntwo']);
        });

        it('should work with reactive forms', async () => {
            const { control, editor } = await createHost(ReactiveHost);
            const emitted: (string | null)[] = [];
            control.valueChanges.subscribe((value) => emitted.push(value));
            expect(editor().engine()!.getValue()).toBe('');
            editor().insertText('abc');
            expect(control.value).toBe('abc');
            expect(control.valid).toBe(true);
            expect(control.dirty).toBe(true);
            expect(emitted).toEqual(['abc']);

            control.setValue('xyz');
            await stable();
            expect(editor().engine()!.getValue()).toBe('xyz');
            expect(emitted).toEqual(['abc', 'xyz']);

            control.disable();
            await stable();
            expect($('.cm-content').getAttribute('contenteditable')).toBe('false');
            expect($('.cm-content').getAttribute('aria-disabled')).toBe('true');
            expect(item('find').disabled).toBe(true);
            editor().insertText('no');
            expect(control.value).toBe('xyz');
        });

        it('should be touched when the focus leaves the component only', async () => {
            const { control, editor } = await createHost(ReactiveHost);
            editor().focus();
            item('copy').focus();
            expect(control.touched).toBe(false);
            item('copy').blur();
            await Promise.resolve();
            expect(control.touched).toBe(true);
        });

        it('should not be touched when what had the focus is removed', async () => {
            const host = await createHost(AIHost);
            let blurs = 0;
            host.editor().onBlur.subscribe(() => blurs++);
            const settle = () => new Promise((resolve) => setTimeout(resolve, 30));
            item('ai').click();
            await stable();
            await userEvent.keyboard('Do{Enter}');
            await stable();
            await settle();
            expect(document.activeElement).toBe(button('Stop'));
            expect(host.control.touched).toBe(false);
            $('#other').focus();
            expect(host.control.touched).toBe(true);
            expect(blurs).toBe(0);
        });

        it('should not be touched when CodeMirror replaces the plain text', async () => {
            const created = TestBed.createComponent(AIHost);
            fixture = created;
            document.body.appendChild(created.nativeElement);
            created.detectChanges();
            const editor = created.componentInstance.editor();
            let blurs = 0;
            editor.onBlur.subscribe(() => blurs++);
            $('.p-codeeditor-plain').focus();
            await waitFor(() => editor.engine(), 'the editor');
            await new Promise((resolve) => setTimeout(resolve, 30));
            expect(document.activeElement).toBe($('.cm-content'));
            expect(created.componentInstance.control.touched).toBe(false);
            expect(editor.focused()).toBe(true);
            expect(blurs).toBe(0);
        });

        it('should show nothing for a null value, before and after CodeMirror is loaded', async () => {
            const created = TestBed.createComponent(CodeEditor);
            fixture = created;
            document.body.appendChild(created.nativeElement);
            created.componentRef.setInput('value', null);
            created.detectChanges();
            expect($('.p-codeeditor-plain-gutter').textContent).toBe('1');
            await waitFor(() => created.componentInstance.engine(), 'the editor');
            expect(created.componentInstance.engine()!.getValue()).toBe('');
        });

        it('should work with Signal Forms', async () => {
            const host = await createHost(SignalFormsHost);
            expect(host.editor().engine()!.getValue()).toBe('draft');
            host.editor().insertText('A ');
            expect(host.model().body).toBe('A draft');
            host.model.set({ body: '' });
            await stable();
            expect(host.editor().engine()!.getValue()).toBe('');
            expect(host.f.body().invalid()).toBe(true);
        });

        it('should be labelled and described by FormField', async () => {
            await createHost(FormFieldHost);
            const content = $('.cm-content');
            const label = Array.from(el().querySelectorAll('label')).find((candidate) => candidate.textContent!.includes('Settings'))!;
            await waitFor(() => content.getAttribute('aria-labelledby')?.split(' ').includes(label.id), 'the label');
            const described = content
                .getAttribute('aria-describedby')!
                .split(' ')
                .map((id) => document.getElementById(id)?.textContent);
            expect(described.join(' ')).toContain('In JSON');
            expect(described.join(' ')).toContain('indents');
            label.click();
            expect(document.activeElement).toBe(content);
        });

        it('should keep the caret and the history when the value does not change, and emit nothing', async () => {
            const component = await create({ value: 'one\ntwo\nthree', language: 'text' });
            const changes: string[] = [];
            component.onChange.subscribe(({ value }) => changes.push(value));
            component.goTo(3, 3);
            component.insertText('X');
            const value = component.value();
            component.writeValue(value);
            await stable();
            expect(component.position()).toEqual({ line: 3, column: 4 });
            component.writeValue('ONE\ntwo\nthXree');
            await stable();
            expect(component.position()).toEqual({ line: 3, column: 4 });
            expect(changes).toEqual([value]);
            component.undo();
            expect(component.value()).toBe('ONE\ntwo\nthXree');
        });
    });

    describe('Keyboard', () => {
        it('should type, indent and dedent', async () => {
            const component = await create({ language: 'text', tabSize: 4 });
            await type(component, 'a{Tab}b');
            expect(component.value()).toBe('a   b');
            await userEvent.keyboard('{Home}{Tab}');
            await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
            expect(component.value()).toBe('a   b');
            expect(document.activeElement).toBe($('.cm-content'));
        });

        it('should leave with Escape then Tab, and not later', async () => {
            const host = await createHost(TemplateHost);
            host.editor().focus();
            await userEvent.keyboard('{Escape}');
            await stable();
            expect(host.editor().tabHelp()).toContain('moves to the next control');
            await userEvent.keyboard('b{Tab}');
            await stable();
            expect(document.activeElement).toBe($('.cm-content'));
            expect(host.editor().tabHelp()).toContain('indents');
            const value = host.code();
            await userEvent.keyboard('{Escape}{Tab}');
            expect(document.activeElement).toBe($('#after'));
            expect(host.code()).toBe(value);
            await stable();
            expect(host.editor().tabHelp()).toContain('indents');
        });

        it('should leave backwards with Escape then Shift+Tab', async () => {
            const host = await createHost(TemplateHost);
            host.editor().focus();
            await userEvent.keyboard('{Escape}{Shift>}{Tab}{/Shift}');
            expect($('[role="toolbar"]').contains(document.activeElement)).toBe(true);
        });

        it('should switch the Tab key with Ctrl+M', async () => {
            const component = await create({ language: 'text' });
            component.focus();
            await userEvent.keyboard('{Control>}m{/Control}');
            await stable();
            expect(component.tabMoves()).toBe(true);
            expect(text('.p-codeeditor-help')).toContain('moves to the next control');
            await userEvent.keyboard('{Control>}m{/Control}');
            await stable();
            expect(component.tabMoves()).toBe(false);
        });

        it('should let Tab move the focus with tabBehavior', async () => {
            const component = await create({ language: 'text', tabBehavior: 'focus' });
            component.focus();
            await userEvent.keyboard('{Tab}');
            expect(document.activeElement).not.toBe($('.cm-content'));
            expect(component.value()).toBe('');
        });

        it('should reach the toolbar with Alt+F10, move with the arrows and come back with Escape', async () => {
            const component = await create({ value: '{}' });
            component.focus();
            await userEvent.keyboard('{Alt>}{F10}{/Alt}');
            expect(document.activeElement).toBe(item('format'));
            await userEvent.keyboard('{ArrowRight}');
            expect(document.activeElement).toBe(item('find'));
            await stable();
            expect(item('find').tabIndex).toBe(0);
            expect(item('format').tabIndex).toBe(-1);
            await userEvent.keyboard('{End}');
            expect(document.activeElement).toBe(item('copy'));
            await userEvent.keyboard('{Escape}');
            expect(document.activeElement).toBe($('.cm-content'));
        });

        it('should reverse the arrows from right to left', async () => {
            const component = await create({ value: '{}' });
            el().dir = 'rtl';
            component.focus();
            await userEvent.keyboard('{Alt>}{F10}{/Alt}{ArrowLeft}');
            expect(document.activeElement).toBe(item('find'));
        });

        it('should close brackets and undo and redo', async () => {
            const component = await create({ language: 'json' });
            await type(component, '[[');
            expect(component.value()).toBe('[]');
            component.undo();
            expect(component.value()).toBe('');
            component.redo();
            expect(component.value()).toBe('[]');
        });
    });

    describe('Languages', () => {
        it('should load every built-in language', async () => {
            const samples = { json: '{"a": 1}', sql: 'select 1', typescript: 'const a = 1;', javascript: 'const a = 1;', html: '<b>1</b>', css: 'a { top: 1px }', markdown: '# Title' };
            const component = await create({ value: '', unstyled: true });
            for (const [language, value] of Object.entries(samples)) {
                fixture.componentRef.setInput('language', language);
                fixture.componentRef.setInput('value', value);
                await waitFor(() => $('.cm-line [class*="tok-"]'), language);
                fixture.componentRef.setInput('language', 'text');
                await waitFor(() => !$('.cm-line [class*="tok-"]'), 'plain text');
            }
            expect(component.engine()!.getValue()).toBe('# Title');
        });

        it('should color every kind of text from its token', async () => {
            await create({ language: 'typescript', value: "// note\nconst a: Name = call('b', 1, c.d);" });
            const rules = (element: Element) =>
                Array.from(document.styleSheets)
                    .flatMap((sheet) => Array.from(sheet.cssRules))
                    .filter((rule) => rule instanceof CSSStyleRule && Array.from(element.classList).some((name) => rule.selectorText === `.${name}`))
                    .map((rule) => rule.cssText)
                    .join();
            const kinds: Record<string, string> = { '// note': 'comment', const: 'keyword', Name: 'type', call: 'function', "'b'": 'string', '1': 'number', d: 'property' };
            const spans = Array.from(el().querySelectorAll('.cm-line span'));
            for (const [content, kind] of Object.entries(kinds)) {
                expect(rules(spans.find((span) => span.textContent === content)!), content).toContain(`syntax-${kind}-color`);
            }
        });

        it('should offer the languages and load one of the application', async () => {
            const load = vi.fn(async () => EditorState.languageData.of(() => []));
            const component = await create({ languages: ['json', 'ts', { name: 'liquid', label: 'Liquid', load }, 'text'] });
            const select = item('language') as unknown as HTMLSelectElement;
            expect(Array.from(select.options).map((option) => option.text)).toEqual(['JSON', 'TypeScript', 'Liquid', 'Plain text']);
            expect(select.value).toBe('json');
            expect(load).not.toHaveBeenCalled();
            await userEvent.selectOptions(select, 'liquid');
            await stable();
            expect(component.language()).toBe('liquid');
            expect(load).toHaveBeenCalledTimes(1);
            expect(item('format')).toBeNull();
        });

        it('should say when a language is unknown, and show plain text', async () => {
            const error = vi.spyOn(console, 'error').mockImplementation(() => {});
            const component = await create({ language: 'cobol', value: 'MOVE A TO B' });
            expect(error.mock.calls[0][0]).toContain('"cobol"');
            expect(component.engine()!.getValue()).toBe('MOVE A TO B');
        });
    });

    describe('Completion', () => {
        const options = () => Array.from(document.querySelectorAll('.cm-tooltip-autocomplete li')).map((option) => option.textContent);

        it('should complete from a list with the keyboard', async () => {
            const component = await create({ language: 'text', completions: ['customer.name', { label: 'customer.email', detail: 'string' }] });
            await type(component, 'cus');
            await waitFor(() => options().length === 2, 'the list');
            expect(options()).toContain('customer.emailstring');
            // CodeMirror ignores the keys during the first moments of the list
            await new Promise((resolve) => setTimeout(resolve, 120));
            await userEvent.keyboard('{ArrowDown}{Enter}');
            expect(['customer.name', 'customer.email']).toContain(component.value());
            expect(document.activeElement).toBe($('.cm-content'));
        });

        it('should give the context to the function and abort the late ones', async () => {
            const contexts: CodeEditorCompletionContext[] = [];
            const component = await create({
                language: 'text',
                completions: (context: CodeEditorCompletionContext) => {
                    contexts.push(context);
                    return contexts.length === 1 ? new Promise(() => {}) : Promise.resolve([{ label: 'total_ttc', insert: 'total_ttc()' }]);
                }
            });
            await type(component, 'x to');
            await waitFor(() => contexts.length, 'the first call');
            await type(component, 't');
            await waitFor(() => options().length === 1, 'the list');
            expect(contexts[0].signal.aborted).toBe(true);
            expect(contexts.at(-1)).toMatchObject({ before: 'x tot', word: 'tot', position: 5, language: 'text', explicit: false });
            await new Promise((resolve) => setTimeout(resolve, 120));
            await userEvent.keyboard('{Tab}');
            expect(component.value()).toBe('x total_ttc()');
        });

        it('should complete the SQL schema and the keywords', async () => {
            const component = await create({ language: 'sql', value: 'SELECT  FROM orders', sqlSchema: { orders: ['id', { name: 'status', type: 'text' }] } });
            component.goTo(1, 8);
            await type(component, 'orders.s');
            await waitFor(() => options().some((option) => option!.startsWith('status')), 'the columns');
            expect(options()[0]).toBe('statusorders, text');
        });

        it('should complete the JSON schema', async () => {
            const component = await create({ value: '{\n  \n}', jsonSchema: { type: 'object', properties: { retry: { type: 'integer' }, mode: { enum: ['live', 'test'] } } } });
            component.goTo(2, 3);
            await type(component, '"');
            await waitFor(() => options().length === 2, 'the properties');
            await new Promise((resolve) => setTimeout(resolve, 120));
            await userEvent.keyboard('{Enter}');
            expect(component.value()).toMatch(/^\{\n {2}"(retry|mode)": \n\}$/);
        });
    });

    describe('Problems', () => {
        it('should show the JSON errors and go to them', async () => {
            const component = await create();
            const emitted: CodeEditorProblem[][] = [];
            component.onDiagnosticsChange.subscribe((problems) => emitted.push(problems));
            component.writeValue('{\n  "a": 1\n  "b": 2\n}');
            await waitFor(() => component.problems().length === 1, 'the problem');
            await stable();
            expect(emitted.at(-1)![0]).toMatchObject({ severity: 'error', line: 3, column: 3 });
            const problem = $<HTMLButtonElement>('.p-codeeditor-problem');
            expect(problem.textContent).toContain('Error');
            expect(problem.textContent).toContain('A comma is missing here');
            expect(problem.textContent).toContain('Line 3');
            expect($('.cm-lint-marker-error')).not.toBeNull();
            problem.click();
            expect(component.position()).toEqual({ line: 3, column: 3 });
            expect(document.activeElement).toBe($('.cm-content'));

            const count = button('1 problem');
            expect(count.getAttribute('aria-expanded')).toBe('true');
            count.click();
            await stable();
            expect($('.p-codeeditor-problems')).toBeNull();
            expect(component.showProblems()).toBe(false);

            component.writeValue('{}');
            await waitFor(() => !component.problems().length, 'no problem');
            expect(emitted.at(-1)).toEqual([]);
        });

        it('should merge the problems of the application and move through them with F8', async () => {
            const component = await create({
                language: 'text',
                value: 'one\ntwo three\nfour',
                diagnostics: [
                    { line: 3, message: 'Third', severity: 'warning' },
                    { line: 2, column: 5, message: 'Second' }
                ]
            });
            await waitFor(() => component.problems().length === 2, 'the problems');
            expect(component.problems().map(({ line, column, from, to, severity }) => [line, column, from, to, severity])).toEqual([
                [2, 5, 8, 13, 'error'],
                [3, 1, 14, 18, 'warning']
            ]);
            component.focus();
            await userEvent.keyboard('{F8}');
            expect(component.position()).toEqual({ line: 2, column: 5 });
            await waitFor(() => component.announcement().includes('Error: Second (Line 2)'), 'the announcement');
            await userEvent.keyboard('{F8}');
            expect(component.position().line).toBe(3);
            await userEvent.keyboard('{Shift>}{F8}{/Shift}');
            expect(component.position().line).toBe(2);
        });

        it('should move the problems with the text around them', async () => {
            const component = await create({ language: 'text', value: 'one\ntwo', diagnostics: [{ line: 2, message: 'Here' }] });
            await waitFor(() => component.problems().length === 1, 'the problem');
            component.insertText('zero\n');
            expect(component.problems()[0]).toMatchObject({ line: 3, column: 1 });
        });

        it('should drop the late answers of the validator', async () => {
            const calls: { code: string; signal: AbortSignal; answer: (problems: unknown) => void }[] = [];
            const component = await create({
                language: 'text',
                value: 'a',
                validator: (code: string, { signal: abort }: { signal: AbortSignal }) => new Promise((answer) => calls.push({ code, signal: abort, answer }))
            });
            await waitFor(() => calls.length, 'the first check');
            const first = calls.length - 1;
            component.insertText('b');
            await waitFor(() => calls.length > first + 1, 'the second check');
            expect(calls[first].signal.aborted).toBe(true);
            calls.at(-1)!.answer([{ line: 1, message: 'New' }]);
            calls[first].answer([{ line: 1, message: 'Old' }]);
            await waitFor(() => component.problems().length, 'the answer');
            await new Promise((resolve) => setTimeout(resolve, 20));
            expect(component.problems().map(({ message }) => message)).toEqual(['New']);
        });

        it('should not tell the same problems twice', async () => {
            const component = await create({ language: 'text', value: 'a\nb', diagnostics: [{ line: 1, message: 'm' }] });
            await new Promise((resolve) => setTimeout(resolve, 30));
            const told: unknown[] = [];
            component.onDiagnosticsChange.subscribe((problems) => told.push(problems));
            view(component).dispatch({ changes: { from: 3, insert: 'x' } });
            fixture.componentRef.setInput('diagnostics', [{ line: 1, message: 'm' }]);
            await stable();
            await new Promise((resolve) => setTimeout(resolve, 60));
            expect(told).toEqual([]);
            fixture.componentRef.setInput('diagnostics', [{ line: 1, message: 'm', severity: 'warning' }]);
            await stable();
            expect(told.length).toBe(1);
        });

        it('should survive a validator that throws', async () => {
            const error = vi.spyOn(console, 'error').mockImplementation(() => {});
            const component = await create({
                value: '{',
                validator: () => {
                    throw new Error('down');
                }
            });
            await waitFor(() => component.problems().length === 1, 'the JSON problem');
            expect(error).toHaveBeenCalled();
        });

        it('should check the JSON schema', async () => {
            const component = await create({ value: '{"level": 9}', jsonSchema: { type: 'object', required: ['name'], properties: { level: { type: 'integer', maximum: 3 } } } });
            await waitFor(() => component.problems().length === 2, 'the problems');
            expect(component.problems().every(({ severity }) => severity === 'warning')).toBe(true);
        });
    });

    describe('Formatting', () => {
        it('should format JSON as one step of the history', async () => {
            const component = await create({ value: '{"a":[1,2],"b":{}}' });
            item('format').click();
            await waitFor(() => component.status() === 'Formatted', 'the status');
            expect(component.value()).toBe(JSON.stringify({ a: [1, 2], b: {} }, null, 2));
            component.undo();
            expect(component.value()).toBe('{"a":[1,2],"b":{}}');
        });

        it('should leave invalid JSON as it is and say why', async () => {
            const component = await create({ value: '{"a":' });
            expect(await component.format()).toBe(false);
            expect(component.value()).toBe('{"a":');
            expect(component.status()).toBe('Fix the errors before formatting');
        });

        it('should use the formatter of the application, and hide the button without one', async () => {
            const component = await create({ language: 'sql', value: 'select 1' });
            expect(item('format')).toBeNull();
            expect(await component.format()).toBe(false);
            fixture.componentRef.setInput('formatter', async (code: string) => code.toUpperCase());
            await stable();
            expect(item('format')).not.toBeNull();
            expect(await component.format()).toBe(true);
            expect(component.value()).toBe('SELECT 1');
            fixture.componentRef.setInput('formatter', () => Promise.reject(new Error('no')));
            await stable();
            expect(await component.format()).toBe(false);
            expect(component.status()).toBe('The code could not be formatted');
        });

        it('should drop the answer when the code changed in the meantime', async () => {
            let answer!: (code: string) => void;
            const component = await create({ language: 'text', value: 'a', formatter: () => new Promise((resolve) => (answer = resolve)) });
            const formatted = component.format();
            component.insertText('b');
            answer('A');
            expect(await formatted).toBe(false);
            expect(component.value()).toBe('ba');
        });
    });

    describe('Search', () => {
        const openSearch = async (component: CodeEditor) => {
            component.focus();
            await userEvent.keyboard('{Control>}f{/Control}');
            await stable();
        };

        it('should find, count and move', async () => {
            const component = await create({ language: 'text', value: 'Cat cat\ncategory dog' });
            await openSearch(component);
            const field = $<HTMLInputElement>('.p-codeeditor-search input');
            expect(document.activeElement).toBe(field);
            await userEvent.keyboard('cat');
            await stable();
            expect(text('.p-codeeditor-match-count')).toBe('3 matches');
            await userEvent.keyboard('{Enter}');
            await stable();
            expect(text('.p-codeeditor-match-count')).toBe('1 of 3');
            await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
            await stable();
            expect(text('.p-codeeditor-match-count')).toBe('3 of 3');
            expect(document.activeElement).toBe(field);
            button('Match case').click();
            await stable();
            expect(component.matches().count).toBe(2);
            button('Whole word').click();
            await stable();
            expect(component.matches().count).toBe(1);
            await userEvent.keyboard('{Escape}');
            await stable();
            expect($('.p-codeeditor-search')).toBeNull();
            expect(document.activeElement).toBe($('.cm-content'));
            expect(item('find').getAttribute('aria-expanded')).toBe('false');
        });

        it('should start from the selection, and say when an expression is invalid', async () => {
            const component = await create({ language: 'text', value: 'a.c abc' });
            view(component).dispatch({ selection: { anchor: 0, head: 3 } });
            await openSearch(component);
            expect($<HTMLInputElement>('.p-codeeditor-search input').value).toBe('a.c');
            expect(component.matches().count).toBe(1);
            component.toggleSearchOption('regexp');
            expect(component.matches().count).toBe(2);
            component.updateSearch({ search: '(' });
            await waitFor(() => text('.p-codeeditor-match-count') === 'Invalid expression', 'the message');
        });

        it('should find a selection with line breaks, tabs and backslashes', async () => {
            for (const selected of ['foo\nbar', 'a\tb', 'C:\\new', 'x\\\ny']) {
                const component = await create({ language: 'text', value: `${selected} ${selected}` });
                view(component).dispatch({ selection: { anchor: 0, head: selected.length } });
                component.openSearch();
                await stable();
                expect(component.matches(), selected).toEqual({ count: 2, index: 1, valid: true });
                component.updateSearch({ replace: '\\new' });
                component.replaceMatches();
                expect(component.value()).toBe('\\new \\new');
                component.undo();
                component.toggleSearchOption('regexp');
                view(component).dispatch({ selection: { anchor: 0, head: selected.length } });
                component.openSearch();
                expect(component.matches().count, `${selected} as an expression`).toBe(2);
                // typed as it is, without line breaks
                component.toggleSearchOption('regexp');
                component.updateSearch({ search: 'C:' });
                component.updateSearch({ search: 'C:\\new' });
                expect(component.matches().count).toBe(selected === 'C:\\new' ? 2 : 0);
                fixture.destroy();
                fixture.nativeElement.remove();
            }
        });

        it('should stay closed when it is opened and closed at once', async () => {
            const component = await create({ language: 'text', value: 'x' });
            component.openSearch();
            component.closeSearch();
            await stable();
            await new Promise((resolve) => setTimeout(resolve, 20));
            expect(component.searchOpen()).toBe(false);
        });

        it('should take the new selection when it is already open, and count again after a change from outside', async () => {
            const component = await create({ language: 'text', value: 'one two one two two' });
            view(component).dispatch({ selection: { anchor: 0, head: 3 } });
            await openSearch(component);
            expect(component.matches().count).toBe(2);
            view(component).dispatch({ selection: { anchor: 4, head: 7 } });
            await openSearch(component);
            expect($<HTMLInputElement>('.p-codeeditor-search input').value).toBe('two');
            expect(component.matches().count).toBe(3);
            component.writeValue('two');
            await waitFor(() => component.matches().count === 1, 'the count');
        });

        it('should not run an expression while it is typed, but before it moves', async () => {
            const component = await create({ language: 'text', value: 'aab' });
            component.openSearch();
            component.toggleSearchOption('regexp');
            const count = vi.spyOn(component.engine()!, 'searchState');
            const set = vi.spyOn(component.engine()!, 'setSearch');
            for (const search of ['(', '(a', '(a+', '(a+)']) {
                component.updateSearch({ search });
            }
            expect(count).not.toHaveBeenCalled();
            expect(set).not.toHaveBeenCalled();
            component.findMatch(1);
            expect(set).toHaveBeenCalledTimes(1);
            expect(component.getSelection().text).toBe('aa');
            component.updateSearch({ search: 'b' });
            await waitFor(() => component.matches().count === 1 && set.mock.calls.length === 2, 'the count');
        });

        it('should close with an icon button at the end of the first row', async () => {
            const component = await create({ language: 'text', value: 'x' });
            (fixture.nativeElement as HTMLElement).style.width = '530px';
            component.openSearch();
            await stable();
            const close = button('Close');
            expect(close.textContent!.trim()).toBe('');
            expect(close.title).toBe('Close');
            component.updateSearch({ search: 'x' });
            await stable();
            const field = $('.p-codeeditor-search input').getBoundingClientRect();
            expect($('.p-codeeditor-match-count').getBoundingClientRect().top).toBeLessThan(field.bottom);
            expect(Math.abs(close.getBoundingClientRect().top - field.top)).toBeLessThan(2);
            close.click();
            await stable();
            expect(component.searchOpen()).toBe(false);
        });

        it('should replace one match, then all', async () => {
            const component = await create({ language: 'text', value: 'x x x' });
            component.openSearch();
            await stable();
            component.updateSearch({ search: 'x', replace: 'y' });
            component.findMatch(1);
            button('Replace').click();
            await stable();
            expect(component.value()).toBe('y x x');
            button('Replace all').click();
            await stable();
            expect(component.value()).toBe('y y y');
            expect(component.status()).toBe('2 matches replaced');
            component.undo();
            expect(component.value()).toBe('y x x');
        });

        it('should not offer to replace when readonly', async () => {
            const component = await create({ language: 'text', value: 'x', readonly: true });
            component.openSearch();
            await stable();
            expect(el().querySelectorAll('.p-codeeditor-search input').length).toBe(1);
        });
    });

    describe('Read-only', () => {
        it('should not be changed, but can be read and copied', async () => {
            const copied = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
            const component = await create({ value: '{"a":1}', readonly: true });
            expect(item('format')).toBeNull();
            component.insertText('x');
            await type(component, 'x');
            expect(component.value()).toBe('{"a":1}');
            expect($('.cm-content').getAttribute('aria-readonly')).toBe('true');
            await component.copy();
            expect(copied).toHaveBeenCalledWith('{"a":1}');
            expect(component.status()).toBe('Copied');
            await userEvent.keyboard('{Tab}');
            expect(document.activeElement).not.toBe($('.cm-content'));
        });
    });

    describe('AI', () => {
        const ask = async (prompt = 'Rename') => {
            item('ai').click();
            await stable();
            expect(document.activeElement).toBe($('.p-codeeditor-ai input'));
            await userEvent.keyboard(`${prompt}{Enter}`);
            await stable();
        };

        it('should not be offered without an adapter', async () => {
            await create({ value: 'a' });
            expect(item('ai')).toBeNull();
        });

        it('should fall back to the adapter of the application', async () => {
            const adapter: AIAssistAdapter = { complete: async () => 'b' };
            TestBed.overrideProvider(AI_ASSIST_ADAPTER, { useValue: adapter });
            await create({ value: 'a' });
            expect(item('ai')).not.toBeNull();
            fixture.componentRef.setInput('aiAssist', null);
            await stable();
            expect(item('ai')).toBeNull();
        });

        it('should show a proposal without writing it, apply it as one undo step and announce it', async () => {
            const requests: AIAssistRequest[] = [];
            const code = 'const a = 1;\nconst b = 2;\nlog(a);\n';
            const component = await create({
                language: 'typescript',
                value: code,
                aiAssist: async (request: AIAssistRequest) => {
                    requests.push(request);
                    return '```ts\nconst total = 1;\nconst b = 2;\nlog(total);\nlog(b);\n```';
                }
            });
            const applied: unknown[] = [];
            component.onAIApply.subscribe((event) => applied.push(event));
            await ask();
            await waitFor(() => component.aiStatus() === 'review', 'the proposal');
            await stable();
            expect(requests[0]).toMatchObject({ task: 'inline', text: code, context: { action: 'prompt', prompt: 'Rename', wholeField: true, language: 'typescript' } });
            expect(component.value()).toBe(code);
            expect(Array.from(el().querySelectorAll('.cm-line.p-codeeditor-removed')).map((line) => line.textContent)).toEqual(['const a = 1;', 'log(a);']);
            expect(Array.from(el().querySelectorAll('ins.p-codeeditor-added')).map((line) => line.textContent)).toEqual(['const total = 1;', 'log(total);', 'log(b);']);
            expect(document.activeElement).toBe(button('Apply'));
            await waitFor(() => component.announcement().includes('Lines added: 3, lines removed: 2'), 'the announcement');

            component.insertText('no');
            expect(component.value()).toBe(code);
            expect(component.tabHelp()).toContain('moves to the next control');

            button('Apply').click();
            await stable();
            const result = 'const total = 1;\nconst b = 2;\nlog(total);\nlog(b);\n';
            expect(component.value()).toBe(result);
            expect(applied).toEqual([{ prompt: 'Rename', original: code, proposal: result }]);
            expect($('.p-codeeditor-ai')).toBeNull();
            expect($('.p-codeeditor-removed')).toBeNull();
            expect(document.activeElement).toBe($('.cm-content'));
            component.undo();
            expect(component.value()).toBe(code);
            component.redo();
            expect(component.value()).toBe(result);
        });

        it('should send the selection only, and discard with Escape', async () => {
            const requests: AIAssistRequest[] = [];
            const component = await create({
                language: 'text',
                value: 'one two three',
                aiAssist: async (request: AIAssistRequest) => {
                    requests.push(request);
                    return 'TWO';
                }
            });
            const discarded: unknown[] = [];
            component.onAIDiscard.subscribe((event) => discarded.push(event));
            view(component).dispatch({ selection: { anchor: 4, head: 7 } });
            await ask('Upper case');
            await waitFor(() => component.aiStatus() === 'review', 'the proposal');
            await stable();
            expect(requests[0]).toMatchObject({ text: 'two', context: { before: 'one ', after: ' three', wholeField: false } });
            expect(text('ins.p-codeeditor-added')).toBe('one TWO three');
            await userEvent.keyboard('{Escape}');
            await stable();
            expect(component.value()).toBe('one two three');
            expect(discarded).toEqual([{ prompt: 'Upper case', original: 'two', proposal: 'TWO' }]);
            expect($('ins')).toBeNull();
            component.insertText('2');
            expect(component.value()).toBe('one 2 three');
        });

        it('should stream, stop and abort the request', async () => {
            let abort: AbortSignal | undefined;
            const chunks = new Subject<string>();
            const component = await create({
                language: 'text',
                value: 'a',
                aiAssist: (request: AIAssistRequest) => {
                    abort = request.signal;
                    return chunks;
                }
            });
            await ask();
            expect(document.activeElement).toBe(button('Stop'));
            chunks.next('partial');
            await waitFor(() => text('.p-codeeditor-ai-preview') === 'partial', 'the preview');
            component.insertText('no');
            expect(component.value()).toBe('a');
            button('Stop').click();
            await stable();
            expect(abort!.aborted).toBe(true);
            expect(component.aiStatus()).toBe('ask');
            expect($<HTMLInputElement>('.p-codeeditor-ai input').value).toBe('Rename');
            component.insertText('b');
            expect(component.value()).toBe('ba');
        });

        it('should show an error and try again', async () => {
            vi.spyOn(console, 'error').mockImplementation(() => {});
            let calls = 0;
            const component = await create({ language: 'text', value: 'a', aiAssist: async () => (++calls === 1 ? Promise.reject(new Error('down')) : 'b') });
            await ask();
            await waitFor(() => component.aiStatus() === 'error', 'the error');
            await stable();
            expect(text('.p-codeeditor-ai-error')).toBe('The suggestion could not be generated');
            expect(document.activeElement).toBe(button('Try again'));
            button('Try again').click();
            await waitFor(() => component.aiStatus() === 'review', 'the proposal');
        });

        it('should say when nothing changes', async () => {
            const component = await create({ language: 'text', value: 'a', aiAssist: async () => 'a' });
            await ask();
            await waitFor(() => component.status() === 'No change suggested', 'the status');
            expect(component.aiStatus()).toBe('ask');
        });

        it('should end the review when the application writes another code', async () => {
            const component = await create({ language: 'text', value: 'a', aiAssist: async () => 'b' });
            await ask();
            await waitFor(() => component.aiStatus() === 'review', 'the proposal');
            component.writeValue('c');
            await stable();
            expect(component.aiStatus()).toBe('closed');
            expect($('ins')).toBeNull();
            expect(component.value()).toBe('c');
        });

        it('should abort when destroyed', async () => {
            let unsubscribed = false;
            await create({ language: 'text', value: 'a', aiAssist: () => new Observable<string>(() => () => (unsubscribed = true)) });
            await ask();
            fixture.destroy();
            expect(unsubscribed).toBe(true);
        });

        it('should show additions and removals at both ends of the code', async () => {
            const samples = [
                ['a\nb', 'a\nb\nc'],
                ['a\nb', 'z\na\nb'],
                ['a\nb\nc', 'a\nb'],
                ['a\nb\nc', 'b\nc'],
                ['', 'x\ny'],
                ['a\n\nb', 'a\nb'],
                ['a\nb', 'c'],
                ['a', 'a\n\n'],
                ['a\nb\nc\nd', 'A\nb\nC\nd\ne']
            ];
            const component = await create({ language: 'text' });
            const engine = component.engine()!;
            for (const [before, after] of samples) {
                component.writeValue(before);
                await stable();
                expect(engine.review(after)).not.toBeNull();
                expect(el().querySelectorAll('ins').length).toBeGreaterThanOrEqual(after.split('\n').length > before.split('\n').length ? 1 : 0);
                expect(engine.applyReview()).toBe(true);
                expect(engine.getValue()).toBe(after);
                component.undo();
                expect(engine.getValue()).toBe(before);
            }
        });

        it('should clean the answers', () => {
            expect(cleanCodeEditorProposal('```json\n{}\n```', '[]')).toBe('{}');
            expect(cleanCodeEditorProposal('```json\n{}', '[]')).toBe('{}');
            expect(cleanCodeEditorProposal('a\n', 'b')).toBe('a');
            expect(cleanCodeEditorProposal('a', 'b\n')).toBe('a\n');
            expect(cleanCodeEditorProposal('```js\na\n```', '```js\nb\n```')).toBe('```js\na\n```');
        });

        it('should drop a single fence and the sentences around it, and no other fence', () => {
            expect(cleanCodeEditorProposal('Here it is:\n\n```js\n  a\n\n  b\n```\nI renamed it.', 'c', 'javascript')).toBe('  a\n\n  b');
            const two = '```sh\nnpm i\n```\nthen\n```sh\nnpm t\n```';
            expect(cleanCodeEditorProposal(two, 'npm i')).toBe(two);
            expect(cleanCodeEditorProposal('```sh\nnpm i\n```', 'npm i', 'markdown')).toBe('```sh\nnpm i\n```');
            expect(cleanCodeEditorProposal('```\n```', 'a\n')).toBe('');
        });

        it('should clean a long answer at once', () => {
            const start = performance.now();
            cleanCodeEditorProposal(`a${'\n'.repeat(200000)}b`, 'x');
            expect(performance.now() - start).toBeLessThan(1000);
        });

        it('should keep the fences of a Markdown proposal', async () => {
            const component = await create({ language: 'md', value: 'npm i', aiAssist: async () => '```sh\nnpm i\n```' });
            await ask();
            await waitFor(() => component.aiStatus() === 'review', 'the proposal');
            component.applyAI();
            expect(component.value()).toBe('```sh\nnpm i\n```');
        });

        it('should not write a proposal in a control disabled or made read-only during the review', async () => {
            const host = await createHost(AIHost);
            const discarded: unknown[] = [];
            host.editor().onAIDiscard.subscribe((event) => discarded.push(event));
            await ask();
            host.answers.next('b');
            host.answers.complete();
            await waitFor(() => host.editor().aiStatus() === 'review', 'the proposal');
            await stable();
            host.control.disable();
            // before the page is updated
            host.editor().applyAI();
            await stable();
            expect(host.control.value).toBe('a');
            expect(host.editor().aiStatus()).toBe('closed');
            expect($('ins')).toBeNull();
            expect(discarded.length).toBe(1);

            fixture.destroy();
            fixture.nativeElement.remove();
            const component = await create({ language: 'text', value: 'a', aiAssist: async () => 'b' });
            await ask();
            await waitFor(() => component.aiStatus() === 'review', 'the proposal');
            fixture.componentRef.setInput('readonly', true);
            await stable();
            expect($('.p-codeeditor-ai')).toBeNull();
            expect($('ins')).toBeNull();
            expect(component.value()).toBe('a');
        });

        it('should cancel the request and close the bar when the control is disabled', async () => {
            const host = await createHost(AIHost);
            await ask();
            expect(host.answers.observed).toBe(true);
            host.control.disable();
            await stable();
            expect(host.answers.observed).toBe(false);
            expect($('.p-codeeditor-ai')).toBeNull();
            host.control.enable();
            await stable();
            item('ai').click();
            await stable();
            host.control.disable();
            await stable();
            expect($('.p-codeeditor-ai')).toBeNull();
        });

        it('should leave the focus where the user moved it when the answer comes', async () => {
            vi.spyOn(console, 'error').mockImplementation(() => {});
            const host = await createHost(AIHost);
            const other = $('#other');
            const settle = async () => {
                await stable();
                await new Promise((resolve) => setTimeout(resolve, 60));
            };
            await ask();
            other.focus();
            host.answers.next('b');
            host.answers.complete();
            await waitFor(() => host.editor().aiStatus() === 'review', 'the proposal');
            await settle();
            expect(document.activeElement).toBe(other);
            expect(host.editor().announcement()).toContain('Suggested change ready');
            await userEvent.keyboard(' ');
            expect(host.control.value).toBe('a');
            host.editor().discardAI();
            await stable();

            host.answers = new Subject();
            await ask();
            other.focus();
            host.answers.error(new Error('down'));
            await settle();
            expect(host.editor().aiStatus()).toBe('error');
            expect(document.activeElement).toBe(other);
            host.editor().closeAI();
            await stable();

            host.answers = new Subject();
            await ask();
            other.focus();
            host.control.setValue('c');
            host.answers.complete();
            await settle();
            expect(host.editor().aiStatus()).toBe('closed');
            expect(host.editor().announcement()).toBe('Suggestion discarded');
            expect(document.activeElement).toBe(other);
        });

        it('should tell that a review ended by another value, and give the focus back to the code', async () => {
            const component = await create({ language: 'text', value: 'a', aiAssist: async () => 'b' });
            const discarded: unknown[] = [];
            component.onAIDiscard.subscribe((event) => discarded.push(event));
            await ask();
            await waitFor(() => component.aiStatus() === 'review', 'the proposal');
            await stable();
            component.writeValue('c');
            await stable();
            await waitFor(() => component.announcement() === 'Suggestion discarded', 'the announcement');
            expect(document.activeElement).toBe($('.cm-content'));
            expect(discarded).toEqual([{ prompt: 'Rename', original: 'a', proposal: 'b' }]);
            expect(component.aiPrompt()).toBe('');
        });

        it('should review an empty answer as a deletion, and not the lack of an answer', async () => {
            let answer: string | null = '';
            const component = await create({ language: 'text', value: 'a\nb', aiAssist: async () => answer as string });
            await ask('Delete all');
            await waitFor(() => component.aiStatus() === 'review', 'the proposal');
            await stable();
            await waitFor(() => component.announcement().includes('Lines added: 0, lines removed: 2'), 'the announcement');
            expect($('ins')).toBeNull();
            button('Apply').click();
            await stable();
            expect(component.value()).toBe('');
            component.undo();
            expect(component.value()).toBe('a\nb');
            answer = null;
            await ask('Delete all');
            await waitFor(() => component.status() === 'No change suggested', 'the status');
            expect(component.aiStatus()).toBe('ask');
        });

        it('should discard with Escape in the code, and keep it from the dialog around the editor', async () => {
            let outside = 0;
            const component = await create({ language: 'text', value: 'one two', aiAssist: async () => 'x' });
            el().addEventListener('keydown', (event) => event.key === 'Escape' && outside++);
            view(component).dispatch({ selection: { anchor: 0, head: 3 } });
            await ask();
            await waitFor(() => component.aiStatus() === 'review', 'the proposal');
            await stable();
            component.focus();
            await userEvent.keyboard('{Escape}');
            await stable();
            expect(component.aiStatus()).toBe('closed');
            expect(component.value()).toBe('one two');
            expect(outside).toBe(0);
        });
    });

    describe('Destruction', () => {
        it('should not create an editor after it is destroyed', async () => {
            const created = TestBed.createComponent(CodeEditor);
            fixture = created;
            await stable();
            created.destroy();
            await new Promise((resolve) => setTimeout(resolve, 200));
            expect(created.componentInstance.engine()).toBeNull();
        });

        it('should add its styles to the page once for all the editors', async () => {
            const rules = () => Array.from(document.styleSheets).reduce((count, sheet) => count + sheet.cssRules.length, 0) + document.adoptedStyleSheets.reduce((count, sheet) => count + sheet.cssRules.length, 0);
            await create();
            const before = rules();
            fixture.destroy();
            fixture.nativeElement.remove();
            await create();
            expect(rules()).toBe(before);
        });

        it('should remove the view and cancel the checks', async () => {
            let checking: AbortSignal | undefined;
            const component = await create({
                language: 'text',
                value: 'a',
                validator: (_code: string, { signal: abort }: { signal: AbortSignal }) => {
                    checking = abort;
                    return new Promise(() => {});
                }
            });
            await waitFor(() => checking, 'the check');
            const { dom } = view(component);
            fixture.destroy();
            expect(checking!.aborted).toBe(true);
            expect(dom.isConnected).toBe(false);
        });
    });

    describe('Contrast', () => {
        const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;

        /** Value of a token of a preset, with its references replaced. */
        const resolve = (preset: any, scheme: 'light' | 'dark', path: string): string => {
            const find = (root: any, keys: string[]) => keys.reduce((node, name) => node?.[name], root);
            const keys = path.split('.').flatMap((name) => [name]);
            const { codeeditor } = preset.components;
            const roots =
                keys[0] === 'codeeditor'
                    ? [
                          [codeeditor.colorScheme[scheme], keys.slice(1)],
                          [codeeditor.colorScheme[scheme].root, keys.slice(1)],
                          [codeeditor, keys.slice(1)],
                          [codeeditor.root, keys.slice(1)]
                      ]
                    : [
                          [preset.semantic.colorScheme[scheme], keys],
                          [preset.semantic, keys],
                          [preset.primitive, keys]
                      ];
            // form.field.background is written formField.background
            const value = roots.map(([root, names]) => find(root, names) ?? find(root, joinNames(root, names))).find((candidate) => candidate !== undefined);
            if (value === undefined) {
                throw new Error(`Unknown token ${path}`);
            }
            return String(value).replace(/\{([^}]+)\}/g, (_match, reference) => resolve(preset, scheme, reference));
        };

        const joinNames = (root: any, names: string[]): string[] => {
            const result: string[] = [];
            for (let node = root, index = 0; index < names.length;) {
                let end = names.length;
                const joined = () => names.slice(index, end).reduce((name, part) => (name ? name + part[0].toUpperCase() + part.slice(1) : part), '');
                while (end > index + 1 && node?.[joined()] === undefined) {
                    end--;
                }
                result.push(joined());
                node = node?.[joined()];
                index = end;
            }
            return result;
        };

        const paint = (...colors: string[]) => {
            canvas.clearRect(0, 0, 1, 1);
            for (const color of colors) {
                canvas.fillStyle = '#010203';
                canvas.fillStyle = color;
                if (canvas.fillStyle === '#010203') {
                    throw new Error(`Unknown color ${color}`);
                }
                canvas.fillRect(0, 0, 1, 1);
            }
            const [r, g, b] = Array.from(canvas.getImageData(0, 0, 1, 1).data).map((channel) => {
                const value = channel / 255;
                return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };

        const ratio = (text: string, ...backgrounds: string[]) => {
            const [low, high] = [paint(text), paint(...backgrounds)].sort((a, b) => a - b);
            return (high + 0.05) / (low + 0.05);
        };

        const presets: Record<string, any> = { Aura, Lara, Material, Nora };

        for (const name of Object.keys(presets)) {
            for (const scheme of ['light', 'dark'] as const) {
                it(`should reach 4.5:1 with ${name} ${scheme}`, () => {
                    const token = (path: string) => resolve(presets[name], scheme, `codeeditor.${path}`);
                    const failures: string[] = [];
                    const check = (texts: string[], backgrounds: Record<string, string[]>) => {
                        for (const textToken of texts) {
                            for (const [where, layers] of Object.entries(backgrounds)) {
                                const value = ratio(token(textToken), ...layers);
                                if (value < 4.5) {
                                    failures.push(`${textToken} on ${where}: ${value.toFixed(2)}`);
                                }
                            }
                        }
                    };
                    const code: Record<string, string[]> = {};
                    for (const base of ['background', 'filledBackground', 'disabledBackground']) {
                        const editor = token(base);
                        code[base] = [editor];
                        for (const over of ['activeLine.background', 'added.background', 'removed.background', 'selection.background', 'selection.matchBackground']) {
                            code[`${over} (${base})`] = [editor, token(over)];
                        }
                    }
                    const syntax = ['keyword', 'string', 'number', 'comment', 'property', 'function', 'type'].map((kind) => `syntax.${kind}Color`);
                    check(['color', 'gutter.color', 'gutter.activeColor', 'code.placeholderColor', ...syntax], code);
                    check(['added.color'], { added: [token('background'), token('added.background')] });
                    check(['removed.color'], { removed: [token('background'), token('removed.background')] });
                    check(['search.matchColor'], { match: [token('search.matchBackground')] });
                    check(['color', 'panel.mutedColor', 'problem.errorColor', 'problem.warningColor', 'problem.infoColor'], { panel: [token('panel.background')], hover: [token('button.hoverBackground')], editor: [token('background')] });
                    check(['statusBar.color'], { editor: [token('background')], filled: [token('filledBackground')], disabled: [token('disabledBackground')] });
                    check(['button.color'], { editor: [token('background')], hover: [token('button.hoverBackground')] });
                    check(['button.activeColor'], { active: [token('button.activeBackground')] });
                    check(['input.placeholderColor'], { input: [token('input.background')] });
                    check(['overlay.color', 'overlay.detailColor'], { overlay: [token('overlay.background')] });
                    check(['overlay.selectedColor'], { selected: [token('overlay.selectedBackground')] });
                    expect(failures).toEqual([]);
                });
            }
        }
    });
});
