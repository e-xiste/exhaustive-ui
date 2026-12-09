import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { DateAdapter, provideNativeDateAdapter } from '@exhaustive-ui/core/date';
import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import { DateTime } from 'luxon';
import type { AIAssistAdapter, AIAssistRequest, AIAssistSmartPasteRequest } from '@exhaustive-ui/core/types/aiassist';
import type { SmartPasteFillEvent } from '@exhaustive-ui/core/types/smartpastebutton';
import { Observable } from 'rxjs';
import { coerceFieldValue, humanizeName, parseLooseDate, parseLooseNumber, SMART_PASTE_INVALID, toIsoDate } from './smartpaste.utils';
import { SmartPasteButton, SmartPasteField } from './smartpastebutton';

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

const COUNTRIES = [
    { name: 'France', code: 'FR' },
    { name: 'Germany', code: 'DE' }
];

let clipboardDescriptor: PropertyDescriptor | undefined;
let clipboardMocked = false;

/** Replaces navigator.clipboard; restored in afterEach. */
function mockClipboard(readText: (() => Promise<string>) | null) {
    if (!clipboardMocked) {
        clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
        clipboardMocked = true;
    }
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: readText ? { readText: vi.fn(readText) } : undefined });
}

function restoreClipboard() {
    if (!clipboardMocked) {
        return;
    }
    if (clipboardDescriptor) {
        Object.defineProperty(navigator, 'clipboard', clipboardDescriptor);
    } else {
        delete (navigator as unknown as Record<string, unknown>)['clipboard'];
    }
    clipboardMocked = false;
}

@Component({
    standalone: true,
    imports: [SmartPasteButton, SmartPasteField, ReactiveFormsModule],
    template: `
        <form [formGroup]="group">
            <label for="name">Full name</label>
            <input id="name" formControlName="name" />
            <input formControlName="email" type="email" aria-label="Email address" />
            <label>Age <input formControlName="age" type="number" /></label>
            <input id="newsletter" type="checkbox" formControlName="newsletter" />
            <label for="newsletter">Subscribe to the newsletter</label>
            <label for="country">Country</label>
            <select id="country" formControlName="country">
                <option value="">Choose</option>
                <option value="FR">France</option>
                <option value="DE">Germany</option>
            </select>
            <label for="birth">Date of birth</label>
            <input id="birth" type="date" formControlName="birthDate" pSmartPasteField="The date of birth of the person, not the date of the message" />
            <div formGroupName="address">
                <label for="city">City</label>
                <input id="city" formControlName="city" />
            </div>
            <input formControlName="internal" aria-label="Internal" pSmartPasteField [smartPasteIgnore]="true" />
            <input formControlName="locked" aria-label="Locked" />
            <p-smart-paste-button [adapter]="adapter()" [overwrite]="overwrite()" [confirm]="confirm()" [clipboard]="clipboard()" (onFill)="fills.push($event)" (onError)="errors = errors + 1" />
        </form>
    `
})
class ReactiveHost {
    group = new FormGroup({
        name: new FormControl('', Validators.required),
        email: new FormControl(''),
        age: new FormControl<number | null>(null),
        newsletter: new FormControl(false),
        country: new FormControl(''),
        birthDate: new FormControl(''),
        address: new FormGroup({ city: new FormControl('') }),
        internal: new FormControl(''),
        locked: new FormControl({ value: '', disabled: true })
    });
    adapter = signal<AIAssistAdapter | null>(null);
    overwrite = signal(false);
    confirm = signal(false);
    clipboard = signal(true);
    fills: SmartPasteFillEvent[] = [];
    errors = 0;
    button = viewChild.required(SmartPasteButton);
}

@Component({
    standalone: true,
    imports: [SmartPasteButton, SmartPasteField, FormsModule],
    template: `
        <form>
            <label for="company">Company</label>
            <input id="company" name="company" [(ngModel)]="company" />
            <label for="plan">Plan</label>
            <input id="plan" name="plan" [(ngModel)]="plan" pSmartPasteField [smartPasteOptions]="plans" smartPasteOptionLabel="label" smartPasteOptionValue="id" />
            <p-smart-paste-button [adapter]="adapter" />
        </form>
    `
})
class TemplateHost {
    company = '';
    plan = '';
    plans = [
        { id: 'pro', label: 'Professional' },
        { id: 'free', label: 'Free' }
    ];
    adapter = fakeAIAssistAdapter({ latency: 0, chunkDelay: 0, respond: () => ({ company: 'Acme', plan: 'Professional' }) });
}

@Component({
    standalone: true,
    imports: [SmartPasteButton, FormField],
    template: `
        <form>
            <label for="sf-first">First name</label>
            <input id="sf-first" [formField]="f.firstName" />
            <label for="sf-seats">Seats</label>
            <input id="sf-seats" type="number" [formField]="f.seats" />
            <p-smart-paste-button [for]="f" [adapter]="adapter" />
        </form>
    `
})
class SignalFormsHost {
    model = signal({ firstName: '', seats: 0 });
    f = form(this.model, (path) => {
        required(path.firstName);
    });
    requests: AIAssistSmartPasteRequest[] = [];
    adapter = fakeAIAssistAdapter({
        latency: 0,
        chunkDelay: 0,
        respond: (request) => {
            this.requests.push(request as AIAssistSmartPasteRequest);
            return '```json\n{"firstName": "Grace", "seats": "12 seats"}\n```';
        }
    });
}

describe('SmartPasteButton', () => {
    let fixture: ComponentFixture<ReactiveHost>;
    let host: ReactiveHost;
    let requests: AIAssistSmartPasteRequest[];

    const answering = (answer: object | string) =>
        fakeAIAssistAdapter({
            latency: 0,
            chunkDelay: 0,
            respond: (request) => {
                requests.push(request as AIAssistSmartPasteRequest);
                return answer;
            }
        });

    beforeEach(async () => {
        requests = [];
        await TestBed.configureTestingModule({
            imports: [ReactiveHost, TemplateHost, SignalFormsHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        fixture = TestBed.createComponent(ReactiveHost);
        host = fixture.componentInstance;
        document.body.appendChild(fixture.nativeElement);
        await render();
    });

    afterEach(() => {
        restoreClipboard();
        fixture.destroy();
        fixture.nativeElement.remove();
    });

    async function render(f: ComponentFixture<any> = fixture) {
        f.detectChanges();
        await f.whenStable();
        f.detectChanges();
    }

    /**
     * Waits for the fake adapter to answer. It streams its answer over several timers, so a fixed
     * delay is not enough on a loaded machine: wait until no button of the fixture is busy anymore.
     */
    const settle = async (f: ComponentFixture<any> = fixture, ms = 10) => {
        const busy = () => f.debugElement.queryAll(By.directive(SmartPasteButton)).some((item) => (item.componentInstance as SmartPasteButton).busy());
        const deadline = Date.now() + 2000;

        await wait(ms);
        await render(f);
        while (busy() && Date.now() < deadline) {
            await wait(10);
            await render(f);
        }
    };

    const button = (root: HTMLElement = fixture.nativeElement) => root.querySelector('button') as HTMLButtonElement;
    const live = (root: HTMLElement = fixture.nativeElement) => root.querySelector('p-smart-paste-button [aria-live="polite"]')!.textContent!.trim();
    const dialog = () => fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    const value = (name: string) => host.group.get(name)!.value;

    describe('Rendering', () => {
        it('should render a button with its text and icon', () => {
            expect(fixture.nativeElement.querySelector('p-smart-paste-button').classList).toContain('p-smartpastebutton');
            expect(button().textContent).toContain('Smart paste');
            expect(button().querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
            expect(dialog().open).toBe(false);
        });

        it('should name an icon-only button by its text', async () => {
            const f = TestBed.createComponent(SmartPasteButton);
            f.componentRef.setInput('iconOnly', true);
            f.componentRef.setInput('labels', { label: 'Paste the contact' });
            await render(f);
            expect(button(f.nativeElement).getAttribute('aria-label')).toBe('Paste the contact');
            f.destroy();
        });
    });

    describe('Fields', () => {
        it('should describe the fields of the form from their controls and labels', () => {
            const fields = host.button().describeFields();
            expect(fields.map((field) => field.name)).toEqual(['name', 'email', 'age', 'newsletter', 'country', 'birthDate', 'address.city', 'locked']);
            const byName = Object.fromEntries(fields.map((field) => [field.name, field]));
            expect(byName['name']).toEqual({ name: 'name', label: 'Full name', type: 'string', required: true });
            expect(byName['email']).toEqual({ name: 'email', label: 'Email address', type: 'email' });
            expect(byName['age']).toEqual({ name: 'age', label: 'Age', type: 'number' });
            expect(byName['newsletter']).toEqual({ name: 'newsletter', label: 'Subscribe to the newsletter', type: 'boolean' });
            expect(byName['country'].options).toEqual([
                { label: 'France', value: 'FR' },
                { label: 'Germany', value: 'DE' }
            ]);
            expect(byName['birthDate']).toEqual({ name: 'birthDate', label: 'Date of birth', type: 'date', description: 'The date of birth of the person, not the date of the message' });
            expect(byName['address.city'].label).toBe('City');
        });
    });

    describe('Filling', () => {
        it('should read the clipboard, send the fields and fill the empty ones with converted values', async () => {
            mockClipboard(async () => 'Ada Lovelace, 36 years, ada@example.com, lives in London, France. Newsletter: yes. Born on 1815-12-10.');
            host.adapter.set(
                answering({
                    name: 'Ada Lovelace',
                    email: 'ada@example.com',
                    age: '36 years',
                    newsletter: 'yes',
                    country: 'france',
                    birthDate: 'December 10, 1815',
                    address: { city: 'London' },
                    unknown: 'x',
                    locked: 'nope'
                })
            );
            await render();
            button().click();
            await settle();
            expect(requests.length).toBe(1);
            expect(requests[0].task).toBe('smart-paste');
            expect(requests[0].text).toContain('Ada Lovelace');
            expect(requests[0].instructions).toContain('JSON object');
            expect(requests[0].context.fields.length).toBe(8);
            expect(requests[0].context.today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
            expect(value('name')).toBe('Ada Lovelace');
            expect(value('email')).toBe('ada@example.com');
            expect(value('age')).toBe(36);
            expect(value('newsletter')).toBe(true);
            expect(value('country')).toBe('FR');
            expect(value('birthDate')).toBe('1815-12-10');
            expect(value('address.city')).toBe('London');
            expect(value('locked')).toBe('');
            expect(host.group.get('name')!.dirty).toBe(true);
            const fill = host.fills[0];
            expect(fill.changes.map((change) => change.name)).toEqual(['name', 'email', 'age', 'newsletter', 'country', 'birthDate', 'address.city']);
            expect(fill.skipped).toEqual([
                { name: 'unknown', value: 'x', reason: 'unknown' },
                { name: 'locked', value: 'nope', reason: 'disabled' }
            ]);
            expect(live()).toBe('7 fields filled: Full name, Email address, Age, Subscribe to the newsletter, Country, Date of birth, City');
            const nameInput = fixture.nativeElement.querySelector('#name') as HTMLInputElement;
            expect(nameInput.value).toBe('Ada Lovelace');
            expect(nameInput.hasAttribute('data-p-smart-pasted')).toBe(true);
            nameInput.dispatchEvent(new Event('input'));
            expect(nameInput.hasAttribute('data-p-smart-pasted')).toBe(false);
        });

        it('should not overwrite filled fields unless allowed', async () => {
            host.group.patchValue({ name: 'Existing', newsletter: false });
            host.adapter.set(answering({ name: 'New name', newsletter: true, age: 'unknown' }));
            await render();
            host.button().fill('Some text');
            await settle();
            expect(value('name')).toBe('Existing');
            expect(value('newsletter')).toBe(true);
            expect(host.fills[0].skipped).toEqual([
                { name: 'name', value: 'New name', reason: 'filled' },
                { name: 'age', value: 'unknown', reason: 'invalid' }
            ]);
            host.overwrite.set(true);
            await render();
            host.button().fill('Some text');
            await settle();
            expect(value('name')).toBe('New name');
            expect(live()).toBe('1 field filled: Full name');
        });

        it('should announce when nothing could be filled', async () => {
            host.adapter.set(answering({}));
            await render();
            host.button().fill('Nothing useful');
            await settle();
            expect(live()).toBe('No field could be filled from this text');
        });

        it('should open a dialog to paste the text when the clipboard is refused', async () => {
            mockClipboard(() => Promise.reject(new DOMException('denied', 'NotAllowedError')));
            host.adapter.set(answering({ name: 'Grace Hopper' }));
            await render();
            button().click();
            await settle();
            expect(dialog().open).toBe(true);
            expect(dialog().getAttribute('aria-labelledby')).toBe(dialog().querySelector('h2')!.id);
            expect(dialog().querySelector('h2')!.textContent).toBe('Paste the text');
            const textarea = dialog().querySelector('textarea') as HTMLTextAreaElement;
            expect(document.activeElement).toBe(textarea);
            expect(textarea.getAttribute('aria-label')).toBe('Text to read');
            const fillButton = Array.from(dialog().querySelectorAll('button')).find((item) => item.textContent!.includes('Fill the form'))!;
            expect(fillButton.disabled).toBe(true);
            textarea.value = 'Grace Hopper';
            textarea.dispatchEvent(new Event('input'));
            await render();
            expect(fillButton.disabled).toBe(false);
            fillButton.click();
            // the close event of the dialog, then the answer
            await settle(fixture, 50);
            expect(dialog().open).toBe(false);
            expect(requests[0].text).toBe('Grace Hopper');
            expect(value('name')).toBe('Grace Hopper');
            expect(document.activeElement).toBe(button());
        });

        it('should open the dialog without the clipboard API or when clipboard is false', async () => {
            mockClipboard(null);
            button().click();
            await settle();
            expect(dialog().open).toBe(true);
            dialog().close();
            await render();
            mockClipboard(async () => 'text');
            host.clipboard.set(false);
            await render();
            button().click();
            await settle();
            expect(dialog().open).toBe(true);
            Array.from(dialog().querySelectorAll('button'))
                .find((item) => item.textContent!.includes('Cancel'))!
                .click();
            await render();
            expect(dialog().open).toBe(false);
        });

        it('should let the user check the values first', async () => {
            host.confirm.set(true);
            host.group.patchValue({ email: 'old@example.com' });
            host.adapter.set(answering({ name: 'Ada', age: 36, email: 'new@example.com', country: 'Germany' }));
            host.overwrite.set(true);
            await render();
            host.button().fill('text');
            await settle();
            expect(dialog().open).toBe(true);
            expect(dialog().querySelector('h2')!.textContent).toBe('Check the values');
            const items = Array.from(dialog().querySelectorAll('li'));
            expect(items.map((item) => Array.from(item.querySelectorAll('label > span'), (span) => span.textContent!.trim()).join(' | '))).toEqual([
                'Full name | Ada',
                'Age | 36',
                'Email address | new@example.com (instead of old@example.com)',
                'Country | Germany'
            ]);
            expect(value('name')).toBe('');
            (items[2].querySelector('input') as HTMLInputElement).click();
            await render();
            Array.from(dialog().querySelectorAll('button'))
                .find((item) => item.textContent!.includes('Apply'))!
                .click();
            await settle();
            expect(value('name')).toBe('Ada');
            expect(value('age')).toBe(36);
            expect(value('email')).toBe('old@example.com');
            expect(host.fills[0].skipped).toEqual([{ name: 'email', value: 'new@example.com', reason: 'unchecked' }]);
        });

        it('should show an error with a retry', async () => {
            let calls = 0;
            host.adapter.set({
                complete: () => {
                    calls++;
                    return calls === 1 ? Promise.reject(new Error('down')) : { name: 'Retried' };
                }
            });
            await render();
            host.button().fill('text');
            await settle();
            expect(host.errors).toBe(1);
            const error = fixture.nativeElement.querySelector('.p-smartpastebutton-error-message') as HTMLElement;
            expect(error.textContent).toContain('The form could not be filled.');
            expect(live()).toBe('The form could not be filled.');
            (error.querySelector('button') as HTMLButtonElement).click();
            await settle();
            expect(calls).toBe(2);
            expect(value('name')).toBe('Retried');
            expect(fixture.nativeElement.querySelector('.p-smartpastebutton-error-message')).toBeNull();
        });

        it('should fail on an answer that is not JSON, and without adapter', async () => {
            host.button().fill('text');
            await settle();
            expect(live()).toBe('No AI adapter is configured.');
            host.adapter.set(answering('Sorry, I cannot help.'));
            await render();
            host.button().fill('text');
            await settle();
            expect(live()).toBe('The form could not be filled.');
            expect(host.errors).toBe(2);
        });

        it('should stop the request with the button', async () => {
            let signal: AbortSignal | null = null;
            host.adapter.set({ complete: (request: AIAssistRequest) => ((signal = request.signal), new Observable<string>(() => undefined)) });
            await render();
            host.button().fill('text');
            await render();
            expect(button().textContent).toContain('Stop');
            button().click();
            await render();
            expect(signal!.aborted).toBe(true);
            expect(button().textContent).toContain('Smart paste');
            expect(live()).toBe('Smart paste stopped');
        });
    });

    describe('Translation', () => {
        const fillWith = async (answer: object) => {
            host.adapter.set(answering(answer));
            await render();
            host.button().fill('Some text');
            await settle();
        };

        it('should use the smartPasteButton section of the translation and follow its changes', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ smartPasteButton: { label: 'Collage intelligent' } });
            await render();
            expect(button().textContent).toContain('Collage intelligent');
            config.setTranslation({ smartPasteButton: { label: 'Coller et remplir' } });
            await render();
            expect(button().textContent).toContain('Coller et remplir');
        });

        it('should prefer the section to the legacy aria texts, and the labels input to both', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ aria: { smartPaste: 'Coller' } });
            await render();
            expect(button().textContent).toContain('Coller');
            config.setTranslation({ smartPasteButton: { label: 'Collage intelligent' } });
            await render();
            expect(button().textContent).toContain('Collage intelligent');
            const f = TestBed.createComponent(SmartPasteButton);
            f.componentRef.setInput('labels', { label: 'Remplir' });
            await render(f);
            expect(button(f.nativeElement).textContent).toContain('Remplir');
            f.destroy();
        });

        it('should announce the filled fields with the plural form of their number', async () => {
            await fillWith({ name: 'Ada' });
            expect(live()).toBe('1 field filled: Full name');
            host.group.reset();
            await fillWith({ name: 'Ada', email: 'ada@example.com' });
            expect(live()).toBe('2 fields filled: Full name, Email address');
        });

        it('should announce the filled fields with the plural rules of the locale', async () => {
            const config = TestBed.inject(Exhaustive);
            config.locale.set('fr');
            config.setTranslation({ smartPasteButton: { filled: '{count, plural, one {# champ rempli : {fields}} other {# champs remplis : {fields}}}' } });
            await fillWith({ name: 'Ada' });
            expect(live()).toBe('1 champ rempli : Full name');
            host.group.reset();
            await fillWith({ name: 'Ada', email: 'ada@example.com' });
            expect(live()).toBe('2 champs remplis : Full name, Email address');
        });

        it('should keep the positional placeholders and the filledOne text', async () => {
            TestBed.inject(Exhaustive).setTranslation({ aria: { smartPasteFilled: '{0} champs remplis : {1}' } });
            await fillWith({ name: 'Ada', email: 'ada@example.com' });
            expect(live()).toBe('2 champs remplis : Full name, Email address');
            const f = TestBed.createComponent(SmartPasteButton);
            f.componentRef.setInput('labels', { filledOne: 'Un champ : {0}' });
            await render(f);
            expect((f.componentInstance as any).filledMessage(['Nom'])).toBe('Un champ : Nom');
            f.destroy();
        });

        it('should show the dates in the locale of the configuration, then in the lang of the document', async () => {
            const date = new Date(2024, 0, 31);
            const display = () => (host.button() as any).display(date) as string;
            const lang = document.documentElement.lang;
            try {
                document.documentElement.lang = 'de';
                expect(display()).toBe(date.toLocaleDateString('de'));
                TestBed.inject(Exhaustive).locale.set('fr');
                expect(display()).toBe(date.toLocaleDateString('fr'));
            } finally {
                document.documentElement.lang = lang;
            }
        });

        it('should translate the dialog, the yes and no values and the replacement text', async () => {
            TestBed.inject(Exhaustive).setTranslation({
                smartPasteButton: { pasteTitle: 'Collez le texte', pasteDescription: 'Collez-le ici.', pasteInput: 'Texte à lire', fill: 'Remplir', cancel: 'Annuler', yes: 'Oui', no: 'Non', replaces: '{0} (au lieu de {1})' }
            });
            await render();
            const component = host.button() as any;
            expect(component.display(true)).toBe('Oui');
            expect(component.display(false)).toBe('Non');
            expect(component.labelOf('replaces')).toBe('{0} (au lieu de {1})');
            component.dialogMode.set('paste');
            await render();
            const text = dialog().textContent!;
            expect(text).toContain('Collez le texte');
            expect(text).toContain('Collez-le ici.');
            expect(text).toContain('Remplir');
            expect(text).toContain('Annuler');
            expect(dialog().querySelector('textarea')!.getAttribute('aria-label')).toBe('Texte à lire');
        });
    });

    describe('Forms', () => {
        it('should fill a template-driven form and its bound properties', async () => {
            const f = TestBed.createComponent(TemplateHost);
            await render(f);
            await wait();
            const paste = f.debugElement.query((element) => element.componentInstance instanceof SmartPasteButton).componentInstance as SmartPasteButton;
            const fields = paste.describeFields();
            expect(fields).toEqual([
                { name: 'company', label: 'Company', type: 'string' },
                {
                    name: 'plan',
                    label: 'Plan',
                    type: 'string',
                    options: [
                        { label: 'Professional', value: 'pro' },
                        { label: 'Free', value: 'free' }
                    ]
                }
            ]);
            paste.fill('Acme wants the Professional plan');
            await settle(f);
            await settle(f);
            expect(f.componentInstance.company).toBe('Acme');
            expect(f.componentInstance.plan).toBe('pro');
            expect((f.nativeElement.querySelector('#company') as HTMLInputElement).value).toBe('Acme');
            f.destroy();
        });

        it('should fill a Signal Forms form', async () => {
            const f = TestBed.createComponent(SignalFormsHost);
            await render(f);
            const paste = f.debugElement.query((element) => element.componentInstance instanceof SmartPasteButton).componentInstance as SmartPasteButton;
            expect(paste.describeFields()).toEqual([
                { name: 'firstName', label: 'First name', type: 'string', required: true },
                { name: 'seats', label: 'Seats', type: 'number' }
            ]);
            paste.fill('Grace wants 12 seats');
            await settle(f);
            expect(f.componentInstance.model()).toEqual({ firstName: 'Grace', seats: 12 });
            expect(f.componentInstance.f.firstName().dirty()).toBe(true);
            expect((f.nativeElement.querySelector('#sf-first') as HTMLInputElement).value).toBe('Grace');
            f.destroy();
        });
    });

    describe('Pass through and unstyled', () => {
        it('should apply pass-through attributes', async () => {
            const f = TestBed.createComponent(SmartPasteButton);
            f.componentRef.setInput('pt', { root: { 'data-test': 'root' }, pcButton: { root: { 'data-test': 'button' } } });
            await render(f);
            expect(f.nativeElement.getAttribute('data-test')).toBe('root');
            expect(f.nativeElement.querySelector('[data-test="button"]')).not.toBeNull();
            f.destroy();
        });

        it('should render without classes when unstyled', async () => {
            const f = TestBed.createComponent(SmartPasteButton);
            f.componentRef.setInput('unstyled', true);
            await render(f);
            expect(f.nativeElement.classList).not.toContain('p-smartpastebutton');
            f.destroy();
        });
    });

    describe('Helpers', () => {
        it('should read numbers written in many ways', () => {
            expect(parseLooseNumber('1,234.5')).toBe(1234.5);
            expect(parseLooseNumber('1.234,5')).toBe(1234.5);
            expect(parseLooseNumber('12,5')).toBe(12.5);
            expect(parseLooseNumber('1,234')).toBe(1234);
            expect(parseLooseNumber('$ 30')).toBe(30);
            expect(parseLooseNumber('1 000 000')).toBe(1000000);
            expect(parseLooseNumber('none')).toBeNull();
            expect(parseLooseNumber(7)).toBe(7);
            expect(parseLooseNumber('36 years')).toBe(36);
            expect(parseLooseNumber('-4.5 degrees')).toBe(-4.5);
            expect(parseLooseNumber('1 234,50 €')).toBe(1234.5);
        });

        it('should read dates', () => {
            expect(toIsoDate(parseLooseDate('2024-02-29')!)).toBe('2024-02-29');
            expect(parseLooseDate('2023-02-30')).toBeNull();
            expect(toIsoDate(parseLooseDate('March 3, 1990')!)).toBe('1990-03-03');
            expect(parseLooseDate('soon')).toBeNull();
        });

        it('should convert values to the type of a field', () => {
            expect(coerceFieldValue('no', { name: 'a', type: 'boolean' }, false)).toBe(false);
            expect(coerceFieldValue('maybe', { name: 'a', type: 'boolean' }, false)).toBe(SMART_PASTE_INVALID);
            expect(coerceFieldValue('a, b', { name: 'a', type: 'array' }, [])).toEqual(['a', 'b']);
            expect(coerceFieldValue(['FR', 'Germany', 'Spain'], { name: 'a', type: 'string', multiple: true, options: COUNTRIES.map((c) => ({ label: c.name, value: c.code })) }, [])).toEqual(['FR', 'DE']);
            expect(coerceFieldValue('2020-01-05', { name: 'a', type: 'date' }, null)).toEqual(new Date(2020, 0, 5));
            expect(coerceFieldValue('2020-01-05', { name: 'a', type: 'date' }, '', 'string')).toBe('2020-01-05');
            expect(coerceFieldValue({ nested: true }, { name: 'a', type: 'string' }, '')).toBe(SMART_PASTE_INVALID);
            expect(coerceFieldValue('  ', { name: 'a', type: 'string' }, '')).toBe(SMART_PASTE_INVALID);
            expect(coerceFieldValue(42, { name: 'a', type: 'string' }, '')).toBe('42');
        });

        it('should make a label from a name', () => {
            expect(humanizeName('firstName')).toBe('First name');
            expect(humanizeName('address.postal_code')).toBe('Postal code');
        });
    });
});

@Component({
    standalone: true,
    imports: [SmartPasteButton, ReactiveFormsModule],
    template: `
        <form [formGroup]="group">
            <input formControlName="title" aria-label="Title" />
            <p-smart-paste-button [adapter]="adapter()" [fields]="{ due: { type: 'date', label: 'Due date' } }" />
        </form>
    `
})
class DatesHost {
    group = new FormGroup({ title: new FormControl(''), due: new FormControl<unknown>(null) });
    adapter = signal<AIAssistAdapter | null>(null);
    button = viewChild.required(SmartPasteButton);
}

describe('SmartPasteButton dates and time zones', () => {
    async function fill(providers: any[], answer: object, due: unknown = null) {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({ imports: [DatesHost], providers: [provideZonelessChangeDetection(), ...providers] }).compileComponents();
        const fixture = TestBed.createComponent(DatesHost);
        const host = fixture.componentInstance;
        host.group.controls.due.setValue(due);
        const requests: AIAssistSmartPasteRequest[] = [];
        host.adapter.set(
            fakeAIAssistAdapter({
                latency: 0,
                chunkDelay: 0,
                respond: (request) => {
                    requests.push(request as AIAssistSmartPasteRequest);
                    return answer;
                }
            })
        );
        fixture.detectChanges();
        await fixture.whenStable();
        host.button().fill('Some text');
        for (let i = 0; i < 50 && host.button().busy(); i++) {
            await wait(10);
            fixture.detectChanges();
        }
        fixture.detectChanges();
        return { value: host.group.controls.due.value, today: requests[0]?.context?.today, button: host.button() as any };
    }

    it('fills a Date with the default adapter', async () => {
        const { value, today } = await fill([], { title: 'x', due: '2026-12-10' });
        expect(value).toEqual(new Date(2026, 11, 10));
        const now = new Date();
        expect(today).toBe(toIsoDate(now));
    });

    it('fills midnight in Paris, as the Luxon adapter serializes it', async () => {
        const { value, today, button } = await fill([provideLuxonDateAdapter({ zone: 'Europe/Paris' })], { title: 'x', due: '2026-12-10' });
        expect(value).toBe('2026-12-09T23:00:00.000Z');
        expect(today).toBe(DateTime.now().setZone('Europe/Paris').toISODate());
        expect(button.display(value, undefined, true)).toBe('12/10/2026');
        // A field holding a DateTime is a date field
        const replaced = await fill([provideLuxonDateAdapter({ zone: 'Europe/Paris', valueType: 'datetime' })], { title: 'x', due: '2026-03-29' });
        expect(DateTime.isDateTime(replaced.value) && (replaced.value as DateTime).toISO()).toBe('2026-03-29T00:00:00.000+01:00');
    });

    it('fills midnight in UTC with the native adapter in UTC', async () => {
        const { value, today, button } = await fill([provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })], { title: 'x', due: '2026-12-10' });
        expect(value).toBe('2026-12-10T00:00:00.000Z');
        expect(today).toBe(new Date().toISOString().slice(0, 10));
        expect(button.display('2026-12-09T23:00:00.000Z', undefined, true)).toBe('12/9/2026');
        expect(TestBed.inject(DateAdapter).zone).toBe('utc');
    });
});
