import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    effect,
    ElementRef,
    forwardRef,
    inject,
    input,
    model,
    NgModule,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { AbstractControl, FormsModule, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';
import { SharedModule } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { BaseInput } from '@exhaustive-ui/core/baseinput';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { Select, SelectChangeEvent } from '@exhaustive-ui/core/select';
import type {
    PhoneInputCompleteEvent,
    PhoneInputCountry,
    PhoneInputCountryChangeEvent,
    PhoneInputCountryData,
    PhoneInputCountryTemplateContext,
    PhoneInputLabels,
    PhoneInputNumber,
    PhoneInputPassThrough,
    PhoneInputValidationResult,
    PhoneInputValidator,
    PhoneInputValueFormat
} from '@exhaustive-ui/core/types/phoneinput';
import {
    PHONE_INPUT_COUNTRIES,
    phoneInputCountriesOfDialCode,
    phoneInputCountry,
    phoneInputDetectCountry,
    phoneInputDigits,
    phoneInputFlag,
    phoneInputFormatNational,
    phoneInputFormatNumber,
    phoneInputParse,
    phoneInputSplitDialCode,
    phoneInputStripTrunk
} from './phoneinput.metadata';
import { phoneInputValidateNumber } from './phoneinput.validators';
import { PhoneInputStyle } from './style/phoneinputstyle';
import { getSortCollator } from '@exhaustive-ui/core/utils';

export const PHONEINPUT_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => PhoneInput),
    multi: true
};

export const PHONEINPUT_VALIDATOR: any = {
    provide: NG_VALIDATORS,
    useExisting: forwardRef(() => PhoneInput),
    multi: true
};

/**
 * Default texts of PhoneInput.
 * @group Constants
 */
export const PHONEINPUT_DEFAULT_LABELS: PhoneInputLabels = {
    countryLabel: 'Country',
    countryValue: '{0}: {1} {2}',
    searchLabel: 'Search a country',
    emptyMessage: 'No country found',
    noCountry: '🌐',
    numberLabel: 'Phone number',
    countryDetectedMessage: '{0} selected',
    invalidMessage: 'The phone number is not valid'
};

/** E.164 numbers have at most 15 digits, the dial code included. */
const MAX_E164_DIGITS = 15;

const toCodes = (codes: readonly string[] | null | undefined): string[] | undefined => (codes ? codes.map((code) => code.toUpperCase()) : undefined);

const toTabindex = (value: unknown): number | undefined => {
    if (value === null || value === undefined || value === '') return undefined;
    const number = numberAttribute(value, NaN);
    return isNaN(number) ? undefined : number;
};

/**
 * PhoneInput enters an international phone number: a searchable list of countries with their flag and dial code, and a number input formatted as you type. The value is an E.164 string by default, and the built-in metadata checks the length and the leading digits of the number.
 * @group Components
 */
@Component({
    selector: 'p-phone-input, p-phoneinput',
    standalone: true,
    imports: [NgTemplateOutlet, FormsModule, SharedModule, BindModule, Select, InputText],
    template: `
        <p-select
            [options]="countries()"
            optionLabel="name"
            optionValue="code"
            [ngModel]="$country()"
            [ngModelOptions]="{ standalone: true }"
            (onChange)="onCountrySelect($event)"
            [filter]="filter()"
            [filterFields]="filterFields"
            [resetFilterOnHide]="true"
            [ariaFilterLabel]="labelOf('searchLabel')"
            [emptyFilterMessage]="labelOf('emptyMessage')"
            [emptyMessage]="labelOf('emptyMessage')"
            [ariaLabel]="countryAriaLabel()"
            [placeholder]="labelOf('noCountry')"
            [disabled]="$disabled()"
            [readonly]="readonly()"
            [size]="size()"
            [variant]="$variant()"
            [invalid]="$invalid()"
            [appendTo]="appendTo()"
            [scrollHeight]="scrollHeight()"
            [panelStyleClass]="cx('overlay')"
            [class]="cx('pcCountrySelect')"
            [pt]="ptm('pcCountrySelect')"
            [unstyled]="unstyled()"
        >
            <ng-template #selectedItem let-option>
                @if (option) {
                    @if (selectedCountryTemplate()) {
                        <ng-container *ngTemplateOutlet="selectedCountryTemplate()!; context: { $implicit: option, selected: true }" />
                    } @else {
                        <span [class]="cx('selectedCountry')" [pBind]="ptm('selectedCountry')">
                            <span [class]="cx('flag')" aria-hidden="true" [pBind]="ptm('flag')">{{ option.flag }}</span>
                            <span [class]="cx('dialCode')" dir="ltr" [pBind]="ptm('dialCode')">{{ option.dialCode }}</span>
                        </span>
                    }
                }
            </ng-template>
            <ng-template #item let-option>
                @if (countryTemplate()) {
                    <ng-container *ngTemplateOutlet="countryTemplate()!; context: { $implicit: option, selected: option.code === $country() }" />
                } @else {
                    <span [class]="cx('country', { lastPreferred: option.code === lastPreferred() })" [pBind]="ptm('country')">
                        <span [class]="cx('flag')" aria-hidden="true" [pBind]="ptm('flag')">{{ option.flag }}</span>
                        <span [class]="cx('countryName')" [pBind]="ptm('countryName')">{{ option.name }}</span>
                        <span [class]="cx('dialCode')" dir="ltr" [pBind]="ptm('dialCode')">{{ option.dialCode }}</span>
                    </span>
                }
            </ng-template>
        </p-select>
        <input
            #input
            pInputText
            type="tel"
            inputmode="tel"
            dir="ltr"
            [class]="cx('input')"
            [attr.id]="inputId()"
            [attr.name]="name()"
            [attr.autocomplete]="autocomplete()"
            [attr.placeholder]="placeholder()"
            [attr.tabindex]="tabindex()"
            [value]="displayText()"
            [disabled]="$disabled()"
            [readOnly]="readonly()"
            [attr.aria-label]="inputAriaLabel()"
            [attr.aria-labelledby]="ariaLabelledBy()"
            [attr.aria-describedby]="ariaDescribedBy()"
            [attr.aria-invalid]="$invalid() || undefined"
            [attr.aria-required]="required() || undefined"
            [pSize]="size()"
            [variant]="$variant()"
            [invalid]="$invalid()"
            [pInputTextPT]="ptm('pcInput')"
            [pInputTextUnstyled]="unstyled()"
            (input)="onInput($event)"
            (paste)="onPaste($event)"
        />
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
    `,
    providers: [PHONEINPUT_VALUE_ACCESSOR, PHONEINPUT_VALIDATOR, PhoneInputStyle, { provide: PARENT_INSTANCE, useExisting: PhoneInput }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        '[attr.data-p-invalid]': '$invalid()',
        '(focusin)': 'onFocusIn($event)',
        '(focusout)': 'onFocusOut($event)'
    },
    hostDirectives: [Bind]
})
export class PhoneInput extends BaseInput<PhoneInputPassThrough> implements Validator {
    componentName = 'PhoneInput';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(PhoneInputStyle);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // The full validator is loaded in the browser only; the built-in check is used until then and on the server.
        effect(() => {
            const validator = this.validator();
            if (!validator?.load || !isPlatformBrowser(this.platformId)) return;
            validator
                .load()
                .then(() => {
                    if (this.validator() !== validator) return;
                    this.validatorVersion.update((version) => version + 1);
                    this.onValidatorChange();
                })
                .catch(() => {
                    // The built-in check stays in use when the validator cannot be loaded.
                });
        });
    }

    /******************** Inputs ********************/

    /**
     * ISO 3166-1 alpha-2 code of the selected country, such as `FR`. Two-way bindable; it also changes when the number typed, pasted or written starts with another dial code.
     * @group Props
     */
    readonly country = model<string | undefined>();
    /**
     * Country selected while the country input is not set, such as `US`.
     * @group Props
     */
    readonly defaultCountry = input<string | undefined>();
    /**
     * ISO codes of the countries listed first, in this order.
     * @group Props
     */
    readonly preferredCountries = input<string[] | undefined>();
    /**
     * ISO codes of the only countries to list.
     * @group Props
     */
    readonly onlyCountries = input<string[] | undefined>();
    /**
     * ISO codes of the countries not to list.
     * @group Props
     */
    readonly excludeCountries = input<string[] | undefined>();
    /**
     * Format of the value: `e164` (+33612345678), `international` (+33 6 12 34 56 78) or `national` (06 12 34 56 78).
     * @defaultValue 'e164'
     * @group Props
     */
    readonly valueFormat = input<PhoneInputValueFormat>('e164');
    /**
     * Locale of the names of the countries, given by Intl.DisplayNames. Defaults to the lang attribute of the document, then English.
     * @group Props
     */
    readonly locale = input<string | undefined>();
    /**
     * Whether the list of countries has a search field.
     * @defaultValue true
     * @group Props
     */
    readonly filter = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * A validation strategy that replaces the built-in length and prefix check once it is loaded, such as `libphonenumberValidator(() => import('libphonenumber-js/max'))`.
     * @group Props
     */
    readonly validator = input<PhoneInputValidator | undefined>();
    /**
     * Whether the component adds a `phoneNumber` error to its form control when the number is not valid. An empty value is left to `required`.
     * @defaultValue true
     * @group Props
     */
    readonly validateNumber = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Placeholder of the number input.
     * @group Props
     */
    readonly placeholder = input<string | undefined>();
    /**
     * Autocomplete attribute of the number input.
     * @defaultValue 'tel'
     * @group Props
     */
    readonly autocomplete = input<string>('tel');
    /**
     * When present, the number and the country can be read but not changed.
     * @defaultValue false
     * @group Props
     */
    readonly readonly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Identifier of the number input, for a label element.
     * @group Props
     */
    readonly inputId = input<string | undefined>();
    /**
     * Index of the number input in the tab order.
     * @group Props
     */
    readonly tabindex = input<number | undefined, unknown>(undefined, { transform: toTabindex });
    /**
     * Accessible name of the number input.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the number input.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Identifiers of the elements that describe the number input, such as an error message.
     * @group Props
     */
    readonly ariaDescribedBy = input<string | undefined>();
    /**
     * Target element to attach the list of countries to, `'body'` or `'self'`.
     * @group Props
     */
    readonly appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
    /**
     * Height of the list of countries before it scrolls.
     * @defaultValue '16rem'
     * @group Props
     */
    readonly scrollHeight = input<string>('16rem');
    /**
     * Texts of the component, merged with the `phoneInput` section of the translation and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<PhoneInputLabels> | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the selected country changes, picked in the list, detected from the number or set by the value. `(countryChange)` gives the ISO code alone.
     * @param {PhoneInputCountryChangeEvent} event - Custom country change event.
     * @group Emits
     */
    readonly onCountryChange = output<PhoneInputCountryChangeEvent>();
    /**
     * Callback to invoke when the typed number becomes complete: valid, with the maximum length of its country.
     * @param {PhoneInputCompleteEvent} event - Custom complete event.
     * @group Emits
     */
    readonly onComplete = output<PhoneInputCompleteEvent>();
    /**
     * Callback to invoke when the component receives the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    readonly onFocus = output<FocusEvent>();
    /**
     * Callback to invoke when the component loses the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    readonly onBlur = output<FocusEvent>();

    /******************** Templates ********************/

    /**
     * Custom content of a country in the list.
     * @param {PhoneInputCountryTemplateContext} context - country context.
     * @group Templates
     */
    readonly countryTemplate = contentChild<TemplateRef<PhoneInputCountryTemplateContext>>('country', { descendants: false });
    /**
     * Custom content of the selected country.
     * @param {PhoneInputCountryTemplateContext} context - country context.
     * @group Templates
     */
    readonly selectedCountryTemplate = contentChild<TemplateRef<PhoneInputCountryTemplateContext>>('selectedcountry', { descendants: false });

    readonly inputViewChild = viewChild<ElementRef<HTMLInputElement>>('input');

    /******************** State ********************/

    readonly focused = signal(false);

    readonly announcement = signal('');

    /** Digits typed in national format, the trunk prefix included. */
    readonly digits = signal('');

    /** Text typed after a `+` while it does not start with a known dial code yet. */
    readonly pending = signal('');

    /** Whether the country was detected from the number rather than picked. */
    private autoDetected = false;

    private readonly validatorVersion = signal(0);

    private lastValue: string | null = null;

    private wasComplete = false;

    private onValidatorChange: () => void = () => {};

    readonly filterFields = ['name', 'dialCode', 'code'];

    /**
     * Texts of the component: the labels input, then the `phoneInput` section of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<PhoneInputLabels>('phoneInput', PHONEINPUT_DEFAULT_LABELS, this.labels);

    /** Locale of the names of the countries and of their order: `locale`, then the `locale` of `provideExhaustive`, then the `LOCALE_ID` of the application. */
    readonly $locale = injectLocale(this.locale);

    /**
     * The countries of the list, the preferred ones first, then by name in the locale.
     * @group Props
     */
    readonly countries = computed<PhoneInputCountry[]>(() => {
        const locale = this.$locale();
        const only = toCodes(this.onlyCountries());
        const exclude = toCodes(this.excludeCountries()) ?? [];
        const preferred = toCodes(this.preferredCountries()) ?? [];
        let names: Intl.DisplayNames | undefined;
        const collator = getSortCollator(locale);
        try {
            names = new Intl.DisplayNames([locale, 'en'], { type: 'region', fallback: 'none' });
        } catch {
            names = undefined;
        }
        const list = PHONE_INPUT_COUNTRIES.filter((country) => (!only || only.includes(country.code)) && !exclude.includes(country.code)).map<PhoneInputCountry>((country) => {
            let name: string | undefined;
            try {
                name = names?.of(country.code);
            } catch {
                name = undefined;
            }
            return { code: country.code, name: name || country.name, dialCode: `+${country.dialCode}`, flag: phoneInputFlag(country.code), preferred: preferred.includes(country.code) };
        });
        const compare = collator.compare;
        list.sort((a, b) => (a.preferred || b.preferred ? (a.preferred ? (b.preferred ? preferred.indexOf(a.code) - preferred.indexOf(b.code) : -1) : 1) : compare(a.name, b.name)));
        return list;
    });

    readonly lastPreferred = computed(() => {
        const preferred = this.countries().filter((country) => country.preferred);
        return preferred.length && preferred.length < this.countries().length ? preferred[preferred.length - 1].code : undefined;
    });

    /** ISO code of the selected country, when it is in the list. */
    readonly $country = computed<string | undefined>(() => {
        const code = (this.country() ?? this.defaultCountry())?.toUpperCase();
        return code && this.countries().some((country) => country.code === code) ? code : undefined;
    });

    /**
     * The selected country, with its localized name.
     * @group Props
     */
    readonly selectedCountry = computed<PhoneInputCountry | undefined>(() => {
        const code = this.$country();
        return code ? this.countries().find((country) => country.code === code) : undefined;
    });

    private readonly countryData = computed<PhoneInputCountryData | undefined>(() => phoneInputCountry(this.$country()));

    private readonly split = computed(() => phoneInputStripTrunk(this.digits(), this.countryData()));

    /**
     * The number typed, parsed; null while the input is empty.
     * @group Props
     */
    readonly number = computed<PhoneInputNumber | null>(() => {
        const pending = this.pending();
        if (pending) return phoneInputParse(pending);
        const digits = this.digits();
        if (!digits) return null;
        const data = this.countryData();
        if (!data) return { country: undefined, dialCode: undefined, nationalNumber: digits, e164: undefined, input: digits };
        const { nationalNumber } = this.split();
        return { country: data.code, dialCode: data.dialCode, nationalNumber, e164: `+${data.dialCode}${nationalNumber}`, input: digits };
    });

    /**
     * Result of the validation of the number: the validator once loaded, the built-in length and prefix check otherwise.
     * @group Props
     */
    readonly validation = computed<PhoneInputValidationResult>(() => {
        this.validatorVersion();
        return phoneInputValidateNumber(this.number(), this.validator());
    });

    /**
     * Whether the number is valid.
     * @group Props
     */
    readonly valid = computed(() => this.validation().valid);

    /** Text of the number input. */
    readonly displayText = computed(() => {
        const pending = this.pending();
        if (pending) return pending;
        const digits = this.digits();
        const data = this.countryData();
        if (!data) return digits;
        const { nationalNumber, trunk } = this.split();
        return phoneInputFormatNational(nationalNumber, data, 'national', trunk);
    });

    readonly countryAriaLabel = computed(() => {
        const country = this.selectedCountry();
        const label = this.labelOf('countryLabel');
        return country ? formatMessage(this.labelOf('countryValue'), [label, country.name, country.dialCode]) : label;
    });

    readonly inputAriaLabel = computed(() => this.ariaLabel() || (this.ariaLabelledBy() || this.inputId() ? undefined : this.labelOf('numberLabel')));

    readonly dataP = computed(() =>
        this.cn({
            invalid: this.$invalid(),
            disabled: this.$disabled(),
            focus: this.focused(),
            filled: this.$filled(),
            fluid: this.hasFluid,
            [this.size() as string]: !!this.size()
        })
    );

    /******************** Public methods ********************/

    /**
     * Moves the focus to the number input.
     * @group Method
     */
    focus() {
        this.inputViewChild()?.nativeElement.focus();
    }

    /**
     * Empties the number and keeps the country.
     * @group Method
     */
    clear() {
        this.digits.set('');
        this.pending.set('');
        this.emitValue();
    }

    /******************** Template helpers ********************/

    labelOf(key: keyof PhoneInputLabels): string {
        return this.mergedLabels()[key];
    }

    /******************** Event handlers ********************/

    onFocusIn(event: FocusEvent) {
        if (!this.focused()) {
            this.focused.set(true);
            this.onFocus.emit(event);
        }
    }

    onFocusOut(event: FocusEvent) {
        const next = event.relatedTarget as Node | null;
        if (next && (this.el.nativeElement as HTMLElement).contains(next)) {
            return;
        }
        this.focused.set(false);
        this.onModelTouched();
        if (this.number() && this.validateNumber() && !this.valid() && this.labelOf('invalidMessage')) {
            this.announce(this.labelOf('invalidMessage'));
        }
        this.onBlur.emit(event);
    }

    onCountrySelect(event: SelectChangeEvent) {
        const code = event.value as string | undefined;
        if (!code || code === this.$country()) return;
        this.autoDetected = false;
        if (this.pending()) {
            // The international text typed so far is replaced by the national number of the picked country.
            const split = phoneInputSplitDialCode(phoneInputDigits(this.pending()));
            this.pending.set('');
            this.digits.set(split ? split.rest : '');
        }
        this.setCountry(code, 'select', event.originalEvent);
        this.emitValue(event.originalEvent);
    }

    onInput(event: Event) {
        const input = event.target as HTMLInputElement;
        if (this.readonly() || this.$disabled()) return;
        const inputType = (event as InputEvent).inputType ?? '';
        const raw = input.value;
        const caret = input.selectionStart ?? raw.length;
        const atEnd = caret >= raw.length;
        let digitsBefore = phoneInputDigits(raw.slice(0, caret)).length;
        let digits = phoneInputDigits(raw);
        const previous = this.pending() ? phoneInputDigits(this.pending()) : this.digits();

        // Deleting a separator deletes the digit next to it, so that the key is never without effect.
        if (digits === previous && raw.length < this.displayText().length && inputType.startsWith('delete')) {
            if (inputType === 'deleteContentForward') {
                digits = digits.slice(0, digitsBefore) + digits.slice(digitsBefore + 1);
            } else if (digitsBefore > 0) {
                digits = digits.slice(0, digitsBefore - 1) + digits.slice(digitsBefore);
                digitsBefore--;
            }
        }

        const international = /^\s*\+/.test(raw);
        const result = this.applyDigits(digits, international, event);
        digitsBefore = Math.max(0, Math.min(digitsBefore - result.removedBefore, result.digitCount));

        const text = this.displayText();
        input.value = text;
        if (this.document.activeElement === input) {
            const position = atEnd ? text.length : this.positionAfterDigits(text, digitsBefore);
            input.setSelectionRange(position, position);
        }
        this.emitValue(event);
    }

    onPaste(event: ClipboardEvent) {
        const text = event.clipboardData?.getData('text') ?? '';
        if (this.readonly() || this.$disabled()) return;
        const trimmed = text.trim();
        // An international number replaces the whole field, so that its dial code selects the country.
        if (!/^(\+|00)/.test(trimmed) || !phoneInputDigits(trimmed)) return;
        event.preventDefault();
        const digits = phoneInputDigits(trimmed);
        this.applyDigits(trimmed.startsWith('+') ? digits : digits.slice(2), true, event);
        const input = event.target as HTMLInputElement;
        input.value = this.displayText();
        input.setSelectionRange(input.value.length, input.value.length);
        this.emitValue(event);
    }

    /******************** Forms ********************/

    writeControlValue(value: any, setModelValue: (value: any) => void): void {
        const text = value === null || value === undefined ? '' : String(value);
        const number = phoneInputParse(text, this.$country());
        this.autoDetected = false;
        const available = !!number?.country && this.countries().some((country) => country.code === number.country);
        if (!number) {
            this.digits.set('');
            this.pending.set(text.trim().startsWith('+') ? '+' : '');
        } else if (number.dialCode && available) {
            this.pending.set('');
            if (number.country !== this.$country()) {
                this.setCountry(number.country!, 'value');
            }
            this.digits.set(number.nationalNumber);
        } else if (text.trim().startsWith('+')) {
            // An unknown dial code, or a country that is not in the list, stays as typed.
            this.digits.set('');
            this.pending.set(`+${phoneInputDigits(text)}`);
        } else {
            this.pending.set('');
            this.digits.set(phoneInputDigits(text));
        }
        this.lastValue = value ?? null;
        this.wasComplete = this.isComplete();
        setModelValue(value ?? null);
    }

    validate(control: AbstractControl): ValidationErrors | null {
        if (!this.validateNumber()) return null;
        const value = control.value;
        if (value === null || value === undefined || value === '') return null;
        const number = phoneInputParse(String(value), this.$country());
        const result = phoneInputValidateNumber(number, this.validator());
        if (result.valid && number?.country && !this.countries().some((country) => country.code === number.country)) {
            return { phoneNumber: { reason: 'country' } };
        }
        return result.valid ? null : { phoneNumber: { reason: result.reason, type: result.type } };
    }

    registerOnValidatorChange(fn: () => void): void {
        this.onValidatorChange = fn;
    }

    /******************** Internals ********************/

    /**
     * Applies the digits typed: detects the dial code of an international number and caps the length.
     * Returns how many digits before the caret were moved out of the input (the dial code) and the digits left.
     */
    private applyDigits(digits: string, international: boolean, event?: Event): { removedBefore: number; digitCount: number } {
        if (international) {
            const split = phoneInputSplitDialCode(digits);
            if (split) {
                const detected = this.detect(split.dialCode, split.rest);
                if (detected) {
                    this.pending.set('');
                    const rest = split.rest.slice(0, MAX_E164_DIGITS - split.dialCode.length);
                    this.digits.set(rest);
                    if (detected !== this.$country()) {
                        this.autoDetected = true;
                        this.setCountry(detected, 'input', event, true);
                    }
                    return { removedBefore: split.dialCode.length, digitCount: rest.length };
                }
            }
            const capped = digits.slice(0, MAX_E164_DIGITS);
            this.pending.set(`+${capped}`);
            return { removedBefore: 0, digitCount: capped.length };
        }

        this.pending.set('');
        const data = this.countryData();
        const max = data ? MAX_E164_DIGITS - data.dialCode.length + phoneInputStripTrunk(digits, data).trunk.length : MAX_E164_DIGITS;
        const capped = digits.slice(0, max);
        this.digits.set(capped);

        // A country detected from a shared dial code follows the leading digits, such as the area code of +1.
        if (this.autoDetected && data && phoneInputCountriesOfDialCode(data.dialCode).length > 1) {
            const { nationalNumber } = phoneInputStripTrunk(capped, data);
            const detected = this.detect(data.dialCode, nationalNumber, false);
            if (detected && detected !== data.code) {
                this.setCountry(detected, 'input', event, true);
            }
        }
        return { removedBefore: 0, digitCount: capped.length };
    }

    /** The country of a dial code and national number that is in the list. */
    private detect(dialCode: string, nationalNumber: string, keepCurrent = true): string | undefined {
        const available = new Set(this.countries().map((country) => country.code));
        const detected = phoneInputDetectCountry(dialCode, nationalNumber, keepCurrent ? this.$country() : undefined);
        if (detected && available.has(detected.code)) return detected.code;
        return phoneInputCountriesOfDialCode(dialCode).find((country) => available.has(country.code))?.code;
    }

    private setCountry(code: string, source: PhoneInputCountryChangeEvent['source'], event?: Event, announce = false) {
        this.country.set(code);
        const country = this.selectedCountry();
        this.onCountryChange.emit({ originalEvent: event, country, source });
        if (announce && country) {
            this.announce(formatMessage(this.labelOf('countryDetectedMessage'), [`${country.name} ${country.dialCode}`]));
        }
    }

    private isComplete(): boolean {
        const number = this.number();
        const data = phoneInputCountry(number?.country);
        return !!number && !!data && this.valid() && number.nationalNumber.length >= data.maxLength;
    }

    private emitValue(event?: Event) {
        const number = untracked(() => this.number());
        const value = number ? phoneInputFormatNumber(number, this.valueFormat()) : null;
        if (value !== this.lastValue) {
            this.lastValue = value;
            this.writeModelValue(value);
            this.onModelChange(value);
        }
        const complete = this.isComplete();
        if (complete && !this.wasComplete && number && value) {
            this.onComplete.emit({ originalEvent: event, value, number });
        }
        this.wasComplete = complete;
    }

    private positionAfterDigits(text: string, count: number): number {
        if (count <= 0) {
            const first = text.search(/\d/);
            return text.startsWith('+') ? 1 : first > 0 && !text.startsWith('(') ? first : text.startsWith('(') ? 1 : 0;
        }
        let seen = 0;
        for (let index = 0; index < text.length; index++) {
            if (/\d/.test(text[index]) && ++seen === count) return index + 1;
        }
        return text.length;
    }

    private announce(message: string) {
        // A repeated message is changed slightly so that screen readers read it again.
        this.announcement.set(message === this.announcement() ? message + ' ' : message);
    }
}

@NgModule({
    imports: [PhoneInput, SharedModule],
    exports: [PhoneInput, SharedModule]
})
export class PhoneInputModule {}
