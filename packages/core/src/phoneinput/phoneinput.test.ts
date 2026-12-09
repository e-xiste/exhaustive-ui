import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import { FloatLabel } from '@exhaustive-ui/core/floatlabel';
import { PhoneInput } from './phoneinput';
import {
    PHONE_INPUT_COUNTRIES,
    phoneInputCountriesOfDialCode,
    phoneInputCountry,
    phoneInputDetectCountry,
    phoneInputFlag,
    phoneInputFormat,
    phoneInputFormatNational,
    phoneInputParse,
    phoneInputSplitDialCode,
    phoneInputStripTrunk,
    phoneInputValidate
} from './phoneinput.metadata';
import { libphonenumberValidator, phoneInputValidateNumber, phoneNumberValidator } from './phoneinput.validators';

@Component({
    standalone: true,
    imports: [PhoneInput, FormsModule],
    template: `<p-phone-input [(ngModel)]="phone" name="phone" defaultCountry="FR" [disabled]="disabled()" />`
})
class NgModelHost {
    phone = signal<string | null>('+33612345678');
    disabled = signal(false);
}

@Component({
    standalone: true,
    imports: [PhoneInput, ReactiveFormsModule],
    template: `<p-phone-input [formControl]="control" defaultCountry="US" />`
})
class ReactiveHost {
    control = new FormControl<string | null>(null, Validators.required);
}

@Component({
    standalone: true,
    imports: [PhoneInput, FormField],
    template: `<p-phone-input [formField]="f.phone" defaultCountry="GB" />`
})
class SignalFormsHost {
    model = signal<{ phone: string }>({ phone: '' });
    f = form(this.model, (p) => {
        required(p.phone);
    });
}

@Component({
    standalone: true,
    imports: [PhoneInput],
    template: `
        <p-phone-input defaultCountry="FR" [preferredCountries]="['FR', 'DE']">
            <ng-template #country let-country let-selected="selected">
                <span class="custom-country" [class.is-selected]="selected">{{ country.code }} {{ country.dialCode }}</span>
            </ng-template>
            <ng-template #selectedcountry let-country>
                <span class="custom-selected">{{ country.code }}</span>
            </ng-template>
        </p-phone-input>
    `
})
class TemplateHost {}

@Component({
    standalone: true,
    imports: [PhoneInput, FloatLabel],
    template: `
        <p-floatlabel variant="in">
            <p-phone-input inputId="fl-phone" defaultCountry="FR" />
            <label for="fl-phone">Phone</label>
        </p-floatlabel>
    `
})
class FloatLabelHost {}

describe('PhoneInput metadata', () => {
    it('should cover every country with a dial code, a name and lengths', () => {
        expect(PHONE_INPUT_COUNTRIES.length).toBeGreaterThan(240);
        for (const country of PHONE_INPUT_COUNTRIES) {
            expect(country.code).toMatch(/^[A-Z]{2}$/);
            expect(country.dialCode).toMatch(/^[1-9]\d{0,2}$/);
            expect(country.name.length).toBeGreaterThan(2);
            expect(country.minLength).toBeLessThanOrEqual(country.maxLength);
        }
        expect(new Set(PHONE_INPUT_COUNTRIES.map((c) => c.code)).size).toBe(PHONE_INPUT_COUNTRIES.length);
    });

    it('should have prefix free dial codes', () => {
        const codes = [...new Set(PHONE_INPUT_COUNTRIES.map((c) => c.dialCode))];
        for (const a of codes) {
            for (const b of codes) {
                if (a !== b) expect(b.startsWith(a)).toBe(false);
            }
        }
    });

    it('should have at least 40 countries with precise formats', () => {
        expect(PHONE_INPUT_COUNTRIES.filter((c) => c.formats?.length).length).toBeGreaterThanOrEqual(40);
    });

    it('should split the dial code and detect the country of a shared dial code', () => {
        expect(phoneInputSplitDialCode('33612345678')).toEqual({ dialCode: '33', rest: '612345678' });
        expect(phoneInputSplitDialCode('12015550123')).toEqual({ dialCode: '1', rest: '2015550123' });
        expect(phoneInputSplitDialCode('3')).toBeUndefined();
        expect(phoneInputDetectCountry('1', '4165550123')?.code).toBe('CA');
        expect(phoneInputDetectCountry('1', '8765550123')?.code).toBe('JM');
        expect(phoneInputDetectCountry('1', '2015550123')?.code).toBe('US');
        expect(phoneInputDetectCountry('7', '7012345678')?.code).toBe('KZ');
        expect(phoneInputDetectCountry('7', '9123456789')?.code).toBe('RU');
        expect(phoneInputDetectCountry('44', '7400123456', 'JE')?.code).toBe('JE');
        expect(phoneInputCountriesOfDialCode('44')[0].code).toBe('GB');
    });

    it('should strip the trunk prefix', () => {
        expect(phoneInputStripTrunk('0612345678', phoneInputCountry('FR'))).toEqual({ nationalNumber: '612345678', trunk: '0' });
        expect(phoneInputStripTrunk('612345678', phoneInputCountry('FR'))).toEqual({ nationalNumber: '612345678', trunk: '' });
        expect(phoneInputStripTrunk('0', phoneInputCountry('HU'))).toEqual({ nationalNumber: '', trunk: '0' });
        expect(phoneInputStripTrunk('06201234567', phoneInputCountry('HU')).nationalNumber).toBe('201234567');
        expect(phoneInputStripTrunk('89123456789', phoneInputCountry('RU')).nationalNumber).toBe('9123456789');
        expect(phoneInputStripTrunk('8001234567', phoneInputCountry('RU')).nationalNumber).toBe('8001234567');
        expect(phoneInputStripTrunk('0612345678', phoneInputCountry('IT')).nationalNumber).toBe('0612345678');
    });

    it('should format national numbers as they are typed', () => {
        const fr = phoneInputCountry('FR');
        expect(phoneInputFormatNational('6', fr)).toBe('6');
        expect(phoneInputFormatNational('612', fr)).toBe('6 12');
        expect(phoneInputFormatNational('612345678', fr, 'national', '0')).toBe('06 12 34 56 78');
        const us = phoneInputCountry('US');
        expect(phoneInputFormatNational('201', us, 'national')).toBe('(201');
        expect(phoneInputFormatNational('2015550123', us, 'national')).toBe('(201) 555-0123');
        expect(phoneInputFormatNational('2015550123', us, 'international')).toBe('201-555-0123');
        expect(phoneInputFormatNational('7400123456', phoneInputCountry('GB'), 'national', '0')).toBe('07400 123456');
        expect(phoneInputFormatNational('9123456789', phoneInputCountry('RU'), 'national', '8')).toBe('8 (912) 345-67-89');
        expect(phoneInputFormatNational('201234567', phoneInputCountry('HU'), 'national', '06')).toBe('06 20 123 4567');
        // Generic grouping for the countries without a format
        expect(phoneInputFormatNational('1234567', phoneInputCountry('AF'))).toBe('123 4567');
        // Digits beyond the pattern join its last group
        expect(phoneInputFormatNational('6123456789', fr)).toBe('6 12 34 56 789');
    });

    it('should parse and format numbers in the three formats', () => {
        expect(phoneInputParse('+33 6 12 34 56 78')).toMatchObject({ country: 'FR', dialCode: '33', nationalNumber: '612345678', e164: '+33612345678' });
        expect(phoneInputParse('06 12 34 56 78', 'FR')?.e164).toBe('+33612345678');
        expect(phoneInputParse('0033612345678')?.country).toBe('FR');
        expect(phoneInputParse('', 'FR')).toBeNull();
        expect(phoneInputParse('+999 123')?.e164).toBeUndefined();
        expect(phoneInputFormat('+33612345678', 'international')).toBe('+33 6 12 34 56 78');
        expect(phoneInputFormat('+33612345678', 'national')).toBe('06 12 34 56 78');
        expect(phoneInputFormat('(201) 555-0123', 'e164', 'US')).toBe('+12015550123');
        expect(phoneInputFormat('+12015550123', 'national')).toBe('1 (201) 555-0123');
    });

    it('should check the length and the leading digits', () => {
        expect(phoneInputValidate('+33612345678')).toEqual({ valid: true });
        expect(phoneInputValidate('+3361234567')).toEqual({ valid: false, reason: 'tooShort' });
        expect(phoneInputValidate('+336123456789')).toEqual({ valid: false, reason: 'tooLong' });
        expect(phoneInputValidate('+12015550123').valid).toBe(true);
        expect(phoneInputValidate('+11015550123')).toEqual({ valid: false, reason: 'invalid' });
        expect(phoneInputValidate('+999123456')).toEqual({ valid: false, reason: 'country' });
        expect(phoneInputValidate('')).toEqual({ valid: false, reason: 'empty' });
        expect(phoneInputValidate('612345678', 'FR').valid).toBe(true);
    });

    it('should make flag emojis from regional indicators', () => {
        expect(phoneInputFlag('fr')).toBe('\u{1F1EB}\u{1F1F7}');
    });

    it('should give an Angular validator', () => {
        const validator = phoneNumberValidator();
        expect(validator(new FormControl(''))).toBeNull();
        expect(validator(new FormControl('+33612345678'))).toBeNull();
        expect(validator(new FormControl('+3361'))).toEqual({ phoneNumber: { reason: 'tooShort', type: undefined } });
        expect(phoneNumberValidator({ country: 'FR' })(new FormControl('0612345678'))).toBeNull();
    });

    it('should validate with libphonenumber-js once it is loaded', async () => {
        const validator = libphonenumberValidator(() => import('libphonenumber-js/max'), { types: ['MOBILE'] });
        const mobile = phoneInputParse('+33612345678');
        const landline = phoneInputParse('+33123456789');
        expect(validator.validate(mobile!)).toBeUndefined();
        expect(phoneInputValidateNumber(mobile, validator).valid).toBe(true);
        await validator.load!();
        expect(validator.validate(mobile!)).toEqual({ valid: true, type: 'MOBILE' });
        expect(validator.validate(landline!)).toEqual({ valid: false, reason: 'invalid', type: 'FIXED_LINE' });
        // Unallocated but of a valid length: the built-in check accepts it, libphonenumber-js does not
        const unallocated = phoneInputParse('+33700000000');
        expect(phoneInputValidateNumber(unallocated).valid).toBe(true);
        expect(libphonenumberValidator(() => import('libphonenumber-js/max')).validate(unallocated!)).toBeUndefined();
        const full = libphonenumberValidator(() => import('libphonenumber-js/max'));
        await full.load!();
        expect(full.validate(unallocated!)?.valid).toBe(false);
        expect(libphonenumberValidator(() => import('libphonenumber-js/max'), { possibleOnly: true })).toBeTruthy();
    });
});

describe('PhoneInput', () => {
    let fixture: ComponentFixture<PhoneInput>;
    let component: PhoneInput;
    let host: HTMLElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PhoneInput, NgModelHost, ReactiveHost, SignalFormsHost, TemplateHost, FloatLabelHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(PhoneInput);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        document.body.appendChild(host);
        fixture.componentRef.setInput('defaultCountry', 'FR');
        fixture.detectChanges();
        await fixture.whenStable();
    });

    afterEach(() => {
        host.remove();
    });

    const render = async () => {
        await fixture.whenStable();
        fixture.detectChanges();
    };

    const input = (root: HTMLElement = host) => root.querySelector('input.p-phoneinput-input') as HTMLInputElement;
    const combobox = (root: HTMLElement = host) => root.querySelector('[role=combobox]') as HTMLElement;
    const live = (root: HTMLElement = host) => root.querySelector('.p-phoneinput > [aria-live]')!.textContent!.trim();

    /** Types like a user: the text replaces the selection, then an input event is dispatched. */
    const typeText = async (text: string, root: HTMLElement = host, inputType = 'insertText') => {
        const el = input(root);
        el.focus();
        const start = el.selectionStart ?? el.value.length;
        const end = el.selectionEnd ?? el.value.length;
        el.value = el.value.slice(0, start) + text + el.value.slice(end);
        el.setSelectionRange(start + text.length, start + text.length);
        el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType }));
        await render();
    };

    const setText = async (text: string, root: HTMLElement = host) => {
        const el = input(root);
        el.focus();
        el.value = text;
        el.setSelectionRange(text.length, text.length);
        el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
        await render();
    };

    const backspace = async () => {
        const el = input();
        const caret = el.selectionStart!;
        el.value = el.value.slice(0, caret - 1) + el.value.slice(caret);
        el.setSelectionRange(caret - 1, caret - 1);
        el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
        await render();
    };

    const paste = async (text: string) => {
        const el = input();
        el.focus();
        const data = new DataTransfer();
        data.setData('text', text);
        const event = new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true });
        el.dispatchEvent(event);
        await render();
        return event;
    };

    const openList = async (root: HTMLElement = host) => {
        combobox(root).click();
        await render();
        await new Promise((resolve) => setTimeout(resolve, 50));
        await render();
    };

    describe('Rendering', () => {
        it('should render a country Select and a tel input', () => {
            expect(host.classList).toContain('p-phoneinput');
            expect(host.querySelector('p-select.p-phoneinput-country-select')).toBeTruthy();
            const el = input();
            expect(el.type).toBe('tel');
            expect(el.getAttribute('inputmode')).toBe('tel');
            expect(el.getAttribute('autocomplete')).toBe('tel');
            expect(el.getAttribute('dir')).toBe('ltr');
            expect(el.classList).toContain('p-inputtext');
        });

        it('should show the flag and the dial code of the default country', async () => {
            await render();
            const selected = host.querySelector('.p-phoneinput-selected-country')!;
            expect(selected.querySelector('.p-phoneinput-flag')!.textContent).toBe(phoneInputFlag('FR'));
            expect(selected.querySelector('.p-phoneinput-dial-code')!.textContent).toBe('+33');
            expect(component.selectedCountry()?.code).toBe('FR');
        });

        it('should name the country combobox with the visible dial code', () => {
            expect(combobox().getAttribute('aria-label')).toBe('Country: France +33');
            expect(combobox().getAttribute('aria-haspopup')).toBe('listbox');
        });

        it('should name the number input when there is no label', async () => {
            expect(input().getAttribute('aria-label')).toBe('Phone number');
            fixture.componentRef.setInput('inputId', 'phone');
            await render();
            expect(input().id).toBe('phone');
            expect(input().hasAttribute('aria-label')).toBe(false);
            fixture.componentRef.setInput('ariaLabel', 'Mobile');
            await render();
            expect(input().getAttribute('aria-label')).toBe('Mobile');
        });

        it('should show the placeholder of the country Select without a country', async () => {
            fixture.componentRef.setInput('defaultCountry', undefined);
            await render();
            expect(combobox().textContent).toContain('🌐');
            expect(combobox().getAttribute('aria-label')).toBe('Country');
        });
    });

    describe('Country list', () => {
        it('should list every country with localized names', () => {
            expect(component.countries().length).toBe(PHONE_INPUT_COUNTRIES.length);
            fixture.componentRef.setInput('locale', 'fr');
            fixture.detectChanges();
            expect(component.countries().find((c) => c.code === 'DE')?.name).toBe('Allemagne');
            expect(component.selectedCountry()?.name).toBe('France');
            fixture.componentRef.setInput('locale', 'de');
            fixture.detectChanges();
            expect(component.selectedCountry()?.name).toBe('Frankreich');
        });

        it('should sort by name and put the preferred countries first', () => {
            fixture.componentRef.setInput('preferredCountries', ['us', 'FR']);
            fixture.detectChanges();
            const codes = component.countries().map((c) => c.code);
            expect(codes.slice(0, 2)).toEqual(['US', 'FR']);
            expect(component.countries()[0].preferred).toBe(true);
            const rest = component
                .countries()
                .slice(2)
                .map((c) => c.name);
            expect(rest).toEqual([...rest].sort(new Intl.Collator('en').compare));
            expect(component.lastPreferred()).toBe('FR');
        });

        it('should filter with onlyCountries and excludeCountries', () => {
            fixture.componentRef.setInput('onlyCountries', ['FR', 'BE', 'CH']);
            fixture.componentRef.setInput('excludeCountries', ['CH']);
            fixture.detectChanges();
            expect(component.countries().map((c) => c.code)).toEqual(['BE', 'FR']);
        });

        it('should ignore a default country that is not listed', () => {
            fixture.componentRef.setInput('onlyCountries', ['BE']);
            fixture.detectChanges();
            expect(component.selectedCountry()).toBeUndefined();
        });

        it('should open a searchable listbox with flags, names and dial codes', async () => {
            fixture.componentRef.setInput('preferredCountries', ['FR']);
            await render();
            await openList();
            const options = Array.from(host.querySelectorAll('[role=option]'));
            expect(options.length).toBe(PHONE_INPUT_COUNTRIES.length);
            expect(options[0].querySelector('.p-phoneinput-country-name')!.textContent).toBe('France');
            expect(options[0].querySelector('.p-phoneinput-flag')!.getAttribute('aria-hidden')).toBe('true');
            expect(options[0].querySelector('.p-phoneinput-country-last-preferred')).toBeTruthy();
            const filter = host.querySelector('.p-select-filter') as HTMLInputElement;
            expect(filter.getAttribute('aria-label')).toBe('Search a country');
            expect(host.querySelector('.p-phoneinput-overlay')).toBeTruthy();
        });

        it('should change the country picked in the list and keep the national number', async () => {
            const changes: string[] = [];
            const events: string[] = [];
            component.country.subscribe((code) => changes.push(code!));
            component.onCountryChange.subscribe((event) => events.push(`${event.source}:${event.country?.code}`));
            const values: (string | null)[] = [];
            component.registerOnChange((value: string | null) => values.push(value));
            await typeText('612345678');
            component.onCountrySelect({ originalEvent: new Event('click'), value: 'BE' });
            await render();
            expect(changes).toEqual(['BE']);
            expect(events).toEqual(['select:BE']);
            expect(values.at(-1)).toBe('+32612345678');
        });
    });

    describe('Typing', () => {
        it('should format as you type and emit E.164', async () => {
            const values: (string | null)[] = [];
            component.registerOnChange((value: string | null) => values.push(value));
            for (const digit of '0612345678') {
                await typeText(digit);
            }
            expect(input().value).toBe('06 12 34 56 78');
            expect(values.at(-1)).toBe('+33612345678');
            expect(component.valid()).toBe(true);
            expect(input().selectionStart).toBe(input().value.length);
        });

        it('should drop letters and keep the caret after the same digit', async () => {
            await setText('0612345678');
            const el = input();
            el.setSelectionRange(5, 5); // after "06 12"
            await typeText('x');
            expect(el.value).toBe('06 12 34 56 78');
            expect(el.selectionStart).toBe(5);
        });

        it('should insert a digit in the middle without moving the caret to the end', async () => {
            await setText('061234567');
            const el = input();
            el.setSelectionRange(2, 2); // after "06"
            await typeText('9');
            expect(el.value).toBe('06 91 23 45 67');
            expect(el.selectionStart).toBe(4);
        });

        it('should delete the digit before a separator with backspace', async () => {
            await setText('0612345678');
            const el = input();
            el.setSelectionRange(3, 3); // after "06 "
            await backspace();
            expect(el.value).toBe('01 23 45 67 8');
            expect(el.selectionStart).toBe(1);
        });

        it('should detect the country of a number typed with +', async () => {
            const events: string[] = [];
            component.onCountryChange.subscribe((event) => events.push(`${event.source}:${event.country?.code}`));
            await typeText('+');
            expect(input().value).toBe('+');
            await typeText('4');
            expect(input().value).toBe('+4');
            await typeText('9');
            expect(component.selectedCountry()?.code).toBe('DE');
            expect(input().value).toBe('');
            expect(events).toEqual(['input:DE']);
            expect(live()).toBe('Germany +49 selected');
            await typeText('15123456789');
            expect(input().value).toBe('151 23456789');
        });

        it('should follow the area code of a shared dial code', async () => {
            await setText('+1');
            expect(component.selectedCountry()?.code).toBe('US');
            await typeText('416');
            expect(component.selectedCountry()?.code).toBe('CA');
            await typeText('5550123');
            expect(input().value).toBe('(416) 555-0123');
            expect(component.number()?.e164).toBe('+14165550123');
        });

        it('should keep a country picked by the user for a shared dial code', async () => {
            component.onCountrySelect({ value: 'JE' });
            await render();
            await setText('7400123456');
            expect(component.selectedCountry()?.code).toBe('JE');
        });

        it('should cap the number at 15 digits', async () => {
            await setText('612345678901234567');
            expect(component.number()?.nationalNumber.length).toBe(13);
        });

        it('should emit onComplete once when the number reaches its full length', async () => {
            const completed: string[] = [];
            component.onComplete.subscribe((event) => completed.push(event.value));
            await setText('06123456');
            expect(completed).toEqual([]);
            await typeText('7');
            await typeText('8');
            expect(completed).toEqual(['+33612345678']);
            await typeText('9');
            expect(completed).toEqual(['+33612345678']);
        });

        it('should keep an unknown dial code as typed', async () => {
            const values: (string | null)[] = [];
            component.registerOnChange((value: string | null) => values.push(value));
            await setText('+999123');
            expect(input().value).toBe('+999123');
            expect(values.at(-1)).toBe('+999123');
            expect(component.validation()).toEqual({ valid: false, reason: 'country' });
        });

        it('should clear the value', async () => {
            const values: (string | null)[] = [];
            component.registerOnChange((value: string | null) => values.push(value));
            await setText('0612');
            await setText('');
            expect(values.at(-1)).toBeNull();
            await setText('0612');
            component.clear();
            await render();
            expect(input().value).toBe('');
            expect(values.at(-1)).toBeNull();
        });
    });

    describe('Paste', () => {
        it('should take the country of a pasted international number', async () => {
            const event = await paste('+44 20 7946 0958');
            expect(event.defaultPrevented).toBe(true);
            expect(component.selectedCountry()?.code).toBe('GB');
            expect(input().value).toBe('20 7946 0958');
            expect(component.number()?.e164).toBe('+442079460958');
        });

        it('should read the 00 international prefix', async () => {
            await paste('0049 151 23456789');
            expect(component.selectedCountry()?.code).toBe('DE');
        });

        it('should leave a national number to the browser', async () => {
            const event = await paste('06 12 34 56 78');
            expect(event.defaultPrevented).toBe(false);
        });
    });

    describe('Value formats', () => {
        it('should emit the international and national formats', async () => {
            const values: (string | null)[] = [];
            component.registerOnChange((value: string | null) => values.push(value));
            fixture.componentRef.setInput('valueFormat', 'international');
            await setText('0612345678');
            expect(values.at(-1)).toBe('+33 6 12 34 56 78');
            fixture.componentRef.setInput('valueFormat', 'national');
            await setText('0612345679');
            expect(values.at(-1)).toBe('06 12 34 56 79');
        });

        it('should write E.164, international and national values', async () => {
            component.writeValue('+12015550123');
            await render();
            expect(component.selectedCountry()?.code).toBe('US');
            expect(input().value).toBe('(201) 555-0123');
            component.writeValue('+49 151 23456789');
            await render();
            expect(component.selectedCountry()?.code).toBe('DE');
            expect(input().value).toBe('151 23456789');
            component.writeValue('0151 23456788');
            await render();
            expect(component.number()?.e164).toBe('+4915123456788');
            expect(input().value).toBe('151 23456788');
            component.writeValue(null);
            await render();
            expect(input().value).toBe('');
        });

        it('should emit onCountryChange with the value source', async () => {
            const events: string[] = [];
            component.onCountryChange.subscribe((event) => events.push(`${event.source}:${event.country?.code}`));
            component.writeValue('+34612345678');
            await render();
            expect(events).toEqual(['value:ES']);
        });
    });

    describe('Validation', () => {
        it('should expose the light validation', async () => {
            await setText('06123');
            expect(component.valid()).toBe(false);
            expect(component.validation().reason).toBe('tooShort');
            expect(component.validate(new FormControl('+33612'))).toEqual({ phoneNumber: { reason: 'tooShort', type: undefined } });
            expect(component.validate(new FormControl(''))).toBeNull();
            expect(component.validate(new FormControl('+33612345678'))).toBeNull();
        });

        it('should not validate when validateNumber is false', () => {
            fixture.componentRef.setInput('validateNumber', false);
            fixture.detectChanges();
            expect(component.validate(new FormControl('+33612'))).toBeNull();
        });

        it('should reject a country that is not listed', () => {
            fixture.componentRef.setInput('onlyCountries', ['FR']);
            fixture.detectChanges();
            expect(component.validate(new FormControl('+4915123456789'))).toEqual({ phoneNumber: { reason: 'country' } });
        });

        it('should announce an invalid number when the focus leaves', async () => {
            await setText('0612');
            input().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
            await render();
            expect(live()).toBe('The phone number is not valid');
        });

        it('should use a loaded validator', async () => {
            let loaded!: () => void;
            let ready = false;
            const validator = {
                load: () => new Promise<void>((resolve) => (loaded = resolve)).then(() => (ready = true)),
                validate: vi.fn(() => (ready ? { valid: false, reason: 'invalid' as const } : undefined))
            };
            let changes = 0;
            component.registerOnValidatorChange(() => changes++);
            fixture.componentRef.setInput('validator', validator);
            await render();
            await setText('0612345678');
            expect(component.valid()).toBe(true);
            loaded();
            await render();
            expect(changes).toBe(1);
            expect(component.valid()).toBe(false);
            expect(validator.validate).toHaveBeenCalled();
        });
    });

    describe('States', () => {
        it('should forward disabled, readonly, size, variant and invalid', async () => {
            fixture.componentRef.setInput('disabled', true);
            fixture.componentRef.setInput('size', 'small');
            fixture.componentRef.setInput('variant', 'filled');
            fixture.componentRef.setInput('invalid', true);
            await render();
            expect(input().disabled).toBe(true);
            expect(input().classList).toContain('p-inputfield-sm');
            expect(input().classList).toContain('p-variant-filled');
            expect(input().classList).toContain('p-invalid');
            expect(input().getAttribute('aria-invalid')).toBe('true');
            const select = host.querySelector('p-select')!;
            expect(select.classList).toContain('p-disabled');
            expect(select.classList).toContain('p-inputfield-sm');
            expect(select.classList).toContain('p-invalid');
            expect(host.classList).toContain('p-invalid');
            fixture.componentRef.setInput('disabled', false);
            fixture.componentRef.setInput('readonly', true);
            await render();
            expect(input().readOnly).toBe(true);
            await setText('0612');
            expect(component.digits()).toBe('');
        });

        it('should be fluid', async () => {
            fixture.componentRef.setInput('fluid', true);
            await render();
            expect(host.classList).toContain('p-phoneinput-fluid');
        });

        it('should track the focus', async () => {
            const focus = vi.fn();
            const blur = vi.fn();
            component.onFocus.subscribe(focus);
            component.onBlur.subscribe(blur);
            let touched = 0;
            component.registerOnTouched(() => touched++);
            input().dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
            await render();
            expect(host.classList).toContain('p-inputwrapper-focus');
            // Moving to the country Select stays inside
            input().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: combobox() }));
            expect(blur).not.toHaveBeenCalled();
            input().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
            await render();
            expect(focus).toHaveBeenCalledTimes(1);
            expect(blur).toHaveBeenCalledTimes(1);
            expect(touched).toBe(1);
            expect(host.classList).not.toContain('p-inputwrapper-focus');
        });

        it('should set the filled class and data-p', async () => {
            expect(host.classList).not.toContain('p-inputwrapper-filled');
            await setText('06');
            expect(host.classList).toContain('p-inputwrapper-filled');
            expect(host.getAttribute('data-p')).toContain('filled');
        });

        it('should replace the texts with labels', async () => {
            fixture.componentRef.setInput('labels', { countryLabel: 'Pays', numberLabel: 'Téléphone' });
            fixture.componentRef.setInput('locale', 'fr');
            await render();
            expect(combobox().getAttribute('aria-label')).toBe('Pays: France +33');
            expect(input().getAttribute('aria-label')).toBe('Téléphone');
        });

        it('should apply pass-through options and unstyled', async () => {
            fixture.componentRef.setInput('pt', { root: { 'data-test': 'root' }, pcInput: { root: { 'data-test': 'input' } }, dialCode: { 'data-test': 'dial' } });
            await render();
            expect(host.getAttribute('data-test')).toBe('root');
            expect(input().getAttribute('data-test')).toBe('input');
            expect(host.querySelector('.p-phoneinput-dial-code')!.getAttribute('data-test')).toBe('dial');
            fixture.componentRef.setInput('unstyled', true);
            await render();
            expect(host.classList).not.toContain('p-phoneinput');
        });
    });

    describe('Translation', () => {
        it('should use the phoneInput section of the translation and follow its changes', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ phoneInput: { countryLabel: 'Pays', numberLabel: 'Téléphone' } });
            await render();
            expect(combobox().getAttribute('aria-label')).toBe('Pays: France +33');
            expect(input().getAttribute('aria-label')).toBe('Téléphone');
            config.setTranslation({ phoneInput: { countryValue: '{0} : {1} ({2})', searchLabel: 'Chercher un pays' } });
            await render();
            expect(combobox().getAttribute('aria-label')).toBe('Pays : France (+33)');
            await openList();
            expect((host.querySelector('.p-select-filter') as HTMLInputElement).getAttribute('aria-label')).toBe('Chercher un pays');
        });

        it('should prefer the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ phoneInput: { countryLabel: 'Pays', numberLabel: 'Téléphone' } });
            fixture.componentRef.setInput('labels', { numberLabel: 'Mobile' });
            await render();
            expect(input().getAttribute('aria-label')).toBe('Mobile');
            expect(combobox().getAttribute('aria-label')).toBe('Pays: France +33');
        });

        it('should translate the announcement of the detected country', async () => {
            TestBed.inject(Exhaustive).setTranslation({ phoneInput: { countryDetectedMessage: '{0} sélectionné' } });
            await render();
            await typeText('+');
            await typeText('4');
            await typeText('9');
            expect(live()).toBe('Germany +49 sélectionné');
        });
    });

    describe('Forms', () => {
        it('should work with ngModel', async () => {
            const f = TestBed.createComponent(NgModelHost);
            document.body.appendChild(f.nativeElement);
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            const el: HTMLElement = f.nativeElement;
            expect(input(el).value).toBe('6 12 34 56 78');
            await setText('0698765432', el);
            await f.whenStable();
            expect(f.componentInstance.phone()).toBe('+33698765432');
            f.componentInstance.disabled.set(true);
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            expect(input(el).disabled).toBe(true);
            f.nativeElement.remove();
        });

        it('should work with reactive forms and add the phoneNumber error', async () => {
            const f = TestBed.createComponent(ReactiveHost);
            document.body.appendChild(f.nativeElement);
            f.detectChanges();
            await f.whenStable();
            const control = f.componentInstance.control;
            expect(control.errors).toEqual({ required: true });
            const el: HTMLElement = f.nativeElement;
            await setText('201555', el);
            expect(control.value).toBe('+1201555');
            expect(control.errors).toEqual({ phoneNumber: { reason: 'tooShort', type: undefined } });
            await setText('2015550123', el);
            expect(control.valid).toBe(true);
            control.setValue('+447400123456');
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            expect(input(el).value).toBe('7400 123456');
            control.reset();
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            expect(input(el).value).toBe('');
            f.nativeElement.remove();
        });

        it('should work with Signal Forms', async () => {
            const f = TestBed.createComponent(SignalFormsHost);
            document.body.appendChild(f.nativeElement);
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            const el: HTMLElement = f.nativeElement;
            const field = f.componentInstance.f.phone;
            expect(field().invalid()).toBe(true);
            await setText('07400', el);
            await f.whenStable();
            expect(f.componentInstance.model().phone).toBe('+447400');
            expect(
                field()
                    .errors()
                    .map((e) => e.kind)
            ).toEqual(['phoneNumber']);
            await setText('07400123456', el);
            await f.whenStable();
            expect(field().invalid()).toBe(false);
            f.componentInstance.model.set({ phone: '+33612345678' });
            await f.whenStable();
            f.detectChanges();
            expect(input(el).value).toBe('6 12 34 56 78');
            f.nativeElement.remove();
        });
    });

    describe('Templates and labels', () => {
        it('should render the country and selectedcountry templates', async () => {
            const f = TestBed.createComponent(TemplateHost);
            document.body.appendChild(f.nativeElement);
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            const el: HTMLElement = f.nativeElement;
            expect(el.querySelector('.custom-selected')!.textContent).toBe('FR');
            await openList(el);
            f.detectChanges();
            const custom = Array.from(el.querySelectorAll('.custom-country'));
            expect(custom[0].textContent).toBe('FR +33');
            expect(custom[0].classList).toContain('is-selected');
            expect(custom[1].textContent).toBe('DE +49');
            f.nativeElement.remove();
        });

        it('should work in a FloatLabel', async () => {
            const f = TestBed.createComponent(FloatLabelHost);
            document.body.appendChild(f.nativeElement);
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            const el: HTMLElement = f.nativeElement;
            expect(input(el).id).toBe('fl-phone');
            expect(el.querySelector('label')!.getAttribute('for')).toBe('fl-phone');
            expect(el.querySelector('.p-select.p-inputwrapper-filled')).toBeTruthy();
            f.nativeElement.remove();
        });
    });
});

describe('PhoneInput - locale (i18n)', () => {
    it('orders the countries with the locale of provideExhaustive, not the lang of the document', async () => {
        const lang = document.documentElement.lang;
        document.documentElement.lang = 'de';
        try {
            TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideExhaustive({ locale: 'sv' })] });
            const fixture = TestBed.createComponent(PhoneInput);
            fixture.componentRef.setInput('onlyCountries', ['AT', 'NO', 'ZA']);
            await fixture.whenStable();
            // Swedish: Norge, Sydafrika, Österrike (ö sorts after z)
            expect(fixture.componentInstance.countries().map((country) => country.code)).toEqual(['NO', 'ZA', 'AT']);
            expect(fixture.componentInstance.countries()[2].name).toBe('Österrike');
            // the own locale wins: German, Norwegen, Österreich, Südafrika
            fixture.componentRef.setInput('locale', 'de');
            await fixture.whenStable();
            expect(fixture.componentInstance.countries().map((country) => country.code)).toEqual(['NO', 'AT', 'ZA']);
        } finally {
            document.documentElement.lang = lang;
        }
    });
});
