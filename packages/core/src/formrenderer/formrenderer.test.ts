import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { DatePicker } from '@exhaustive-ui/core/datepicker';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import { provideNativeDateAdapter } from '@exhaustive-ui/core/date';
import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import type { FormRendererInvalidSubmitEvent, FormRendererLoaderFn, FormRendererSubmitEvent, FormRendererValue, FormSchema } from '@exhaustive-ui/core/types/formrenderer';
import { FormRenderer, FormRendererField } from './formrenderer';
import { formSchemaConditionFields, formSchemaDefaultValue, formSchemaEvaluate, formSchemaFields, formSchemaSteps, formSchemaValidate, provideFormRendererLoaders, provideFormRendererValidators } from './formrenderer.utils';

const SCHEMA: FormSchema = {
    version: 1,
    title: 'Sign up',
    fields: [
        { key: 'name', type: 'text', label: 'Name', required: true, minLength: 2, hint: 'Your full name' },
        { key: 'email', type: 'email', label: 'Email', required: true },
        { key: 'age', type: 'number', label: 'Age', minimum: 18 }
    ]
};

@Component({
    standalone: true,
    imports: [FormRenderer],
    template: `<p-form-renderer
        [schema]="schema()"
        [(value)]="value"
        [disabled]="disabled()"
        [readonly]="readonly()"
        [labelVariant]="variant()"
        [showReset]="true"
        [pt]="pt()"
        [unstyled]="unstyled()"
        [labels]="labels()"
        (onSubmit)="submitted = $event"
        (onInvalidSubmit)="invalid = $event"
        (onReset)="resets = resets + 1"
    />`
})
class BasicHost {
    renderer = viewChild.required(FormRenderer);
    schema = signal<FormSchema>(SCHEMA);
    value = signal<FormRendererValue | null | undefined>(undefined);
    disabled = signal(false);
    readonly = signal(false);
    variant = signal<any>(undefined);
    pt = signal<any>(undefined);
    unstyled = signal<boolean | undefined>(undefined);
    labels = signal<any>(undefined);
    submitted: FormRendererSubmitEvent | null = null;
    invalid: FormRendererInvalidSubmitEvent | null = null;
    resets = 0;
}

async function settle(fixture: ComponentFixture<unknown>) {
    for (let i = 0; i < 3; i++) {
        fixture.detectChanges();
        await fixture.whenStable();
    }
}

function input(el: HTMLElement, path: string): HTMLInputElement {
    return el.querySelector(`[data-p-field="${path}"] input`) as HTMLInputElement;
}

function type(element: HTMLInputElement | HTMLTextAreaElement, text: string) {
    element.value = text;
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('blur'));
}

function click(element: Element | null | undefined) {
    (element as HTMLElement).click();
}

function button(el: HTMLElement, text: string): HTMLButtonElement {
    return Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === text) as HTMLButtonElement;
}

describe('FormRenderer utilities', () => {
    it('should normalize the layouts into steps', () => {
        expect(formSchemaSteps({ version: 1, fields: [{ key: 'a', type: 'text' }] })[0].sections[0].fields.map((f) => f.key)).toEqual(['a']);
        expect(
            formSchemaSteps({
                version: 1,
                sections: [
                    { id: 's', fields: [] },
                    { id: 't', fields: [] }
                ]
            })[0].sections.length
        ).toBe(2);
        expect(
            formSchemaSteps({
                version: 1,
                steps: [
                    { id: 'a', title: 'A', sections: [] },
                    { id: 'b', title: 'B', sections: [] }
                ]
            }).length
        ).toBe(2);
        expect(formSchemaSteps(null)).toEqual([]);
    });

    it('should list the root fields and the defaults', () => {
        const schema: FormSchema = {
            version: 1,
            sections: [
                {
                    id: 'a',
                    fields: [
                        { key: 'name', type: 'text', default: 'Ada' },
                        { key: 'news', type: 'checkbox' }
                    ]
                },
                {
                    id: 'b',
                    fields: [
                        { key: 'address', type: 'group', fields: [{ key: 'city', type: 'text' }] },
                        { key: 'guests', type: 'array', minItems: 1, fields: [{ key: 'name', type: 'text' }] },
                        { key: 'when', type: 'date', default: '2026-12-24' },
                        { key: 'tags', type: 'multiselect' }
                    ]
                }
            ]
        };
        expect(formSchemaFields(schema).map((field) => field.key)).toEqual(['name', 'news', 'address', 'guests', 'when', 'tags']);
        const value = formSchemaDefaultValue(schema);
        expect(value['name']).toBe('Ada');
        expect(value['news']).toBe(false);
        expect(value['address']).toEqual({ city: null });
        expect(value['guests']).toEqual([{ name: null }]);
        expect(value['when']).toEqual(new Date(2026, 11, 24));
        expect(value['tags']).toEqual([]);
    });

    it('should give typed fields to the conditions and evaluate them', () => {
        const schema: FormSchema = {
            version: 1,
            fields: [
                { key: 'age', type: 'number' },
                { key: 'country', type: 'select', options: ['FR', 'DE'] },
                { key: 'guests', type: 'array', fields: [{ key: 'vegan', type: 'toggle' }] }
            ]
        };
        const fields = formSchemaConditionFields(schema);
        expect(fields.map((field) => [field.name, field.type])).toEqual([
            ['age', 'number'],
            ['country', 'select'],
            ['vegan', 'boolean']
        ]);
        const adult = { logic: 'and' as const, filters: [{ field: 'age', operator: 'gte' as const, value: 18 }] };
        expect(formSchemaEvaluate(adult, { age: 20 }, fields)).toBe(true);
        expect(formSchemaEvaluate(adult, { age: 12 }, fields)).toBe(false);
        expect(formSchemaEvaluate({ logic: 'and', filters: [] }, {}, fields, false)).toBe(false);
        expect(formSchemaEvaluate(undefined, {}, fields, true)).toBe(true);
    });

    it('should report the problems of a schema', () => {
        expect(formSchemaValidate(null)[0].message).toContain('object');
        expect(formSchemaValidate({ version: 2, fields: [] }).map((problem) => problem.path)).toEqual(['version']);
        const problems = formSchemaValidate({
            version: 1,
            fields: [
                { key: 'a', type: 'text' },
                { key: 'a', type: 'text' },
                { key: 'b c', type: 'text' },
                { key: '', type: 'text' }
            ]
        });
        expect(problems.length).toBe(3);
        const references = formSchemaValidate({
            version: 1,
            fields: [
                { key: 'a', type: 'text', equals: 'zz', visibleWhen: { logic: 'and', filters: [{ field: 'nope', operator: 'isEmpty' }] } },
                { key: 'b', type: 'text' }
            ]
        });
        expect(references.map((problem) => problem.message).join(' ')).toContain('nope');
        expect(references.map((problem) => problem.message).join(' ')).toContain('zz');
        expect(formSchemaValidate(SCHEMA)).toEqual([]);
    });
});

describe('FormRenderer', () => {
    let fixture: ComponentFixture<BasicHost>;
    let host: BasicHost;
    let el: HTMLElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [BasicHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(BasicHost);
        host = fixture.componentInstance;
        el = fixture.nativeElement;
        await settle(fixture);
    });

    it('should render the fields inside FormFields with their labels, hints and required state', () => {
        const labels = Array.from(el.querySelectorAll('.p-formfield-label')).map((label) => label.textContent?.replaceAll('*', '').trim());
        expect(labels).toEqual(['Name', 'Email', 'Age']);
        const name = input(el, 'name');
        expect(name.getAttribute('aria-required')).toBe('true');
        expect(el.querySelector(`label[for="${name.id}"]`)?.textContent).toContain('Name');
        expect(document.getElementById(name.getAttribute('aria-describedby')!.split(' ')[0])?.textContent).toContain('Your full name');
        expect(input(el, 'email').type).toBe('email');
        expect(el.querySelector('[data-p-field="age"] p-input-number')).toBeTruthy();
    });

    it('should name the form with its title', () => {
        const form = el.querySelector('form')!;
        const title = el.querySelector('.p-formrenderer-title')!;
        expect(form.getAttribute('aria-labelledby')).toBe(title.id);
        expect(title.getAttribute('role')).toBe('heading');
        expect(title.getAttribute('aria-level')).toBe('2');
    });

    it('should emit the value two-way', async () => {
        expect(host.value()).toEqual({ name: null, email: null, age: null });
        type(input(el, 'name'), 'Ada');
        await settle(fixture);
        expect(host.value()!['name']).toBe('Ada');
        host.value.set({ name: 'Grace', email: 'grace@navy.mil', age: 40 });
        await settle(fixture);
        expect(input(el, 'name').value).toBe('Grace');
        expect(host.renderer().formGroup().value.email).toBe('grace@navy.mil');
    });

    it('should not submit an invalid form and should list its errors linked to the fields', async () => {
        click(button(el, 'Submit'));
        await settle(fixture);
        expect(host.submitted).toBeNull();
        expect(host.invalid?.errors.map((error) => [error.path, error.key])).toEqual([
            ['name', 'required'],
            ['email', 'required']
        ]);
        const summary = el.querySelector('.p-formrenderer-error-summary')!;
        expect(summary).toBeTruthy();
        const links = Array.from(summary.querySelectorAll('a'));
        expect(links.map((link) => link.textContent?.trim())).toEqual(['Name: This field is required.', 'Email: This field is required.']);
        expect(links[1].getAttribute('href')).toBe('#' + input(el, 'email').id);
        expect(document.activeElement).toBe(input(el, 'name'));
        expect(input(el, 'name').getAttribute('aria-invalid')).toBe('true');
        expect(el.querySelector('[data-p-field="name"] .p-formfield-error')?.textContent).toContain('This field is required.');
        click(links[1]);
        await settle(fixture);
        expect(document.activeElement).toBe(input(el, 'email'));
        expect(el.querySelector('[aria-live="polite"].p-hidden-accessible')?.textContent).toContain('2 fields need your attention.');
    });

    it('should validate lengths, emails and numbers and submit a valid form', async () => {
        type(input(el, 'name'), 'A');
        type(input(el, 'email'), 'nope');
        await settle(fixture);
        host.renderer().submit();
        await settle(fixture);
        expect(host.invalid?.errors.map((error) => error.key)).toEqual(['minlength', 'email']);
        expect(host.invalid?.errors[0].message).toBe('Enter at least 2 characters.');
        type(input(el, 'name'), 'Ada');
        type(input(el, 'email'), 'ada@example.com');
        host.renderer().formGroup().get('age')!.setValue(12);
        await settle(fixture);
        expect(host.renderer().submit()).toBe(false);
        expect(host.invalid?.errors.map((error) => error.key)).toEqual(['min']);
        host.renderer().formGroup().get('age')!.setValue(30);
        await settle(fixture);
        expect(el.querySelector('.p-formrenderer-error-summary')).toBeNull();
        click(button(el, 'Submit'));
        await settle(fixture);
        expect(host.submitted?.value).toEqual({ name: 'Ada', email: 'ada@example.com', age: 30 });
    });

    it('should reset to the defaults', async () => {
        host.schema.set({ version: 1, fields: [{ key: 'name', type: 'text', label: 'Name', default: 'Ada', required: true }] });
        await settle(fixture);
        type(input(el, 'name'), '');
        host.renderer().submit();
        await settle(fixture);
        expect(el.querySelector('.p-formrenderer-error-summary')).toBeTruthy();
        click(button(el, 'Reset'));
        await settle(fixture);
        expect(input(el, 'name').value).toBe('Ada');
        expect(host.resets).toBe(1);
        expect(el.querySelector('.p-formrenderer-error-summary')).toBeNull();
        expect(el.querySelector('.p-formfield-error')?.textContent?.trim()).toBe('');
    });

    it('should disable and make read-only every field', async () => {
        host.disabled.set(true);
        await settle(fixture);
        expect(input(el, 'name').disabled).toBe(true);
        expect(host.renderer().submit()).toBe(false);
        host.disabled.set(false);
        host.readonly.set(true);
        await settle(fixture);
        expect(input(el, 'name').disabled).toBe(false);
        expect(input(el, 'name').readOnly).toBe(true);
    });

    it('should pass the label variant to FormField', async () => {
        host.variant.set('over');
        await settle(fixture);
        expect(el.querySelector('p-form-field')?.getAttribute('data-p')).toContain('over');
    });

    it('should hide, disable and require fields with conditions, and leave hidden values out', async () => {
        host.schema.set({
            version: 1,
            fields: [
                { key: 'contact', type: 'radio', label: 'Contact me by', options: ['email', 'phone'], default: 'email' },
                { key: 'email', type: 'email', label: 'Email', visibleWhen: { logic: 'and', filters: [{ field: 'contact', operator: 'equals', value: 'email' }] } },
                {
                    key: 'phone',
                    type: 'text',
                    label: 'Phone',
                    visibleWhen: { logic: 'and', filters: [{ field: 'contact', operator: 'equals', value: 'phone' }] },
                    requiredWhen: { logic: 'and', filters: [{ field: 'contact', operator: 'equals', value: 'phone' }] }
                },
                { key: 'locked', type: 'toggle', label: 'Locked' },
                { key: 'notes', type: 'textarea', label: 'Notes', disabledWhen: { logic: 'and', filters: [{ field: 'locked', operator: 'equals', value: true }] } }
            ]
        });
        await settle(fixture);
        expect(el.querySelector('[data-p-field="email"]')).toBeTruthy();
        expect(el.querySelector('[data-p-field="phone"]')).toBeNull();
        expect(host.value()).toEqual({ contact: 'email', email: null, locked: false, notes: null });
        expect(el.querySelector('[data-p-field="contact"] .p-formfield-control')?.getAttribute('role')).toBe('radiogroup');

        host.renderer().formGroup().get('contact')!.setValue('phone');
        await settle(fixture);
        expect(el.querySelector('[data-p-field="email"]')).toBeNull();
        expect(input(el, 'phone').getAttribute('aria-required')).toBe('true');
        expect(host.value()).toEqual({ contact: 'phone', phone: null, locked: false, notes: null });
        expect(host.renderer().submit()).toBe(false);
        expect(host.invalid?.errors.map((error) => error.path)).toEqual(['phone']);

        host.renderer().formGroup().get('locked')!.setValue(true);
        await settle(fixture);
        expect((el.querySelector('[data-p-field="notes"] textarea') as HTMLTextAreaElement).disabled).toBe(true);
        expect(host.value()!['notes']).toBeNull();
    });

    it('should render sections, columns, groups and every built-in type', async () => {
        host.schema.set({
            version: 1,
            columns: 2,
            sections: [
                {
                    id: 'who',
                    title: 'Who',
                    description: 'About you',
                    fields: [
                        { key: 'first', type: 'text', label: 'First name' },
                        { key: 'bio', type: 'textarea', label: 'Bio', colSpan: 2 },
                        { key: 'address', type: 'group', label: 'Address', fields: [{ key: 'city', type: 'text', label: 'City' }] }
                    ]
                },
                {
                    id: 'all',
                    fields: [
                        { key: 'password', type: 'password', label: 'Password' },
                        { key: 'country', type: 'select', label: 'Country', options: [{ label: 'France', value: 'FR' }] },
                        { key: 'tags', type: 'multiselect', label: 'Tags', options: ['a', 'b'] },
                        { key: 'terms', type: 'checkbox', label: 'I accept', required: true },
                        { key: 'when', type: 'date', label: 'When' },
                        { key: 'stay', type: 'daterange', label: 'Stay' },
                        { key: 'at', type: 'time', label: 'At' },
                        { key: 'color', type: 'color', label: 'Color' },
                        { key: 'stars', type: 'rating', label: 'Stars' },
                        { key: 'level', type: 'slider', label: 'Level', minimum: 0, maximum: 10 },
                        { key: 'code', type: 'otp', label: 'Code', props: { length: 4 } },
                        { key: 'phone', type: 'phone', label: 'Phone' },
                        { key: 'files', type: 'file', label: 'Files' }
                    ]
                }
            ]
        });
        await settle(fixture);
        const section = el.querySelector('fieldset.p-formrenderer-section')!;
        expect(section.querySelector('legend')?.textContent).toContain('Who');
        expect(section.querySelector('.p-formrenderer-grid')?.getAttribute('style')).toContain('--p-formrenderer-columns: 2');
        expect(el.querySelector('[data-p-field="bio"]')?.getAttribute('style')).toContain('--p-formrenderer-span: 2');
        expect(el.querySelector('[data-p-field="address"] fieldset legend')?.textContent).toContain('Address');
        expect(input(el, 'address.city')).toBeTruthy();
        for (const [path, selector] of [
            ['password', 'p-password'],
            ['country', 'p-select'],
            ['tags', 'p-multi-select'],
            ['terms', 'p-checkbox'],
            ['when', 'p-date-picker'],
            ['stay', 'p-date-picker'],
            ['at', 'p-date-picker'],
            ['color', 'p-color-picker'],
            ['stars', 'p-rating'],
            ['level', 'p-slider'],
            ['code', 'p-input-otp'],
            ['phone', 'p-phone-input'],
            ['files', 'p-file-input']
        ]) {
            expect(el.querySelector(`[data-p-field="${path}"] ${selector}`), path).toBeTruthy();
        }
        const terms = el.querySelector('[data-p-field="terms"]')!;
        expect(terms.querySelector('label.p-formrenderer-inline-label')?.textContent).toContain('I accept');
        expect(el.querySelectorAll('[data-p-field="code"] input').length).toBe(4);
        expect(host.value()!['address']).toEqual({ city: null });
        host.renderer().submit();
        await settle(fixture);
        expect(host.invalid?.errors.map((error) => error.path)).toEqual(['terms']);
    });

    it('should add and remove the items of a repeatable group within its limits', async () => {
        host.schema.set({
            version: 1,
            fields: [{ key: 'guests', type: 'array', label: 'Guests', minItems: 1, maxItems: 2, props: { itemLabel: 'Guest {0}' }, fields: [{ key: 'name', type: 'text', label: 'Name', required: true }] }]
        });
        await settle(fixture);
        expect(el.querySelectorAll('.p-formrenderer-array-item').length).toBe(1);
        expect(el.querySelector('.p-formrenderer-array-item legend')?.textContent).toContain('Guest 1');
        const add = el.querySelector('[data-p-add="guests"] button') as HTMLButtonElement;
        expect(add.textContent).toContain('Add guest');
        click(add);
        await settle(fixture);
        expect(el.querySelectorAll('.p-formrenderer-array-item').length).toBe(2);
        expect(host.value()).toEqual({ guests: [{ name: null }, { name: null }] });
        expect((el.querySelector('[data-p-add="guests"] button') as HTMLButtonElement).disabled).toBe(true);
        expect(el.querySelector('[aria-live="polite"].p-hidden-accessible')?.textContent).toContain('Guest 2 added');
        type(input(el, 'guests.1.name'), 'Bob');
        await settle(fixture);
        expect(host.value()).toEqual({ guests: [{ name: null }, { name: 'Bob' }] });
        const remove = el.querySelector('[data-p-remove="guests.0"] button') as HTMLButtonElement;
        expect(remove.getAttribute('aria-label')).toBe('Remove Guest 1');
        click(remove);
        await settle(fixture);
        expect(host.value()).toEqual({ guests: [{ name: 'Bob' }] });
        expect((el.querySelector('[data-p-remove="guests.0"] button') as HTMLButtonElement).disabled).toBe(true);
        host.value.set({ guests: [{ name: 'A' }, { name: 'B' }] });
        await settle(fixture);
        expect(el.querySelectorAll('.p-formrenderer-array-item').length).toBe(2);
        expect(input(el, 'guests.1.name').value).toBe('B');
    });

    it('should show steps, block next on an invalid step and announce the step', async () => {
        host.schema.set({
            version: 1,
            steps: [
                { id: 'one', title: 'Account', sections: [{ id: 'a', fields: [{ key: 'email', type: 'email', label: 'Email', required: true }] }] },
                { id: 'two', title: 'Profile', sections: [{ id: 'b', fields: [{ key: 'name', type: 'text', label: 'Name', required: true }] }] }
            ]
        });
        await settle(fixture);
        expect(el.querySelectorAll('p-step').length).toBe(2);
        expect(button(el, 'Submit')).toBeUndefined();
        click(button(el, 'Next'));
        await settle(fixture);
        expect(host.renderer().activeStep()).toBe(0);
        expect(el.querySelector('.p-formrenderer-error-summary a')?.textContent).toContain('Email');
        // the fields of the next step do not show errors
        expect(el.querySelector('[data-p-field="name"] .p-formfield-error')?.textContent?.trim() ?? '').toBe('');
        type(input(el, 'email'), 'a@b.co');
        await settle(fixture);
        click(button(el, 'Next'));
        await settle(fixture);
        expect(host.renderer().activeStep()).toBe(1);
        expect(el.querySelector('[aria-live="polite"].p-hidden-accessible')?.textContent).toContain('Step 2 of 2: Profile');
        expect(button(el, 'Back')).toBeTruthy();
        click(button(el, 'Submit'));
        await settle(fixture);
        expect(host.invalid?.errors.map((error) => error.path)).toEqual(['name']);
        click(button(el, 'Back'));
        await settle(fixture);
        expect(host.renderer().activeStep()).toBe(0);
    });

    it('should apply pass-through options and unstyled mode', async () => {
        host.pt.set({ root: { 'data-test': 'root' }, form: { 'data-test': 'form' }, field: { 'data-test': 'field' } });
        await settle(fixture);
        expect(el.querySelector('p-form-renderer')?.getAttribute('data-test')).toBe('root');
        expect(el.querySelector('form')?.getAttribute('data-test')).toBe('form');
        expect(el.querySelector('[data-p-field="name"]')?.getAttribute('data-test')).toBe('field');
        host.unstyled.set(true);
        await settle(fixture);
        expect(el.querySelector('p-form-renderer')?.classList.contains('p-formrenderer')).toBe(false);
    });

    it('should translate its texts with the locale', async () => {
        const config = TestBed.inject(Exhaustive);
        const previous = config.translation;
        config.setTranslation({ formRenderer: { submit: 'Envoyer' }, formErrors: { required: 'Obligatoire.' } });
        await settle(fixture);
        try {
            expect(button(el, 'Envoyer')).toBeTruthy();
            host.renderer().submit();
            await settle(fixture);
            expect(host.invalid?.errors[0].message).toBe('Obligatoire.');
        } finally {
            config.translation = previous;
            config.setTranslation({});
        }
    });

    it('should update the texts live when the translation changes after start, below the labels input', async () => {
        const config = TestBed.inject(Exhaustive);
        const previous = config.translation;
        try {
            expect(button(el, 'Submit')).toBeTruthy();
            config.setTranslation({ formRenderer: { submit: 'Envoyer', reset: 'Effacer' } });
            await settle(fixture);
            expect(button(el, 'Envoyer')).toBeTruthy();
            expect(button(el, 'Effacer')).toBeTruthy();

            host.labels.set({ submit: 'Valider' });
            await settle(fixture);
            expect(button(el, 'Valider')).toBeTruthy();
            expect(button(el, 'Effacer')).toBeTruthy();
        } finally {
            config.setTranslation(previous);
        }
    });

    it('should announce the number of errors with the plural form of the count', async () => {
        const live = () => el.querySelector('[aria-live="polite"].p-hidden-accessible')?.textContent?.trim();
        type(input(el, 'name'), 'Ada');
        await settle(fixture);
        host.renderer().submit();
        await settle(fixture);
        expect(live()).toBe('1 field needs your attention.');

        const renderer = host.renderer();
        expect(renderer.errorsMessage(2)).toBe('2 fields need your attention.');
        // an older translation with {0} keeps working
        host.labels.set({ errorsMessage: '{0} champs à corriger.' });
        await settle(fixture);
        expect(renderer.errorsMessage(3)).toBe('3 champs à corriger.');
    });

    it('should choose the plural form with the rules of the locale', () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [BasicHost], providers: [provideZonelessChangeDetection(), provideExhaustive({ locale: 'pl' })] });
        const f = TestBed.createComponent(BasicHost);
        f.componentInstance.labels.set({ errorsMessage: '{count, plural, one {# pole wymaga uwagi.} few {# pola wymagają uwagi.} many {# pól wymaga uwagi.} other {# pola wymaga uwagi.}}' });
        f.detectChanges();
        const renderer = f.componentInstance.renderer();
        expect(renderer.errorsMessage(1)).toBe('1 pole wymaga uwagi.');
        expect(renderer.errorsMessage(3)).toBe('3 pola wymagają uwagi.');
        expect(renderer.errorsMessage(5)).toBe('5 pól wymaga uwagi.');
    });
});

@Component({
    standalone: true,
    imports: [FormRenderer, FormRendererField, ReactiveFormsModule],
    providers: [
        provideFormRendererValidators({ even: (value) => (Number(value) % 2 === 0 ? null : 'Enter an even number.') }),
        provideFormRendererLoaders({ cities: (context) => Promise.resolve(context.depends['country'] === 'FR' ? ['Paris', 'Lyon'] : ['Berlin']) })
    ],
    template: `
        <p-form-renderer [schema]="schema" [form]="group" [loaders]="loaders" [validators]="validators" (onSubmit)="submitted = $event">
            <ng-template pFormRendererField="stars" let-field let-control="control" let-id="id">
                <input [id]="id" class="custom-stars" [formControl]="control" [attr.data-key]="field.key" />
            </ng-template>
        </p-form-renderer>
    `
})
class AdvancedHost {
    renderer = viewChild.required(FormRenderer);
    group = new FormGroup<any>({});
    submitted: FormRendererSubmitEvent | null = null;
    loaders: Record<string, FormRendererLoaderFn> = { colors: () => ['red', 'blue'] };
    validators = { upper: (value: string) => (value === value.toUpperCase() ? null : { message: 'Use capitals.' }) };
    schema: FormSchema = {
        version: 1,
        fields: [
            { key: 'password', type: 'password', label: 'Password', required: true },
            { key: 'confirm', type: 'password', label: 'Confirm', equals: 'password' },
            { key: 'count', type: 'text', label: 'Count', validators: ['even'] },
            { key: 'code', type: 'text', label: 'Code', validators: [{ name: 'upper' }], messages: { upper: 'Capitals only.' } },
            { key: 'score', type: 'stars', label: 'Score', required: true },
            { key: 'country', type: 'select', label: 'Country', options: ['FR', 'DE'], default: 'FR' },
            { key: 'city', type: 'select', label: 'City', options: { loader: 'cities', dependsOn: ['country'] } },
            { key: 'color', type: 'select', label: 'Color', options: { loader: 'colors' } }
        ]
    };
}

describe('FormRenderer advanced', () => {
    let fixture: ComponentFixture<AdvancedHost>;
    let host: AdvancedHost;
    let el: HTMLElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [AdvancedHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(AdvancedHost);
        host = fixture.componentInstance;
        el = fixture.nativeElement;
        await settle(fixture);
    });

    it('should fill the FormGroup given', () => {
        expect(host.renderer().formGroup()).toBe(host.group);
        expect(Object.keys(host.group.controls)).toEqual(['password', 'confirm', 'count', 'code', 'score', 'country', 'city', 'color']);
    });

    it('should validate equals, named validators and messages', async () => {
        host.group.patchValue({ password: 'secret', confirm: 'other', count: '3', code: 'abc', score: '4' });
        await settle(fixture);
        host.renderer().submit();
        await settle(fixture);
        expect(host.group.get('confirm')!.errors).toEqual({ equals: { field: 'password', fieldLabel: 'Password' } });
        expect(host.group.get('count')!.errors).toEqual({ even: 'Enter an even number.' });
        const summary = Array.from(el.querySelectorAll('.p-formrenderer-error-summary a')).map((link) => link.textContent?.trim());
        expect(summary).toEqual(['Confirm: This value must match Password.', 'Count: Enter an even number.', 'Code: Capitals only.']);
        host.group.patchValue({ password: 'other', count: '4', code: 'ABC' });
        await settle(fixture);
        expect(host.group.valid).toBe(true);
        expect(host.renderer().submit()).toBe(true);
        expect(host.submitted?.value['score']).toBe('4');
    });

    it('should render a custom field type inside a FormField and show its errors', async () => {
        const custom = el.querySelector('[data-p-field="score"] input.custom-stars') as HTMLInputElement;
        expect(custom).toBeTruthy();
        expect(custom.dataset['key']).toBe('score');
        expect(el.querySelector(`[data-p-field="score"] label[for="${custom.id}"]`)?.textContent).toContain('Score');
        host.renderer().submit();
        await settle(fixture);
        expect(el.querySelector('[data-p-field="score"] .p-formfield-error')?.textContent).toContain('This field is required.');
        expect(custom.getAttribute('aria-invalid')).toBe('true');
        type(custom, '5');
        await settle(fixture);
        expect(host.group.get('score')!.value).toBe('5');
    });

    it('should load options, again when a field they depend on changes, and clear a value they no longer hold', async () => {
        await new Promise((resolve) => setTimeout(resolve));
        await settle(fixture);
        const renderer = host.renderer();
        expect(renderer.optionsOf('city', host.schema.fields![6]).map((option) => option.value)).toEqual(['Paris', 'Lyon']);
        expect(renderer.optionsOf('color', host.schema.fields![7]).map((option) => option.label)).toEqual(['red', 'blue']);
        host.group.get('city')!.setValue('Lyon');
        host.group.get('country')!.setValue('DE');
        await settle(fixture);
        await new Promise((resolve) => setTimeout(resolve));
        await settle(fixture);
        expect(renderer.optionsOf('city', host.schema.fields![6]).map((option) => option.value)).toEqual(['Berlin']);
        expect(host.group.get('city')!.value).toBeNull();
    });
});

describe('FormRenderer dates and time zones', () => {
    const DATE_SCHEMA: FormSchema = {
        version: 1,
        fields: [
            { key: 'when', type: 'date', label: 'When', minimum: '2026-12-10', maximum: '2026-12-20' },
            { key: 'note', type: 'text', label: 'Note', visibleWhen: { logic: 'and', filters: [{ field: 'when', operator: 'equals', value: '2026-12-10' }] } },
            { key: 'start', type: 'date', label: 'Start', default: '2026-12-24' }
        ]
    };

    let current: ComponentFixture<FormRenderer>;

    /** Picks a day of December 2026 in the DatePicker of a field, as a click on the day does. */
    async function pick(key: string, day: number): Promise<DatePicker> {
        const field = current.nativeElement.querySelector(`[data-p-field="${key}"]`) as HTMLElement;
        const picker = current.debugElement.queryAll(By.directive(DatePicker)).find((item) => field.contains(item.nativeElement))!.componentInstance as DatePicker;
        picker.onDateSelect(new Event('click'), { day, month: 11, year: 2026, selectable: true });
        await settle(current);
        return picker;
    }

    async function create(providers: any[], value: FormRendererValue) {
        await TestBed.configureTestingModule({ imports: [FormRenderer], providers: [provideZonelessChangeDetection(), ...providers] }).compileComponents();
        current = TestBed.createComponent(FormRenderer);
        current.componentRef.setInput('schema', DATE_SCHEMA);
        current.componentRef.setInput('value', value);
        await settle(current);
        return current.componentInstance;
    }

    it('keeps Date values with the default adapter', async () => {
        const renderer = await create([], { when: new Date(2026, 11, 10, 8) });
        expect(renderer.formGroup().get('when')!.value).toEqual(new Date(2026, 11, 10, 8));
        expect(renderer.formGroup().get('start')!.value).toEqual(new Date(2026, 11, 24));
        expect(renderer.formGroup().get('when')!.errors).toBeNull();
        expect(renderer.outputValue()['note']).toBeNull();
        expect(renderer.dateOf('2026-12-10')).toEqual(new Date(2026, 11, 10));
        await pick('when', 15);
        expect(renderer.formGroup().get('when')!.value).toEqual(new Date(2026, 11, 15));
        expect(renderer.outputValue()['when']).toEqual(new Date(2026, 11, 15));
    });

    it('reads, validates and writes the dates through the Luxon adapter, in Paris', async () => {
        const renderer = await create([provideLuxonDateAdapter({ zone: 'Europe/Paris' })], { when: '2026-12-09T23:00:00Z' });
        const when = renderer.formGroup().get('when')!;
        expect(when.value).toBe('2026-12-09T23:00:00.000Z');
        expect(renderer.formGroup().get('start')!.value).toBe('2026-12-23T23:00:00.000Z');
        expect(renderer.dateOf('2026-12-10').toISO()).toBe('2026-12-10T00:00:00.000+01:00');
        // December 10 at 00:00 in Paris: on the minimum day, and the condition sees December 10
        expect(when.errors).toBeNull();
        expect('note' in renderer.outputValue()).toBe(true);
        when.setValue('2026-12-09T22:00:00Z');
        expect(when.errors?.['mindate']).toBeTruthy();
        when.setValue('2026-12-20T22:59:00Z');
        expect(when.errors).toBeNull();
        when.setValue('2026-12-20T23:00:00Z');
        expect(when.errors?.['maxdate']).toBeTruthy();
    });

    it('shows the value of the Luxon adapter in Paris in the DatePicker and writes a picked day as the UTC ISO text', async () => {
        const renderer = await create([provideLuxonDateAdapter({ zone: 'Europe/Paris' })], { when: '2026-12-09T23:00:00Z' });
        const shown = current.debugElement.queryAll(By.directive(DatePicker))[0].componentInstance as DatePicker;
        expect(shown.inputFieldValue()).toContain('10');
        await pick('when', 15);
        expect(renderer.formGroup().get('when')!.value).toBe('2026-12-14T23:00:00.000Z');
        expect(renderer.outputValue()['when']).toBe('2026-12-14T23:00:00.000Z');
        expect(renderer.formGroup().get('when')!.errors).toBeNull();
        // The minimum is December 10 in Paris: an earlier day is brought back to it
        await pick('when', 9);
        expect(renderer.formGroup().get('when')!.value).toBe('2026-12-09T23:00:00.000Z');
    });

    it('reads, validates and writes the dates through the native adapter in UTC with ISO values', async () => {
        const renderer = await create([provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })], { when: '2026-12-09T23:00:00Z' });
        const when = renderer.formGroup().get('when')!;
        expect(when.value).toBe('2026-12-09T23:00:00.000Z');
        expect(renderer.formGroup().get('start')!.value).toBe('2026-12-24T00:00:00.000Z');
        // December 9 at 23:00 in UTC: before the minimum, and the condition does not see December 10
        expect(when.errors?.['mindate']).toBeTruthy();
        expect('note' in renderer.outputValue()).toBe(false);
        await pick('when', 15);
        expect(when.value).toBe('2026-12-15T00:00:00.000Z');
        expect(when.errors).toBeNull();
    });
});
