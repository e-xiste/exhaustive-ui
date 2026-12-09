import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal, Type, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField as SignalFormField, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { Base } from '@exhaustive-ui/core/base';
import { Checkbox } from '@exhaustive-ui/core/checkbox';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import { provideNativeDateAdapter } from '@exhaustive-ui/core/date';
import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { Listbox } from '@exhaustive-ui/core/listbox';
import { RadioButton } from '@exhaustive-ui/core/radiobutton';
import { Select } from '@exhaustive-ui/core/select';
import { Textarea } from '@exhaustive-ui/core/textarea';
import { ToggleSwitch } from '@exhaustive-ui/core/toggleswitch';
import type { FormFieldLabels, FormFieldVariant } from '@exhaustive-ui/core/types/formfield';
import { Theme } from '@exhaustive-ui/styled';
import Aura from '@exhaustive-ui/themes/aura';
import { UIFormField, FormFieldControl, FormFieldError, FormFieldHint, FormFieldModule, provideFormFieldVariant } from './formfield';
import { FORMFIELD_DEFAULT_MESSAGES, interpolate, provideFormFieldMessages, readControlErrors, readSignalErrors, resolveError } from './messages';

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

async function settle(fixture: ComponentFixture<unknown>) {
    fixture.detectChanges();
    await fixture.whenStable();
    await wait();
    fixture.detectChanges();
    await fixture.whenStable();
}

async function create<T>(type: Type<T>, providers: unknown[] = []): Promise<ComponentFixture<T>> {
    TestBed.configureTestingModule({ imports: [type], providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
    const fixture = TestBed.createComponent(type);
    await settle(fixture);
    return fixture;
}

const q = <E extends Element = HTMLElement>(fixture: ComponentFixture<unknown>, selector: string) => (fixture.nativeElement as HTMLElement).querySelector(selector) as E;

const tokens = (element: Element, name: string) => (element.getAttribute(name) ?? '').split(/\s+/).filter(Boolean);

function blur(element: HTMLElement) {
    element.dispatchEvent(new FocusEvent('blur'));
    element.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
}

function type(element: HTMLInputElement | HTMLTextAreaElement, value: string) {
    element.value = value;
    element.dispatchEvent(new Event('input', { bubbles: true }));
}

/******************** Hosts ********************/

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UIFormField, FormFieldHint, InputText],
    template: `
        <p-form-field [label]="label()" [hint]="hint()" [layout]="layout()" [size]="size()" [requiredIndicator]="indicator()" [required]="required()" [disabled]="disabled()" [error]="error()" [inputId]="inputId()" [pt]="pt()" [unstyled]="unstyled()">
            <input pInputText aria-describedby="external" [disabled]="inputDisabled()" />
            @if (customHint()) {
                <small pFormFieldHint>Custom hint</small>
            }
        </p-form-field>
    `
})
class BasicHost {
    label = signal<string | undefined>('Email');
    hint = signal<string | undefined>(undefined);
    layout = signal<'vertical' | 'horizontal'>('vertical');
    size = signal<'small' | 'large' | undefined>(undefined);
    indicator = signal<'asterisk' | 'optional' | 'none'>('asterisk');
    required = signal<boolean | undefined>(undefined);
    disabled = signal<boolean | undefined>(undefined);
    error = signal<string | string[] | undefined>(undefined);
    inputId = signal<string | undefined>(undefined);
    customHint = signal(false);
    inputDisabled = signal(false);
    pt = signal<any>(undefined);
    unstyled = signal<boolean | undefined>(undefined);
    field = viewChild.required(UIFormField);
}

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UIFormField, InputText],
    template: `
        <p-form-field label="Own id"><input pInputText id="mine" /></p-form-field>
        <p-form-field label="Given id" inputId="custom"><input pInputText /></p-form-field>
    `
})
class IdsHost {}

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UIFormField, InputText, ReactiveFormsModule],
    template: `
        <form [formGroup]="form" (ngSubmit)="submits = submits + 1">
            <p-form-field label="Name" [showErrors]="showErrors()" [showAllErrors]="all()" [errorMessages]="messages()">
                <input pInputText formControlName="name" />
            </p-form-field>
            <button type="submit">Send</button>
        </form>
    `
})
class ReactiveHost {
    form = new FormGroup({ name: new FormControl('', [Validators.required, Validators.minLength(3), Validators.email]) });
    showErrors = signal<'touched' | 'dirty' | 'submitted' | 'always'>('touched');
    all = signal(false);
    messages = signal<Record<string, any> | undefined>(undefined);
    submits = 0;
    formDirective = viewChild.required(FormGroupDirective);
}

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UIFormField, InputText, FormsModule],
    template: `
        <form>
            <p-form-field label="City">
                <input pInputText name="city" [(ngModel)]="city" required minlength="2" />
            </p-form-field>
        </form>
    `
})
class TemplateHost {
    city = '';
}

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UIFormField, InputText, Textarea, SignalFormField],
    template: `
        <form novalidate (submit)="$event.preventDefault()">
            <p-form-field label="Username" [showErrors]="showErrors()">
                <input pInputText [formField]="profile.username" />
            </p-form-field>
            <p-form-field label="Bio" [counter]="true">
                <textarea pTextarea [formField]="profile.bio"></textarea>
            </p-form-field>
            <button type="submit">Send</button>
        </form>
    `
})
class SignalHost {
    model = signal({ username: '', bio: '' });
    profile = form(this.model, (path) => {
        required(path.username, { message: 'Pick a username.' });
        minLength(path.username, 3);
        maxLength(path.bio, 20);
    });
    showErrors = signal<'touched' | 'submitted'>('touched');
}

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UIFormField, Select, Checkbox, RadioButton, Listbox, FormsModule],
    template: `
        <p-form-field label="Country" id="select-field">
            <p-select [options]="countries" [(ngModel)]="country" placeholder="Pick one" required />
        </p-form-field>
        <p-form-field label="Toppings" id="checkbox-field" [required]="true">
            @for (topping of toppings; track topping) {
                <p-checkbox [inputId]="'t-' + topping" [value]="topping" [(ngModel)]="selected" />
                <label [for]="'t-' + topping">{{ topping }}</label>
            }
        </p-form-field>
        <p-form-field label="Size" id="radio-field" [required]="true" [error]="radioError()">
            @for (size of sizes; track size) {
                <p-radio-button [inputId]="'s-' + size" name="size" [value]="size" [(ngModel)]="pickedSize" />
                <label [for]="'s-' + size">{{ size }}</label>
            }
        </p-form-field>
        <p-form-field label="Languages" id="listbox-field">
            <p-listbox [options]="countries" [(ngModel)]="languages" [multiple]="true" [checkbox]="true" />
        </p-form-field>
    `
})
class CompositeHost {
    countries = ['France', 'Italy'];
    country: string | null = null;
    toppings = ['Cheese', 'Olives'];
    selected: string[] = [];
    sizes = ['Small', 'Large'];
    pickedSize: string | null = null;
    radioError = signal<string | undefined>(undefined);
    languages: string[] = [];
}

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormFieldModule, InputText, ReactiveFormsModule],
    template: `
        <p-form-field label="Password" [showErrors]="'always'" [showAllErrors]="true">
            <input pInputText aria-label="Search" />
            <input pInputText pFormFieldControl [formControl]="control" />
            <ng-template pFormFieldError="minlength" let-params>At least {{ params.requiredLength }}, you typed {{ params.actualLength }}</ng-template>
            <ng-template #hint>Hint from a <b>template</b></ng-template>
            <ng-template #label let-required="required">Secret {{ required ? '(needed)' : '' }}</ng-template>
            @if (serverError()) {
                <span pFormFieldError>Server says no</span>
            }
        </p-form-field>
    `
})
class TemplatesHost {
    control = new FormControl('ab', [Validators.required, Validators.minLength(4), Validators.pattern(/^\d+$/)]);
    serverError = signal(false);
}

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UIFormField, InputText, ReactiveFormsModule],
    template: `
        <p-form-field label="Name">
            <input pInputText [formControl]="control" />
            <ng-template #error let-messages="messages"
                ><em class="custom-error">{{ messages.join(' | ') }}</em></ng-template
            >
        </p-form-field>
    `
})
class ErrorTemplateHost {
    control = new FormControl('', Validators.required);
}

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UIFormField, InputText, ReactiveFormsModule],
    template: `
        <p-form-field label="Code" [showErrors]="'always'">
            <input pInputText [formControl]="control" />
        </p-form-field>
    `
})
class ProvidedHost {
    control = new FormControl('', [Validators.required, Validators.maxLength(2), (c) => (c.value === 'x' ? { forbidden: 'No x please.' } : null)]);
}

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UIFormField, InputText, FormsModule],
    template: `
        <p-form-field label="Note" [counter]="true">
            <input pInputText maxlength="10" [(ngModel)]="note" />
        </p-form-field>
        <p-form-field label="Free" [counter]="true">
            <input pInputText id="free" />
        </p-form-field>
    `
})
class CounterHost {
    note = 'abc';
}

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UIFormField, InputText],
    template: `
        <p-form-field label="One" [counter]="true" [labels]="labels()">
            <input pInputText id="one" maxlength="1" />
        </p-form-field>
        <p-form-field label="Ten" [counter]="true" [labels]="labels()" requiredIndicator="optional">
            <input pInputText id="ten" maxlength="10" />
        </p-form-field>
    `
})
class TranslatedCounterHost {
    labels = signal<Partial<FormFieldLabels> | undefined>(undefined);
}

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormFieldModule, InputText, Select, Textarea, Checkbox, RadioButton, ToggleSwitch, Listbox, FormsModule],
    template: `
        <p-form-field label="Name" hint="As on your passport." id="text-field" [variant]="variant()" [layout]="layout()" [error]="error()" [required]="true">
            <input pInputText [(ngModel)]="name" [attr.placeholder]="placeholder()" />
            <small pFormFieldHint>Custom hint</small>
        </p-form-field>
        <p-form-field label="Country" id="select-field" [variant]="variant()">
            <p-select [options]="countries" [(ngModel)]="country" />
        </p-form-field>
        <p-form-field label="Bio" id="textarea-field" [variant]="variant()">
            <textarea pTextarea [(ngModel)]="bio"></textarea>
        </p-form-field>
        <p-form-field label="Accept" id="checkbox-field" [variant]="variant()">
            <p-checkbox [binary]="true" [(ngModel)]="accepted" />
        </p-form-field>
        <p-form-field label="Size" id="radio-field" [variant]="variant()">
            @for (size of sizes; track size) {
                <p-radio-button [inputId]="'v-' + size" name="v-size" [value]="size" [(ngModel)]="pickedSize" />
                <label [for]="'v-' + size">{{ size }}</label>
            }
        </p-form-field>
        <p-form-field label="Alerts" id="switch-field" [variant]="variant()">
            <p-toggle-switch [(ngModel)]="alerts" />
        </p-form-field>
        <p-form-field label="Languages" id="listbox-field" [variant]="variant()">
            <p-listbox [options]="countries" [(ngModel)]="languages" />
        </p-form-field>
    `
})
class VariantHost {
    variant = signal<FormFieldVariant | undefined>(undefined);
    layout = signal<'vertical' | 'horizontal'>('vertical');
    error = signal<string | undefined>(undefined);
    placeholder = signal<string | null>(null);
    countries = ['France', 'Italy'];
    name = '';
    country = signal<string | null>(null);
    bio = '';
    accepted = false;
    sizes = ['Small', 'Large'];
    pickedSize: string | null = null;
    alerts = false;
    languages: string[] = [];
    field = viewChild.required(UIFormField);
}

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UIFormField, InputText],
    template: `
        <p-form-field label="Provided"><input pInputText /></p-form-field>
        <p-form-field label="Own" variant="ifta"><input pInputText /></p-form-field>
    `
})
class ProvidedVariantHost {}

/******************** Tests ********************/

describe('FormField', () => {
    describe('Label and hint', () => {
        let fixture: ComponentFixture<BasicHost>;
        let input: HTMLInputElement;
        let label: HTMLLabelElement;

        beforeEach(async () => {
            fixture = await create(BasicHost);
            input = q<HTMLInputElement>(fixture, 'input');
            label = q<HTMLLabelElement>(fixture, 'label');
        });

        it('renders with both selectors', () => {
            expect(q(fixture, 'p-form-field').classList).toContain('p-formfield');
            expect(q(fixture, 'p-form-field').classList).toContain('p-component');
        });

        it('generates an id for the control and links the label with for', () => {
            expect(input.id).toMatch(/_control$/);
            expect(label.getAttribute('for')).toBe(input.id);
            expect(label.id).toMatch(/_label$/);
            expect(label.textContent!.trim()).toBe('Email');
            expect(input.hasAttribute('aria-labelledby')).toBe(false);
        });

        it('keeps the id of the control and uses inputId when it has none', async () => {
            TestBed.resetTestingModule();
            const other = await create(IdsHost);
            const [own, given] = Array.from((other.nativeElement as HTMLElement).querySelectorAll('input'));
            const labels = (other.nativeElement as HTMLElement).querySelectorAll('label');
            expect(own.id).toBe('mine');
            expect(labels[0].getAttribute('for')).toBe('mine');
            expect(given.id).toBe('custom');
            expect(labels[1].getAttribute('for')).toBe('custom');
        });

        it('describes the control with the hint and keeps foreign ids', async () => {
            expect(tokens(input, 'aria-describedby')).toEqual(['external']);
            fixture.componentInstance.hint.set('We never share it');
            await settle(fixture);
            const hint = q(fixture, '.p-formfield-hint');
            expect(hint.textContent!.trim()).toBe('We never share it');
            expect(tokens(input, 'aria-describedby')).toEqual(['external', hint.id]);

            fixture.componentInstance.hint.set(undefined);
            await settle(fixture);
            expect(tokens(input, 'aria-describedby')).toEqual(['external']);
        });

        it('adds pFormFieldHint elements to the description', async () => {
            fixture.componentInstance.customHint.set(true);
            await settle(fixture);
            const hint = q(fixture, '[pFormFieldHint]');
            expect(hint.id).toMatch(/_hint$/);
            expect(hint.parentElement!.classList).toContain('p-formfield-messages');
            expect(tokens(input, 'aria-describedby')).toContain(hint.id);
        });

        it('has no label element without a label', async () => {
            fixture.componentInstance.label.set(undefined);
            await settle(fixture);
            expect(q(fixture, 'label')).toBeNull();
        });

        it('shows an asterisk hidden from screen readers and sets aria-required', async () => {
            fixture.componentInstance.required.set(true);
            await settle(fixture);
            const star = q(fixture, '.p-formfield-required');
            expect(star.textContent).toBe('*');
            expect(star.getAttribute('aria-hidden')).toBe('true');
            expect(input.getAttribute('aria-required')).toBe('true');
            expect(q(fixture, 'p-form-field').getAttribute('data-p')).toContain('required');

            fixture.componentInstance.required.set(false);
            await settle(fixture);
            expect(q(fixture, '.p-formfield-required')).toBeNull();
            expect(input.hasAttribute('aria-required')).toBe(false);
        });

        it('shows (optional) on fields that are not required, nothing with none', async () => {
            fixture.componentInstance.indicator.set('optional');
            await settle(fixture);
            expect(q(fixture, '.p-formfield-optional').textContent!.trim()).toBe('(optional)');
            fixture.componentInstance.required.set(true);
            await settle(fixture);
            expect(q(fixture, '.p-formfield-optional')).toBeNull();
            expect(q(fixture, '.p-formfield-required')).toBeNull();
            fixture.componentInstance.indicator.set('none');
            await settle(fixture);
            expect(q(fixture, '.p-formfield-required')).toBeNull();
        });

        it('translates the optional text', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ aria: { ...config.translation.aria, fieldOptional: 'facultatif' } });
            fixture.componentInstance.indicator.set('optional');
            await settle(fixture);
            expect(q(fixture, '.p-formfield-optional').textContent!.trim()).toBe('(facultatif)');
        });

        it('applies the layout, size and disabled classes', async () => {
            const host = q(fixture, 'p-form-field');
            fixture.componentInstance.layout.set('horizontal');
            fixture.componentInstance.size.set('small');
            fixture.componentInstance.disabled.set(true);
            await settle(fixture);
            expect(host.classList).toContain('p-formfield-horizontal');
            expect(host.classList).toContain('p-formfield-sm');
            expect(host.classList).toContain('p-formfield-disabled');
            expect(host.getAttribute('data-p')).toContain('horizontal');
            fixture.componentInstance.size.set('large');
            await settle(fixture);
            expect(host.classList).toContain('p-formfield-lg');
        });

        it('reads the disabled state of the control', async () => {
            fixture.componentInstance.inputDisabled.set(true);
            await settle(fixture);
            expect(q(fixture, 'p-form-field').classList).toContain('p-formfield-disabled');
        });

        it('shows its own errors and marks the control invalid', async () => {
            fixture.componentInstance.error.set('Already taken');
            await settle(fixture);
            const region = q(fixture, '.p-formfield-error');
            expect(region.getAttribute('aria-live')).toBe('polite');
            expect(region.textContent!.trim()).toBe('Already taken');
            expect(input.getAttribute('aria-invalid')).toBe('true');
            expect(tokens(input, 'aria-describedby')).toContain(region.id);
            expect(q(fixture, 'p-form-field').classList).toContain('p-formfield-invalid');
            expect(region.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');

            fixture.componentInstance.error.set(undefined);
            await settle(fixture);
            expect(input.hasAttribute('aria-invalid')).toBe(false);
            expect(tokens(input, 'aria-describedby')).not.toContain(region.id);
            expect(region.textContent!.trim()).toBe('');
        });

        it('keeps the error region in the DOM so that it is announced', () => {
            const region = q(fixture, '.p-formfield-error');
            expect(region).not.toBeNull();
            expect(region.getAttribute('aria-atomic')).toBe('true');
            expect(region.querySelector('[role=alert]')).toBeNull();
        });

        it('passes attributes through pt', async () => {
            fixture.componentInstance.hint.set('Hint');
            fixture.componentInstance.error.set('Error');
            fixture.componentInstance.pt.set({ root: { 'data-test': 'root' }, label: { 'data-test': 'label' }, hint: { 'data-test': 'hint' }, error: { 'data-test': 'error' }, errorMessage: { 'data-test': 'message' } });
            await settle(fixture);
            expect(q(fixture, 'p-form-field').getAttribute('data-test')).toBe('root');
            expect(label.getAttribute('data-test')).toBe('label');
            expect(q(fixture, '.p-formfield-hint').getAttribute('data-test')).toBe('hint');
            expect(q(fixture, '.p-formfield-error').getAttribute('data-test')).toBe('error');
            expect(q(fixture, '[data-test=message]')).not.toBeNull();
        });

        it('has no classes when unstyled but keeps the wiring', async () => {
            fixture.componentInstance.unstyled.set(true);
            fixture.componentInstance.error.set('Error');
            await settle(fixture);
            expect(q(fixture, 'p-form-field').classList).not.toContain('p-formfield');
            expect(q(fixture, '.p-formfield-label')).toBeNull();
            expect(label.getAttribute('for')).toBe(input.id);
            expect(input.getAttribute('aria-invalid')).toBe('true');
        });
    });

    describe('Reactive forms', () => {
        let fixture: ComponentFixture<ReactiveHost>;
        let input: HTMLInputElement;
        const region = () => q(fixture, '.p-formfield-error');

        beforeEach(async () => {
            fixture = await create(ReactiveHost);
            input = q<HTMLInputElement>(fixture, 'input');
        });

        it('reads the required validator', () => {
            expect(q(fixture, '.p-formfield-required')).not.toBeNull();
            expect(input.getAttribute('aria-required')).toBe('true');
        });

        it('shows the error once the control is touched', async () => {
            expect(region().textContent!.trim()).toBe('');
            expect(input.hasAttribute('aria-invalid')).toBe(false);
            blur(input);
            await settle(fixture);
            expect(region().textContent!.trim()).toBe(FORMFIELD_DEFAULT_MESSAGES['required']);
            expect(input.getAttribute('aria-invalid')).toBe('true');
            expect(tokens(input, 'aria-describedby')).toContain(region().id);
        });

        it('updates the message with the errors and their parameters', async () => {
            blur(input);
            type(input, 'ab');
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('Enter at least 3 characters.');
            fixture.componentInstance.all.set(true);
            await settle(fixture);
            expect(region().querySelectorAll('.p-formfield-error-message').length).toBe(2);
            expect(region().textContent).toContain('Enter a valid email address.');
            type(input, 'abc@site.com');
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('');
            expect(input.hasAttribute('aria-invalid')).toBe(false);
        });

        it('uses errorMessages, as text and as function', async () => {
            fixture.componentInstance.messages.set({ required: '{label} is required.', minlength: ({ params }: any) => `${params.actualLength}/${params.requiredLength}` });
            blur(input);
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('Name is required.');
            type(input, 'a');
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('1/3');
        });

        it('shows the errors once dirty with showErrors dirty', async () => {
            fixture.componentInstance.showErrors.set('dirty');
            blur(input);
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('');
            type(input, 'a');
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('Enter at least 3 characters.');
        });

        it('shows the errors after a submit, and hides them after resetForm', async () => {
            fixture.componentInstance.showErrors.set('submitted');
            blur(input);
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('');
            q<HTMLButtonElement>(fixture, 'button').click();
            await settle(fixture);
            expect(fixture.componentInstance.submits).toBe(1);
            expect(region().textContent!.trim()).toBe(FORMFIELD_DEFAULT_MESSAGES['required']);
            fixture.componentInstance.formDirective().resetForm();
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('');
        });

        it('shows the errors at once with showErrors always', async () => {
            fixture.componentInstance.showErrors.set('always');
            await settle(fixture);
            expect(region().textContent!.trim()).toBe(FORMFIELD_DEFAULT_MESSAGES['required']);
        });

        it('hides the errors of a disabled control and styles the field as disabled', async () => {
            fixture.componentInstance.showErrors.set('always');
            fixture.componentInstance.form.controls.name.disable();
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('');
            expect(q(fixture, 'p-form-field').classList).toContain('p-formfield-disabled');
        });
    });

    describe('Template-driven forms', () => {
        it('reads the required attribute and the NgModel errors', async () => {
            const fixture = await create(TemplateHost);
            const input = q<HTMLInputElement>(fixture, 'input');
            expect(q(fixture, '.p-formfield-required')).not.toBeNull();
            blur(input);
            await settle(fixture);
            expect(q(fixture, '.p-formfield-error').textContent!.trim()).toBe(FORMFIELD_DEFAULT_MESSAGES['required']);
            type(input, 'R');
            await settle(fixture);
            expect(q(fixture, '.p-formfield-error').textContent!.trim()).toBe('Enter at least 2 characters.');
            type(input, 'Rome');
            await settle(fixture);
            expect(q(fixture, '.p-formfield-error').textContent!.trim()).toBe('');
        });
    });

    describe('Signal Forms', () => {
        let fixture: ComponentFixture<SignalHost>;
        let input: HTMLInputElement;
        const region = () => q(fixture, '.p-formfield-error');

        beforeEach(async () => {
            fixture = await create(SignalHost);
            input = q<HTMLInputElement>(fixture, 'input');
        });

        it('reads the required state of the field', () => {
            expect(q(fixture, '.p-formfield-required')).not.toBeNull();
            expect(q(fixture, 'label').getAttribute('for')).toBe(input.id);
        });

        it('shows the message of the validator once touched', async () => {
            expect(region().textContent!.trim()).toBe('');
            fixture.componentInstance.profile.username().markAsTouched();
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('Pick a username.');
            expect(input.getAttribute('aria-invalid')).toBe('true');
        });

        it('maps the minLength parameters to the messages of Reactive forms', async () => {
            fixture.componentInstance.model.set({ username: 'ab', bio: '' });
            fixture.componentInstance.profile.username().markAsTouched();
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('Enter at least 3 characters.');
        });

        it('shows the errors after a submit with showErrors submitted, until the field is reset', async () => {
            fixture.componentInstance.showErrors.set('submitted');
            fixture.componentInstance.profile.username().markAsTouched();
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('');
            q<HTMLButtonElement>(fixture, 'button').click();
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('Pick a username.');
            fixture.componentInstance.profile().reset();
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('');
        });

        it('shows the errors marked by submit()', async () => {
            await submit(fixture.componentInstance.profile, async () => undefined);
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('Pick a username.');
        });

        it('counts the characters against the maxLength of the field', async () => {
            const textarea = q<HTMLTextAreaElement>(fixture, 'textarea');
            type(textarea, 'hello');
            await settle(fixture);
            const counters = (fixture.nativeElement as HTMLElement).querySelectorAll('.p-formfield-counter');
            expect(counters.length).toBe(1);
            expect(counters[0].textContent!.trim()).toBe('5 / 20');
        });
    });

    describe('Composite controls', () => {
        let fixture: ComponentFixture<CompositeHost>;

        beforeEach(async () => {
            fixture = await create(CompositeHost);
        });

        it('labels a Select combobox with aria-labelledby and focuses it from the label', async () => {
            const field = q(fixture, '#select-field');
            const combobox = field.querySelector('[role=combobox]') as HTMLElement;
            const label = field.querySelector('label') as HTMLLabelElement;
            expect(label.hasAttribute('for')).toBe(false);
            expect(tokens(combobox, 'aria-labelledby')).toEqual([label.id]);
            expect(field.querySelector('.p-formfield-required')).not.toBeNull();
            label.click();
            expect(document.activeElement).toBe(combobox);
        });

        it('makes a group of checkboxes a labelled group with a hidden required text', () => {
            const field = q(fixture, '#checkbox-field');
            const group = field.querySelector('.p-formfield-control') as HTMLElement;
            const label = field.querySelector('.p-formfield-label') as HTMLElement;
            expect(group.getAttribute('role')).toBe('group');
            expect(group.getAttribute('aria-labelledby')).toBe(label.id);
            expect(label.hasAttribute('for')).toBe(false);
            expect(label.querySelector('.p-hidden-accessible')!.textContent).toBe('required');
            expect(group.hasAttribute('aria-required')).toBe(false);
            // the checkboxes keep their own labels
            const checkbox = field.querySelector('input[type=checkbox]') as HTMLInputElement;
            expect(checkbox.id).toBe('t-Cheese');
            expect(checkbox.hasAttribute('aria-labelledby')).toBe(false);
        });

        it('makes a group of radio buttons a radiogroup with aria-required and aria-invalid', async () => {
            const field = q(fixture, '#radio-field');
            const group = field.querySelector('.p-formfield-control') as HTMLElement;
            expect(group.getAttribute('role')).toBe('radiogroup');
            expect(group.getAttribute('aria-required')).toBe('true');
            fixture.componentInstance.radioError.set('Pick a size');
            await settle(fixture);
            expect(group.getAttribute('aria-invalid')).toBe('true');
            expect(tokens(group, 'aria-describedby')).toContain(field.querySelector('.p-formfield-error')!.id);
        });

        it('labels a Listbox with checkboxes, not a group of its options', () => {
            const field = q(fixture, '#listbox-field');
            const wrapper = field.querySelector('.p-formfield-control') as HTMLElement;
            const listbox = field.querySelector('[role=listbox]') as HTMLElement;
            expect(wrapper.hasAttribute('role')).toBe(false);
            expect(tokens(listbox, 'aria-labelledby')).toEqual([field.querySelector('label')!.id]);
        });

        it('focuses the first radio button from the label', () => {
            const field = q(fixture, '#radio-field');
            (field.querySelector('.p-formfield-label') as HTMLElement).click();
            expect(document.activeElement).toBe(field.querySelector('input[type=radio]'));
        });
    });

    describe('Templates and directives', () => {
        let fixture: ComponentFixture<TemplatesHost>;
        let input: HTMLInputElement;

        beforeEach(async () => {
            fixture = await create(TemplatesHost);
            input = (fixture.nativeElement as HTMLElement).querySelectorAll('input')[1] as HTMLInputElement;
        });

        it('wires the pFormFieldControl element, not the first field', () => {
            const first = q<HTMLInputElement>(fixture, 'input');
            expect(q(fixture, 'label').getAttribute('for')).toBe(input.id);
            expect(first.hasAttribute('aria-describedby')).toBe(false);
            expect(input.getAttribute('aria-invalid')).toBe('true');
        });

        it('renders the label and hint templates', () => {
            expect(q(fixture, 'label').textContent).toContain('Secret (needed)');
            expect(q(fixture, '.p-formfield-hint b').textContent).toBe('template');
        });

        it('renders a keyed pFormFieldError template with the parameters', () => {
            const messages = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.p-formfield-error-message')).map((m) => m.textContent!.trim());
            expect(messages).toEqual(['At least 4, you typed 2', 'Enter a value in the expected format.']);
        });

        it('treats a pFormFieldError element as an error of its own', async () => {
            fixture.componentInstance.control.setValue('1234');
            await settle(fixture);
            expect(input.hasAttribute('aria-invalid')).toBe(false);
            fixture.componentInstance.serverError.set(true);
            await settle(fixture);
            const region = q(fixture, '.p-formfield-error');
            expect(region.querySelector('[pFormFieldError]')!.textContent).toBe('Server says no');
            expect(input.getAttribute('aria-invalid')).toBe('true');
            expect(tokens(input, 'aria-describedby')).toContain(region.id);
        });

        it('renders the error template', async () => {
            TestBed.resetTestingModule();
            const other = await create(ErrorTemplateHost);
            const field = q<HTMLInputElement>(other, 'input');
            blur(field);
            await settle(other);
            expect(q(other, '.custom-error').textContent).toBe(FORMFIELD_DEFAULT_MESSAGES['required']);
            expect(q(other, '.p-formfield-error-message')).toBeNull();
        });
    });

    describe('Messages', () => {
        it('uses provideFormFieldMessages and the message of the validator', async () => {
            const fixture = await create(ProvidedHost, [provideFormFieldMessages({ required: 'Obligatoire.', maxlength: 'Max {requiredLength}.' })]);
            const region = () => q(fixture, '.p-formfield-error');
            expect(region().textContent!.trim()).toBe('Obligatoire.');
            fixture.componentInstance.control.setValue('abc');
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('Max 2.');
            fixture.componentInstance.control.setValue('x');
            await settle(fixture);
            expect(region().textContent!.trim()).toBe('No x please.');
        });

        it('uses a factory provider', async () => {
            const fixture = await create(ProvidedHost, [provideFormFieldMessages(() => ({ required: () => 'From a factory.' }))]);
            expect(q(fixture, '.p-formfield-error').textContent!.trim()).toBe('From a factory.');
        });

        it('falls back to the formErrors translation', async () => {
            TestBed.configureTestingModule({ imports: [ProvidedHost], providers: [provideZonelessChangeDetection()] });
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ formErrors: { required: 'Champ requis.' } });
            const fixture = TestBed.createComponent(ProvidedHost);
            await settle(fixture);
            expect(q(fixture, '.p-formfield-error').textContent!.trim()).toBe('Champ requis.');
        });

        it('interpolates parameters, dates and keeps unknown placeholders', () => {
            expect(interpolate('{a} and {b}', { a: 1 })).toBe('1 and {b}');
            expect(interpolate('{p}', { p: /ab+/ })).toBe('ab+');
            expect(interpolate('{d}', { d: new Date(2026, 0, 2) })).toBe(new Date(2026, 0, 2).toLocaleDateString());
        });

        it('reads control and signal errors', () => {
            expect(readControlErrors(null)).toEqual([]);
            expect(readControlErrors({ minlength: { requiredLength: 3, actualLength: 1 }, custom: 'Text', flag: true })).toEqual([
                { key: 'minlength', params: { requiredLength: 3, actualLength: 1 }, message: undefined },
                { key: 'custom', params: {}, message: 'Text' },
                { key: 'flag', params: {}, message: undefined }
            ]);
            const [error] = readSignalErrors([{ kind: 'maxLength', maxLength: 5 } as never]);
            expect(error.params['requiredLength']).toBe(5);
        });

        it('resolves unknown keys to the invalid message', () => {
            expect(resolveError({ key: 'weird', params: {} }, {}, 'X').message).toBe(FORMFIELD_DEFAULT_MESSAGES['invalid']);
            expect(resolveError({ key: 'weird', params: {} }, { provided: { invalid: 'Bad {label}.' } }, 'X').message).toBe('Bad X.');
            expect(resolveError({ key: 'minLength', params: { requiredLength: 2 } }, { provided: { minlength: 'Min {requiredLength}' } }, undefined).message).toBe('Min 2');
        });

        it('chooses the plural form of the length messages for the count and the locale, and keeps plain placeholders working', () => {
            expect(resolveError({ key: 'minlength', params: { requiredLength: 1, actualLength: 0 } }, {}, undefined).message).toBe('Enter at least 1 character.');
            expect(resolveError({ key: 'minlength', params: { requiredLength: 3, actualLength: 0 } }, {}, undefined).message).toBe('Enter at least 3 characters.');
            expect(resolveError({ key: 'maxLength', params: { requiredLength: 1 } }, {}, undefined).message).toBe('Enter no more than 1 character.');
            expect(resolveError({ key: 'maxlength', params: { requiredLength: 1000 } }, {}, undefined).message).toBe('Enter no more than 1,000 characters.');
            const translation = { minlength: '{requiredLength, plural, one {Au moins # caractère.} other {Au moins # caractères.}}', maxlength: 'Pas plus de {requiredLength} caractères.' };
            expect(resolveError({ key: 'minlength', params: { requiredLength: 1 } }, { translation }, undefined, undefined, 'fr').message).toBe('Au moins 1 caractère.');
            expect(resolveError({ key: 'minlength', params: { requiredLength: 2 } }, { translation }, undefined, undefined, 'fr').message).toBe('Au moins 2 caractères.');
            expect(resolveError({ key: 'maxlength', params: { requiredLength: 2 } }, { translation }, undefined, undefined, 'fr').message).toBe('Pas plus de 2 caractères.');
            const russian = { minlength: '{requiredLength, plural, one {Не менее # символа.} few {Не менее # символов.} many {Не менее # символов.} other {Не менее # символа.}}' };
            expect(resolveError({ key: 'minlength', params: { requiredLength: 21 } }, { translation: russian }, undefined, undefined, 'ru').message).toBe('Не менее 21 символа.');
            expect(resolveError({ key: 'minlength', params: { requiredLength: 5 } }, { translation: russian }, undefined, undefined, 'ru').message).toBe('Не менее 5 символов.');
        });
    });

    describe('Label variants', () => {
        let fixture: ComponentFixture<VariantHost>;
        const field = (id: string) => q(fixture, '#' + id);
        const control = (id: string) => field(id).querySelector('.p-formfield-control') as HTMLElement;
        const label = (id: string) => field(id).querySelector('.p-formfield-label') as HTMLLabelElement;

        beforeEach(async () => {
            fixture = await create(VariantHost);
        });

        it('keeps the label above the control by default', () => {
            expect(label('text-field').parentElement!.classList).toContain('p-formfield-label-container');
            expect(control('text-field').className).not.toMatch(/p-floatlabel|p-iftalabel/);
            expect(field('text-field').className).not.toMatch(/p-formfield-label-(over|in|on|ifta)/);
            expect(fixture.componentInstance.field().$variant()).toBe('top');
        });

        for (const [variant, classes] of [
            ['over', ['p-floatlabel', 'p-floatlabel-over']],
            ['in', ['p-floatlabel', 'p-floatlabel-in']],
            ['on', ['p-floatlabel', 'p-floatlabel-on']],
            ['ifta', ['p-iftalabel']]
        ] as [FormFieldVariant, string[]][]) {
            it(`puts the label inside the field with the ${variant} variant`, async () => {
                const input = q<HTMLInputElement>(fixture, '#text-field input');
                const before = { id: label('text-field').id, for: label('text-field').getAttribute('for'), describedBy: input.getAttribute('aria-describedby') };
                fixture.componentInstance.variant.set(variant);
                await settle(fixture);

                const wrapper = control('text-field');
                const lbl = label('text-field');
                for (const name of classes) {
                    expect(wrapper.classList).toContain(name);
                }
                expect(field('text-field').classList).toContain(`p-formfield-label-${variant}`);
                expect(field('text-field').getAttribute('data-p')).toContain(variant);
                expect(field('text-field').querySelector('.p-formfield-label-container')).toBeNull();
                // the label follows the control in the field, so that it is painted over it
                expect(lbl.parentElement).toBe(wrapper);
                expect(input.compareDocumentPosition(lbl) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
                // the wiring does not change
                expect(lbl.id).toBe(before.id);
                expect(lbl.getAttribute('for')).toBe(before.for);
                expect(lbl.getAttribute('for')).toBe(input.id);
                expect(input.getAttribute('aria-describedby')).toBe(before.describedBy);
                expect(input.getAttribute('aria-required')).toBe('true');
                expect(lbl.querySelector('.p-formfield-required')!.getAttribute('aria-hidden')).toBe('true');
                // the hint and the errors stay under the control
                expect(wrapper.contains(field('text-field').querySelector('.p-formfield-hint'))).toBe(false);
                expect(wrapper.contains(field('text-field').querySelector('[pFormFieldHint]'))).toBe(false);
                expect(wrapper.contains(field('text-field').querySelector('.p-formfield-error'))).toBe(false);

                // a Select and a Textarea get the same classes; the combobox stays labelled by the label
                const combobox = field('select-field').querySelector('[role=combobox]') as HTMLElement;
                expect(label('select-field').parentElement).toBe(control('select-field'));
                expect(tokens(combobox, 'aria-labelledby')).toEqual([label('select-field').id]);
                for (const name of classes) {
                    expect(control('select-field').classList).toContain(name);
                    expect(control('textarea-field').classList).toContain(name);
                }
            });
        }

        it('keeps the errors wired with a floating label', async () => {
            fixture.componentInstance.variant.set('over');
            fixture.componentInstance.error.set('Enter your name.');
            await settle(fixture);
            const input = q<HTMLInputElement>(fixture, '#text-field input');
            const error = field('text-field').querySelector('.p-formfield-error') as HTMLElement;
            expect(input.getAttribute('aria-invalid')).toBe('true');
            expect(tokens(input, 'aria-describedby')).toContain(error.id);
            expect(error.textContent).toContain('Enter your name.');
            expect(field('text-field').classList).toContain('p-formfield-invalid');
        });

        it('keeps the label above controls that have no room for it', async () => {
            fixture.componentInstance.variant.set('over');
            await settle(fixture);
            for (const id of ['checkbox-field', 'radio-field', 'switch-field', 'listbox-field']) {
                expect(control(id).className).not.toMatch(/p-floatlabel|p-iftalabel/);
                expect(label(id).parentElement!.classList).toContain('p-formfield-label-container');
                expect(field(id).className).not.toContain('p-formfield-label-over');
            }
            expect(control('radio-field').getAttribute('role')).toBe('radiogroup');
            expect(control('radio-field').getAttribute('aria-labelledby')).toBe(label('radio-field').id);
        });

        it('ignores the horizontal layout with a label inside the field', async () => {
            fixture.componentInstance.layout.set('horizontal');
            fixture.componentInstance.variant.set('in');
            await settle(fixture);
            expect(field('text-field').classList).not.toContain('p-formfield-horizontal');
            fixture.componentInstance.variant.set('top');
            await settle(fixture);
            expect(field('text-field').classList).toContain('p-formfield-horizontal');
            expect(label('text-field').parentElement!.classList).toContain('p-formfield-label-container');
        });

        it('takes the default variant from provideFormFieldVariant', async () => {
            TestBed.resetTestingModule();
            const provided = await create(ProvidedVariantHost, [provideFormFieldVariant('on')]);
            const [first, second] = Array.from((provided.nativeElement as HTMLElement).querySelectorAll('.p-formfield-control'));
            expect(first.classList).toContain('p-floatlabel-on');
            expect(second.classList).toContain('p-iftalabel');
            expect(second.classList).not.toContain('p-floatlabel');
        });
    });

    describe('Label variants with a theme', () => {
        let fixture: ComponentFixture<VariantHost>;
        const transition = () => wait(300);
        const top = (id: string) => q(fixture, `#${id} .p-formfield-label`).getBoundingClientRect().top - q(fixture, `#${id} .p-formfield-control`).getBoundingClientRect().top;
        const fontSize = (id: string) => parseFloat(getComputedStyle(q(fixture, `#${id} .p-formfield-label`)).fontSize);

        beforeEach(async () => {
            fixture = await create(VariantHost, [provideExhaustive({ theme: { preset: Aura } })]);
        });

        afterEach(() => {
            // the theme changes the global Theme state and adds style tags to the document that every test file shares
            Theme._theme = undefined;
            Theme._tokens = {};
            Theme.clearLoadedStyleNames();
            Base.clearLoadedStyleNames();
            document.head.querySelectorAll('style[data-exhaustive-style-id]').forEach((style) => style.remove());
        });

        it('loads the styles and the design tokens of FloatLabel and IftaLabel', async () => {
            fixture.componentInstance.variant.set('over');
            await settle(fixture);
            expect(document.head.querySelector('style[data-exhaustive-style-id="floatlabel-variables"]')).not.toBeNull();
            expect(getComputedStyle(q(fixture, '#text-field .p-formfield-label')).position).toBe('absolute');
            fixture.componentInstance.variant.set('ifta');
            await settle(fixture);
            expect(document.head.querySelector('style[data-exhaustive-style-id="iftalabel-variables"]')).not.toBeNull();
            expect(getComputedStyle(q(fixture, '#text-field .p-formfield-label')).position).toBe('absolute');
        });

        for (const variant of ['over', 'in', 'on'] as FormFieldVariant[]) {
            it(`floats the ${variant} label of an InputText when it is focused or filled`, async () => {
                fixture.componentInstance.variant.set(variant);
                await settle(fixture);
                await transition();
                const resting = top('text-field');
                const restingSize = fontSize('text-field');
                const input = q<HTMLInputElement>(fixture, '#text-field input');

                input.focus();
                await settle(fixture);
                await transition();
                expect(top('text-field')).toBeLessThan(resting);
                expect(fontSize('text-field')).toBeLessThan(restingSize);

                input.blur();
                await settle(fixture);
                await transition();
                expect(top('text-field')).toBeCloseTo(resting, 0);

                type(input, 'Ada');
                await settle(fixture);
                await transition();
                expect(top('text-field')).toBeLessThan(resting);

                type(input, '');
                fixture.componentInstance.placeholder.set('Ada Lovelace');
                await settle(fixture);
                await transition();
                // a placeholder keeps the label up, so that they do not overlap
                expect(top('text-field')).toBeLessThan(resting);
            });

            it(`floats the ${variant} label of a Select when it is focused or filled`, async () => {
                fixture.componentInstance.variant.set(variant);
                await settle(fixture);
                await transition();
                const resting = top('select-field');
                const combobox = q(fixture, '#select-field [role=combobox]');

                combobox.focus();
                await settle(fixture);
                await transition();
                expect(top('select-field')).toBeLessThan(resting);

                combobox.blur();
                await settle(fixture);
                await transition();
                expect(top('select-field')).toBeCloseTo(resting, 0);

                fixture.componentInstance.country.set('Italy');
                await settle(fixture);
                await transition();
                expect(q(fixture, '#select-field .p-select').classList).toContain('p-inputwrapper-filled');
                expect(top('select-field')).toBeLessThan(resting);
            });
        }

        it('keeps the ifta label at the top of the field, empty or filled, above the value', async () => {
            fixture.componentInstance.variant.set('ifta');
            await settle(fixture);
            await transition();
            const empty = top('text-field');
            const input = q<HTMLInputElement>(fixture, '#text-field input');
            type(input, 'Ada');
            await settle(fixture);
            await transition();
            expect(top('text-field')).toBeCloseTo(empty, 0);
            const labelBottom = q(fixture, '#text-field .p-formfield-label').getBoundingClientRect().bottom - input.getBoundingClientRect().top;
            expect(parseFloat(getComputedStyle(input).paddingTop)).toBeGreaterThanOrEqual(labelBottom - 1);
        });

        it('gives the label the invalid color while an error is shown', async () => {
            fixture.componentInstance.variant.set('over');
            await settle(fixture);
            const label = q(fixture, '#text-field .p-formfield-label');
            const normal = getComputedStyle(label).color;
            fixture.componentInstance.error.set('Enter your name.');
            await settle(fixture);
            await transition();
            expect(getComputedStyle(label).color).not.toBe(normal);
        });
    });

    describe('Translation', () => {
        let fixture: ComponentFixture<TranslatedCounterHost>;
        const limit = (id: string) =>
            (fixture.nativeElement as HTMLElement)
                .querySelector(`#${id}`)!
                .getAttribute('aria-describedby')!
                .split(' ')
                .map((token) => document.getElementById(token)?.textContent?.trim());
        const optional = () => (fixture.nativeElement as HTMLElement).querySelector('.p-formfield-optional')?.textContent!.trim();

        beforeEach(async () => {
            fixture = await create(TranslatedCounterHost);
            await settle(fixture);
        });

        it('uses the formField section of the translation and follows its changes', async () => {
            const config = TestBed.inject(Exhaustive);
            expect(optional()).toBe('(optional)');
            config.setTranslation({ formField: { optional: 'facultatif' } });
            await settle(fixture);
            expect(optional()).toBe('(facultatif)');
            config.setTranslation({ formField: { optional: 'optionnel', characterLimit: 'Jusqu’à {max} caractères' } });
            await settle(fixture);
            expect(optional()).toBe('(optionnel)');
            expect(limit('ten')).toContain('Jusqu’à 10 caractères');
        });

        it('prefers the section to the field keys of aria, and the labels input to both', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ aria: { fieldOptional: 'facultatif', characterLimit: 'Max {max}' }, formField: { optional: 'optionnel' } });
            await settle(fixture);
            expect(optional()).toBe('(optionnel)');
            expect(limit('ten')).toContain('Max 10');
            fixture.componentInstance.labels.set({ optional: 'libre' });
            await settle(fixture);
            expect(optional()).toBe('(libre)');
        });

        it('picks the plural form of the limit in English', () => {
            expect(limit('one')).toContain('Up to 1 character');
            expect(limit('ten')).toContain('Up to 10 characters');
        });

        it('picks the plural form of the limit for the locale', async () => {
            const config = TestBed.inject(Exhaustive);
            config.locale.set('pl');
            config.setTranslation({ formField: { characterLimit: '{max, plural, one {Maksymalnie # znak} few {Maksymalnie # znaki} many {Maksymalnie # znaków} other {Maksymalnie # znaku}}' } });
            await settle(fixture);
            expect(limit('one')).toContain('Maksymalnie 1 znak');
            expect(limit('ten')).toContain('Maksymalnie 10 znaków');
        });

        it('announces the characters remaining and over with their plural form', async () => {
            const input = q<HTMLInputElement>(fixture, '#one');
            const live = () => (fixture.nativeElement as HTMLElement).querySelector('.p-formfield-content > [aria-live=polite]')!.textContent!.trim();
            type(input, '');
            await wait(1100);
            await settle(fixture);
            expect(live()).toBe('1 character remaining');
            type(input, 'abc');
            await wait(1100);
            await settle(fixture);
            expect(live()).toBe('2 characters too many');
            fixture.componentInstance.labels.set({ charactersOver: '{over, plural, one {# caractère en trop} other {# caractères en trop}}' });
            type(input, 'ab');
            await wait(1100);
            await settle(fixture);
            expect(live()).toBe('1 caractère en trop');
        });
    });

    describe('Counter', () => {
        let fixture: ComponentFixture<CounterHost>;

        beforeEach(async () => {
            fixture = await create(CounterHost);
            await settle(fixture);
        });

        it('shows the length against the maxlength, hidden from screen readers', () => {
            const counter = q(fixture, '.p-formfield-counter');
            expect(counter.textContent!.trim()).toBe('3 / 10');
            expect(counter.getAttribute('aria-hidden')).toBe('true');
        });

        it('describes the limit to screen readers', () => {
            const input = q<HTMLInputElement>(fixture, 'input');
            const description = (fixture.nativeElement as HTMLElement).querySelector('[id$=_counter]') as HTMLElement;
            expect(description.textContent).toBe('Up to 10 characters');
            expect(tokens(input, 'aria-describedby')).toContain(description.id);
        });

        it('shows the length alone without a limit', () => {
            const counters = (fixture.nativeElement as HTMLElement).querySelectorAll('.p-formfield-counter');
            expect(counters[1].textContent!.trim()).toBe('0');
            expect(q(fixture, '#free').hasAttribute('aria-describedby')).toBe(false);
        });

        it('updates while typing and announces the characters remaining after a pause', async () => {
            const input = q<HTMLInputElement>(fixture, 'input');
            type(input, 'abcdef');
            await settle(fixture);
            expect(q(fixture, '.p-formfield-counter').textContent!.trim()).toBe('6 / 10');
            const live = q(fixture, '.p-formfield-content > [aria-live=polite]');
            expect(live.textContent!.trim()).toBe('');
            await wait(1100);
            await settle(fixture);
            expect(live.textContent!.trim()).toBe('4 characters remaining');
        });
    });
});

@Component({
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UIFormField, InputText, ReactiveFormsModule],
    template: `
        <p-form-field label="Start" showErrors="always">
            <input pInputText [formControl]="control" />
        </p-form-field>
    `
})
class DateErrorHost {
    control = new FormControl('', () => ({ mindate: { minDate: new Date('2026-12-09T23:00:00Z') } }));
}

describe('FormField date messages', () => {
    const message = async (providers: unknown[]) => {
        const fixture = await create(DateErrorHost, providers);
        return q(fixture, '.p-formfield-error').textContent!.trim();
    };

    it('formats the dates of the messages with the DateAdapter, in its zone and the locale of the application', async () => {
        expect(await message([provideLuxonDateAdapter({ zone: 'Europe/Paris' })])).toBe('Enter a date on or after 12/10/2026.');
        TestBed.resetTestingModule();
        expect(await message([provideNativeDateAdapter({ zone: 'utc' })])).toBe('Enter a date on or after 12/9/2026.');
        TestBed.resetTestingModule();
        expect(await message([provideNativeDateAdapter({ zone: 'utc' }), provideExhaustive({ locale: 'fr-FR' })])).toBe('Enter a date on or after 09/12/2026.');
    });

    it('formats the dates with a formatter given to interpolate', () => {
        expect(interpolate('{d}', { d: new Date(Date.UTC(2026, 11, 9, 23)) }, (date) => date.toISOString())).toBe('2026-12-09T23:00:00.000Z');
    });
});
