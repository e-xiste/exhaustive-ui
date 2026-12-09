import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { Translation } from '@exhaustive-ui/core/api';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { FormSchema } from '@exhaustive-ui/core/types/formrenderer';
import { UIFormBuilder } from './formbuilder';
import { formBuilderCompact, formBuilderCreateField, formBuilderDuplicate, formBuilderField, formBuilderKeyError, formBuilderMove, formBuilderNormalize, formBuilderRenameReferences, formBuilderUniqueKey } from './formbuilder.utils';

@Component({
    standalone: true,
    imports: [UIFormBuilder],
    template: `<p-form-builder [(schema)]="schema" [types]="types()" [validatorNames]="['even']" [pt]="pt()" [unstyled]="unstyled()" />`
})
class TestHost {
    builder = viewChild.required(UIFormBuilder);
    schema = signal<FormSchema>({ version: 1, fields: [] });
    types = signal<string[] | undefined>(undefined);
    pt = signal<any>(undefined);
    unstyled = signal<boolean | undefined>(undefined);
}

async function settle(fixture: ComponentFixture<unknown>) {
    for (let i = 0; i < 3; i++) {
        fixture.detectChanges();
        await fixture.whenStable();
    }
}

function paletteButton(el: HTMLElement, type: string): HTMLButtonElement {
    return el.querySelector(`[data-p-palette="${type}"]`) as HTMLButtonElement;
}

function fieldButtons(el: HTMLElement): HTMLButtonElement[] {
    return Array.from(el.querySelectorAll<HTMLButtonElement>('.p-formbuilder-field-button'));
}

function keys(schema: FormSchema): string[] {
    return (schema.fields ?? []).map((field) => field.key);
}

function live(el: HTMLElement): string {
    return el.querySelector('p-form-builder > [aria-live]')?.textContent?.trim() ?? '';
}

function prop(el: HTMLElement, name: string): HTMLInputElement {
    return el.querySelector(`[data-p-prop="${name}"]`) as HTMLInputElement;
}

function type(element: HTMLInputElement | HTMLTextAreaElement, text: string) {
    element.value = text;
    element.dispatchEvent(new Event('input', { bubbles: true }));
}

function key(element: Element, key: string, options: KeyboardEventInit = {}) {
    element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options }));
}

const SAMPLE: FormSchema = {
    version: 1,
    fields: [
        { key: 'name', type: 'text', label: 'Name' },
        { key: 'email', type: 'email', label: 'Email' },
        { key: 'country', type: 'select', label: 'Country', options: ['FR', 'DE'] }
    ]
};

describe('FormBuilder utilities', () => {
    it('should normalize and compact the layouts', () => {
        const doc = formBuilderNormalize(SAMPLE);
        expect(doc.steps.length).toBe(1);
        expect(doc.steps[0].sections[0].fields.length).toBe(3);
        expect(formBuilderCompact(doc)).toEqual({ version: 1, fields: SAMPLE.fields });
        const sections = formBuilderNormalize({ version: 1, sections: [{ id: 'a', title: 'A', fields: [] }] });
        expect(Object.keys(formBuilderCompact(sections))).toContain('sections');
        const steps = formBuilderNormalize({ version: 1, steps: [{ id: 'a', title: 'A', sections: [] }] });
        expect(steps.steps[0].sections.length).toBe(1);
        expect(Object.keys(formBuilderCompact(steps))).toContain('steps');
    });

    it('should make unique keys and tell the key errors', () => {
        const doc = formBuilderNormalize(SAMPLE);
        const list = { step: 0, section: 0, path: [] };
        expect(formBuilderUniqueKey(doc, list, 'name')).toBe('name2');
        expect(formBuilderUniqueKey(doc, list, 'phone')).toBe('phone');
        expect((formBuilderCreateField(doc, list, { type: 'radio', label: 'Radio' }).options as unknown[]).length).toBe(2);
        expect(formBuilderCreateField(doc, list, { type: 'array', label: 'Items' }).fields).toEqual([]);
        const location = { step: 0, section: 0, path: [0] };
        expect(formBuilderKeyError(doc, location, 'email')).toBe('taken');
        expect(formBuilderKeyError(doc, location, 'name')).toBeNull();
        expect(formBuilderKeyError(doc, location, 'a b')).toBe('invalid');
        expect(formBuilderKeyError(doc, location, '')).toBe('required');
    });

    it('should move fields between lists and not into themselves', () => {
        const doc = formBuilderNormalize({
            version: 1,
            fields: [
                { key: 'name', type: 'text' },
                { key: 'guests', type: 'array', fields: [{ key: 'age', type: 'number' }] }
            ]
        });
        const into = formBuilderMove(doc, { step: 0, section: 0, path: [0] }, { step: 0, section: 0, path: [1] }, 0)!;
        expect(into.location).toEqual({ step: 0, section: 0, path: [0, 0] });
        expect(formBuilderField(into.schema, into.location)?.key).toBe('name');
        expect(formBuilderMove(doc, { step: 0, section: 0, path: [1] }, { step: 0, section: 0, path: [1] }, 0)).toBeNull();
        const duplicated = formBuilderDuplicate(doc, { step: 0, section: 0, path: [0] })!;
        expect(formBuilderField(duplicated.schema, duplicated.location)?.key).toBe('name2');
    });

    it('should rename the references to a key', () => {
        const doc = formBuilderNormalize({
            version: 1,
            fields: [
                { key: 'a', type: 'text' },
                { key: 'b', type: 'text', equals: 'a', visibleWhen: { logic: 'and', filters: [{ field: 'a', operator: 'isNotEmpty' }] } }
            ]
        });
        const renamed = formBuilderRenameReferences(doc, 'a', 'z');
        const field = formBuilderField(renamed, { step: 0, section: 0, path: [1] })!;
        expect(field.equals).toBe('z');
        expect((field.visibleWhen!.filters[0] as any).field).toBe('z');
    });
});

describe('FormBuilder', () => {
    let fixture: ComponentFixture<TestHost>;
    let host: TestHost;
    let el: HTMLElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [TestHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(TestHost);
        host = fixture.componentInstance;
        el = fixture.nativeElement;
        await settle(fixture);
    });

    it('should render a named region with a palette of every type, a canvas and the form settings', () => {
        const root = el.querySelector('p-form-builder')!;
        expect(root.getAttribute('role')).toBe('region');
        expect(root.getAttribute('aria-label')).toBe('Form builder');
        expect(el.querySelectorAll('[data-p-palette]').length).toBe(21);
        expect(paletteButton(el, 'text').textContent?.replace(/\s+/g, ' ').trim()).toBe('Add Text');
        expect(el.querySelector('.p-formbuilder-empty-message')?.textContent).toContain('No field yet');
        expect(prop(el, 'title')).toBeTruthy();
    });

    it('should filter the palette with types', async () => {
        host.types.set(['text', 'number']);
        await settle(fixture);
        expect(Array.from(el.querySelectorAll('[data-p-palette]')).map((item) => item.getAttribute('data-p-palette'))).toEqual(['text', 'number']);
    });

    it('should add a field by click, select it, focus it and announce it', async () => {
        paletteButton(el, 'text').click();
        await settle(fixture);
        expect(host.schema().fields).toEqual([{ key: 'text', type: 'text', label: 'Text' }]);
        expect(fieldButtons(el)[0].getAttribute('aria-pressed')).toBe('true');
        expect(document.activeElement).toBe(fieldButtons(el)[0]);
        expect(live(el)).toBe('Text, Text added');
        expect(el.querySelector('.p-formbuilder-field-preview')?.hasAttribute('inert')).toBe(true);
        expect(el.querySelector('.p-formbuilder-field-preview p-form-renderer input')).toBeTruthy();
        paletteButton(el, 'text').click();
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['text', 'text2']);
        paletteButton(el, 'email').click();
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['text', 'text2', 'email']);
        // a field is added after the selection
        fieldButtons(el)[0].click();
        paletteButton(el, 'number').click();
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['text', 'number', 'text2', 'email']);
    });

    it('should add sub-fields into a selected container', async () => {
        paletteButton(el, 'array').click();
        await settle(fixture);
        paletteButton(el, 'text').click();
        await settle(fixture);
        expect(host.schema().fields).toEqual([{ key: 'array', type: 'array', label: 'Repeatable group', fields: [{ key: 'text', type: 'text', label: 'Text' }] }]);
        expect(el.querySelector('.p-formbuilder-field-list-nested .p-formbuilder-field-item')).toBeTruthy();
    });

    it('should move, duplicate and delete fields with the buttons and the keyboard', async () => {
        host.schema.set(SAMPLE);
        await settle(fixture);
        (el.querySelector('[aria-label="Move Name, Text down"]') as HTMLButtonElement).click();
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['email', 'name', 'country']);
        expect(live(el)).toBe('Name, Text moved to position 2');
        expect(document.activeElement).toBe(fieldButtons(el)[1]);

        key(fieldButtons(el)[1], 'ArrowDown', { altKey: true });
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['email', 'country', 'name']);
        expect(document.activeElement).toBe(fieldButtons(el)[2]);
        key(fieldButtons(el)[2], 'ArrowUp', { altKey: true });
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['email', 'name', 'country']);
        key(fieldButtons(el)[1], 'ArrowDown', { altKey: true });
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['email', 'country', 'name']);

        (el.querySelector('[aria-label="Duplicate Email, Email"]') as HTMLButtonElement).click();
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['email', 'email2', 'country', 'name']);

        key(fieldButtons(el)[1], 'Delete');
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['email', 'country', 'name']);
        expect(live(el)).toBe('Email, Email removed');
        expect(document.activeElement).toBe(fieldButtons(el)[1]);
        expect(fieldButtons(el)[1].getAttribute('aria-describedby')).toBeTruthy();
    });

    it('should edit the properties of the selected field', async () => {
        host.schema.set(SAMPLE);
        await settle(fixture);
        fieldButtons(el)[0].click();
        await settle(fixture);
        expect(el.querySelector('.p-formbuilder-properties [role="heading"]')?.textContent).toContain('Name, Text');
        type(prop(el, 'label'), 'Full name');
        await settle(fixture);
        expect(host.schema().fields![0].label).toBe('Full name');
        type(prop(el, 'hint'), 'As on your passport');
        await settle(fixture);
        expect(host.schema().fields![0].hint).toBe('As on your passport');

        type(prop(el, 'key'), 'email');
        await settle(fixture);
        expect(host.schema().fields![0].key).toBe('name');
        expect(el.querySelector('.p-formbuilder-properties .p-formfield-error-message')?.textContent).toContain('Another field uses this key.');
        type(prop(el, 'key'), 'fullName');
        await settle(fixture);
        expect(host.schema().fields![0].key).toBe('fullName');

        const required = el.querySelector(`#${host.builder().baseId}_required`) as HTMLInputElement;
        required.click();
        await settle(fixture);
        expect(host.schema().fields![0].required).toBe(true);
    });

    it('should edit the options and the conditions', async () => {
        host.schema.set(SAMPLE);
        await settle(fixture);
        fieldButtons(el)[2].click();
        await settle(fixture);
        expect(el.querySelectorAll('.p-formbuilder-option-row').length).toBe(2);
        (el.querySelector('[data-p-add-option] button') as HTMLButtonElement).click();
        await settle(fixture);
        expect(host.schema().fields![2].options).toEqual([
            { label: 'FR', value: 'FR' },
            { label: 'DE', value: 'DE' },
            { label: 'Option 3', value: 'option3' }
        ]);
        expect(document.activeElement?.getAttribute('data-p-option-label')).toBe('2');
        type(el.querySelector('[data-p-option-label="2"]') as HTMLInputElement, 'Italy');
        await settle(fixture);
        expect((host.schema().fields![2].options as any[])[2].label).toBe('Italy');
        (el.querySelector('[aria-label="Remove option 1"]') as HTMLButtonElement).click();
        await settle(fixture);
        expect((host.schema().fields![2].options as any[]).map((option) => option.value)).toEqual(['DE', 'option3']);

        const builder = host.builder();
        expect(builder.conditionFields().map((field) => field.name)).toEqual(['name', 'email']);
        builder.setCondition('visibleWhen', { logic: 'and', filters: [{ field: 'name', operator: 'isNotEmpty' }] });
        await settle(fixture);
        expect(host.schema().fields![2].visibleWhen).toEqual({ logic: 'and', filters: [{ field: 'name', operator: 'isNotEmpty' }] });
        expect(el.querySelector('.p-formbuilder-properties p-filter-builder')).toBeTruthy();
        builder.setCondition('visibleWhen', { logic: 'and', filters: [] });
        await settle(fixture);
        expect(host.schema().fields![2].visibleWhen).toBeUndefined();
    });

    it('should change the type of a field', async () => {
        host.schema.set(SAMPLE);
        await settle(fixture);
        fieldButtons(el)[2].click();
        host.builder().changeType('text');
        await settle(fixture);
        expect(host.schema().fields![2]).toEqual({ key: 'country', type: 'text', label: 'Country' });
    });

    it('should undo and redo, coalescing typing', async () => {
        paletteButton(el, 'text').click();
        await settle(fixture);
        type(prop(el, 'label'), 'F');
        type(prop(el, 'label'), 'First');
        await settle(fixture);
        expect(host.schema().fields![0].label).toBe('First');
        const undo = el.querySelector('[data-p-undo] button') as HTMLButtonElement;
        undo.click();
        await settle(fixture);
        expect(host.schema().fields![0].label).toBe('Text');
        expect(live(el)).toBe('Undone');
        key(el.querySelector('p-form-builder')!, 'z', { ctrlKey: true });
        await settle(fixture);
        expect(host.schema().fields).toEqual([]);
        expect(undo.disabled).toBe(true);
        key(el.querySelector('p-form-builder')!, 'z', { ctrlKey: true, shiftKey: true });
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['text']);
        (el.querySelector('[data-p-redo] button') as HTMLButtonElement).click();
        await settle(fixture);
        expect(host.schema().fields![0].label).toBe('First');
        expect((el.querySelector('[data-p-redo] button') as HTMLButtonElement).disabled).toBe(true);
    });

    it('should add, move and remove sections and steps', async () => {
        host.schema.set(SAMPLE);
        await settle(fixture);
        (Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Add section') as HTMLButtonElement).click();
        await settle(fixture);
        expect(host.schema().sections?.map((section) => section.title)).toEqual(['Section 1', 'Section 2']);
        expect(document.activeElement?.getAttribute('data-p-select')).toBe('section:0.1');
        type(prop(el, 'title'), 'Contact');
        await settle(fixture);
        expect(host.schema().sections![1].title).toBe('Contact');
        (el.querySelector('[aria-label="Move Section 2: Contact up"]') as HTMLButtonElement).click();
        await settle(fixture);
        expect(host.schema().sections?.map((section) => section.title)).toEqual(['Contact', 'Section 1']);
        (Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Add step') as HTMLButtonElement).click();
        await settle(fixture);
        expect(host.schema().steps?.map((step) => step.title)).toEqual(['Step 1', 'Step 2']);
        (el.querySelector('[aria-label="Remove Step 2: Step 2"]') as HTMLButtonElement).click();
        await settle(fixture);
        expect(host.schema().steps?.length).toBe(1);
        expect(host.schema().steps![0].sections[1].fields.length).toBe(3);
    });

    it('should add and move fields by drag and drop', async () => {
        host.schema.set(SAMPLE);
        await settle(fixture);
        const builder = host.builder();
        const list = { step: 0, section: 0, path: [] };
        builder.onDrop({ container: { data: list }, previousContainer: { id: builder.paletteListId }, item: { data: { type: 'toggle', label: 'Toggle' } }, currentIndex: 1, previousIndex: 0 } as any);
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['name', 'toggle', 'email', 'country']);
        const container = { data: list, id: 'x' };
        builder.onDrop({ container, previousContainer: container, item: { data: { step: 0, section: 0, path: [0] } }, currentIndex: 3, previousIndex: 0 } as any);
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['toggle', 'email', 'country', 'name']);
    });

    it('should preview the form and show and import the JSON', async () => {
        host.schema.set(SAMPLE);
        await settle(fixture);
        (el.querySelector('[data-p-view="preview"] button') as HTMLButtonElement).click();
        await settle(fixture);
        expect(el.querySelector('.p-formbuilder-preview-view p-form-renderer form')).toBeTruthy();
        (el.querySelector('[data-p-view="json"] button') as HTMLButtonElement).click();
        await settle(fixture);
        expect(el.querySelector('p-json-viewer')).toBeTruthy();
        const builder = host.builder();
        expect(JSON.parse(builder.exportSchema())).toEqual(SAMPLE);
        const textarea = el.querySelector('.p-formbuilder-import-text') as HTMLTextAreaElement;
        type(textarea, '{ nope');
        await settle(fixture);
        (Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Apply') as HTMLButtonElement).click();
        await settle(fixture);
        expect(el.querySelector('.p-formbuilder-json-view .p-formfield-error-message')?.textContent).toContain('not valid JSON');
        expect(
            builder.importSchema({
                version: 1,
                fields: [
                    { key: 'a', type: 'text' },
                    { key: 'a', type: 'text' }
                ]
            } as FormSchema)
        ).not.toBe(true);
        expect(builder.importSchema(JSON.stringify({ version: 1, fields: [{ key: 'only', type: 'text' }] }))).toBe(true);
        await settle(fixture);
        expect(keys(host.schema())).toEqual(['only']);
        builder.undo();
        expect(keys(host.schema())).toEqual(['name', 'email', 'country']);
    });

    it('should switch the panels on narrow screens', async () => {
        host.builder().narrow.set(true);
        await settle(fixture);
        expect(el.querySelector('.p-formbuilder-pane-switch')).toBeTruthy();
        expect((el.querySelector('.p-formbuilder-palette') as HTMLElement).hidden).toBe(true);
        (el.querySelector('[data-p-pane="palette"] button') as HTMLButtonElement).click();
        await settle(fixture);
        expect((el.querySelector('.p-formbuilder-palette') as HTMLElement).hidden).toBe(false);
        paletteButton(el, 'text').click();
        await settle(fixture);
        expect((el.querySelector('.p-formbuilder-canvas') as HTMLElement).hidden).toBe(false);
    });

    it('should apply pass-through options and unstyled mode', async () => {
        host.pt.set({ root: { 'data-test': 'root' }, palette: { 'data-test': 'palette' } });
        await settle(fixture);
        expect(el.querySelector('p-form-builder')?.getAttribute('data-test')).toBe('root');
        expect(el.querySelector('section[data-test="palette"]')).toBeTruthy();
        host.unstyled.set(true);
        await settle(fixture);
        expect(el.querySelector('p-form-builder')?.classList.contains('p-formbuilder')).toBe(false);
    });
});

@Component({
    standalone: true,
    imports: [UIFormBuilder],
    template: `<p-form-builder [(schema)]="schema" [labels]="labels()" />`
})
class LabelsHost {
    schema = signal<FormSchema>({ version: 1, fields: [{ key: 'when', type: 'date', label: 'When' }] });
    labels = signal<any>(undefined);
}

describe('FormBuilder texts', () => {
    let fixture: ComponentFixture<LabelsHost>;
    let el: HTMLElement;
    let config: Exhaustive;
    let previous: Translation;

    const paletteText = (type: string) => paletteButton(el, type).querySelector('span:last-child')!.textContent!.trim();
    const panelTitle = () => el.querySelector('.p-formbuilder-palette .p-formbuilder-panel-title')!.textContent!.trim();

    beforeEach(async () => {
        TestBed.configureTestingModule({ imports: [LabelsHost], providers: [provideZonelessChangeDetection()] });
        config = TestBed.inject(Exhaustive);
        previous = config.translation;
        fixture = TestBed.createComponent(LabelsHost);
        el = fixture.nativeElement;
        await settle(fixture);
    });

    afterEach(() => config.setTranslation(previous));

    it('should keep the English names of the field types by default', () => {
        expect(panelTitle()).toBe('Fields');
        expect(paletteText('text')).toBe('Text');
        expect(paletteText('array')).toBe('Repeatable group');
    });

    it('should take the formBuilder section of the translation and update it live', async () => {
        config.setTranslation({ formBuilder: { palette: 'Champs', types: { text: 'Texte' } } } as any);
        await settle(fixture);
        expect(panelTitle()).toBe('Champs');
        expect(paletteText('text')).toBe('Texte');
        expect(paletteText('email')).toBe('Email');

        config.setTranslation({ formBuilder: { palette: 'Felder' } } as any);
        await settle(fixture);
        expect(panelTitle()).toBe('Felder');
    });

    it('should let the labels input win over the translation, field types included', async () => {
        config.setTranslation({ formBuilder: { palette: 'Champs', types: { text: 'Texte', email: 'E-mail' } } } as any);
        fixture.componentInstance.labels.set({ palette: 'Palette', types: { text: 'Texte court' } });
        await settle(fixture);
        expect(panelTitle()).toBe('Palette');
        expect(paletteText('text')).toBe('Texte court');
        expect(paletteText('email')).toBe('E-mail');
    });

    it('should let the date format hint be translated', async () => {
        fieldButtons(el)[0].click();
        await settle(fixture);
        const hints = () => Array.from(el.querySelectorAll('.p-formbuilder-properties .p-formfield-hint')).map((hint) => hint.textContent!.trim());
        expect(hints()).toContain('YYYY-MM-DD');
        fixture.componentInstance.labels.set({ dateFormatHint: 'AAAA-MM-JJ' });
        await settle(fixture);
        expect(hints()).toContain('AAAA-MM-JJ');
        expect(hints()).not.toContain('YYYY-MM-DD');
    });
});
