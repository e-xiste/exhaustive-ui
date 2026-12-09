import { TemplateRef } from '@angular/core';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { InputTextPassThrough } from '@exhaustive-ui/core/types/inputtext';
import type { SelectPassThrough } from '@exhaustive-ui/core/types/select';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link PhoneInput.pt}
 * @group Interface
 */
export interface PhoneInputPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the Select component of the country.
     * @see {@link SelectPassThrough}
     */
    pcCountrySelect?: SelectPassThrough;
    /**
     * Used to pass attributes to the selected country shown in the Select.
     */
    selectedCountry?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the content of a country in the list.
     */
    country?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the flags.
     */
    flag?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the names of the countries in the list.
     */
    countryName?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the dial codes.
     */
    dialCode?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the InputText of the number.
     * @see {@link InputTextPassThrough}
     */
    pcInput?: InputTextPassThrough;
}

/**
 * Defines valid pass-through options in PhoneInput component.
 * @see {@link PhoneInputPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type PhoneInputPassThrough<I = unknown> = PassThrough<I, PhoneInputPassThroughOptions<I>>;

/**
 * Format of the value of PhoneInput.
 * - `e164`: `+33612345678`, the format to store and to send to SMS and telephony APIs.
 * - `international`: `+33 6 12 34 56 78`.
 * - `national`: `06 12 34 56 78`, with the trunk prefix; the country is then needed to read the value back.
 * @group Types
 */
export type PhoneInputValueFormat = 'e164' | 'international' | 'national';

/**
 * A display format of the numbers of a country.
 * @group Interface
 */
export interface PhoneInputFormatRule {
    /**
     * Regular expression source matched against the start of the national number; the rule applies to any number when it is not set.
     */
    leadingDigits?: string;
    /**
     * Pattern of the international format, where `#` is a digit, for example `# ## ## ## ##`.
     */
    international: string;
    /**
     * Pattern of the national format when it differs, for example `(###) ###-####`.
     */
    national?: string;
}

/**
 * Built-in data of a country.
 * @group Interface
 */
export interface PhoneInputCountryData {
    /**
     * ISO 3166-1 alpha-2 code, in upper case.
     */
    code: string;
    /**
     * Country calling code, without the `+`.
     */
    dialCode: string;
    /**
     * English name, used when Intl.DisplayNames does not know the region.
     */
    name: string;
    /**
     * Minimum length of the national significant number.
     */
    minLength: number;
    /**
     * Maximum length of the national significant number.
     */
    maxLength: number;
    /**
     * Prefix dialled before the national number inside the country, such as `0`.
     */
    trunkPrefix?: string;
    /**
     * Display formats; the numbers are grouped generically without them.
     */
    formats?: PhoneInputFormatRule[];
    /**
     * Regular expression source of the leading digits that tell this country among the countries of a shared dial code.
     */
    leadingDigits?: string;
    /**
     * Regular expression source a valid national number matches in full.
     */
    pattern?: string;
}

/**
 * A country of the list, with its localized name.
 * @group Interface
 */
export interface PhoneInputCountry {
    /**
     * ISO 3166-1 alpha-2 code, in upper case.
     */
    code: string;
    /**
     * Name of the country in the locale of the component.
     */
    name: string;
    /**
     * Country calling code with its `+`, such as `+33`.
     */
    dialCode: string;
    /**
     * Flag emoji, made of two regional indicator symbols.
     */
    flag: string;
    /**
     * Whether the country is one of the preferredCountries, listed first.
     */
    preferred: boolean;
}

/**
 * A parsed phone number.
 * @group Interface
 */
export interface PhoneInputNumber {
    /**
     * ISO code of the country, undefined when the dial code is unknown or no country is selected.
     */
    country: string | undefined;
    /**
     * Country calling code without the `+`.
     */
    dialCode: string | undefined;
    /**
     * National significant number: the digits after the dial code, without the trunk prefix.
     */
    nationalNumber: string;
    /**
     * The number in E.164 format, undefined without a dial code.
     */
    e164: string | undefined;
    /**
     * The text that was parsed.
     */
    input: string;
}

/**
 * Why a number is not valid.
 * - `empty`: there is no number.
 * - `country`: the country or the dial code is unknown.
 * - `tooShort`, `tooLong`: the national number has too few or too many digits for its country.
 * - `invalid`: the digits do not match the numbers of the country.
 * @group Types
 */
export type PhoneInputInvalidReason = 'empty' | 'country' | 'tooShort' | 'tooLong' | 'invalid';

/**
 * Result of a validation.
 * @group Interface
 */
export interface PhoneInputValidationResult {
    /**
     * Whether the number is valid.
     */
    valid: boolean;
    /**
     * Why the number is not valid.
     */
    reason?: PhoneInputInvalidReason;
    /**
     * The type of the number given by a full validator, such as `MOBILE` or `FIXED_LINE`.
     */
    type?: string;
}

/**
 * A validation strategy that replaces the built-in length and prefix check, such as the one returned by libphonenumberValidator().
 * @group Interface
 */
export interface PhoneInputValidator {
    /**
     * Loads what the validator needs, called once in the browser. The built-in check is used until the promise resolves.
     */
    load?(): Promise<unknown>;
    /**
     * Validates a parsed number; returns undefined while the validator is not ready, to use the built-in check.
     */
    validate(number: PhoneInputNumber): PhoneInputValidationResult | undefined;
}

/**
 * The part of a libphonenumber-js module (`libphonenumber-js`, `libphonenumber-js/max`, `/min` or `/mobile`) used by libphonenumberValidator().
 * @group Interface
 */
export interface PhoneInputLibphonenumberModule {
    parsePhoneNumberFromString?: (text: string, defaultCountry?: any) => { isValid(): boolean; isPossible(): boolean; getType(): string | undefined; country?: string } | undefined;
    parsePhoneNumber?: (text: string, defaultCountry?: any) => { isValid(): boolean; isPossible(): boolean; getType(): string | undefined; country?: string } | undefined;
}

/**
 * Options of libphonenumberValidator().
 * @group Interface
 */
export interface PhoneInputLibphonenumberOptions {
    /**
     * Accepts only these types of numbers, such as `['MOBILE', 'FIXED_LINE_OR_MOBILE']` to send SMS. Needs the `max` or `mobile` metadata.
     */
    types?: string[];
    /**
     * Checks only that the length is possible (`isPossible()`), not that the number is allocated (`isValid()`).
     * @defaultValue false
     */
    possibleOnly?: boolean;
}

/**
 * Texts of PhoneInput, mostly read by screen readers. In the messages, `{0}` is replaced by the value given in the description.
 * @group Interface
 */
export interface PhoneInputLabels {
    /** First part of the accessible name of the country Select, followed by the selected country and its dial code. */
    countryLabel: string;
    /** Accessible name of the country Select once a country is selected; `{0}` is countryLabel, `{1}` the name of the country, `{2}` its dial code. */
    countryValue: string;
    /** Accessible name of the search field of the country list. */
    searchLabel: string;
    /** Shown when the search matches no country. */
    emptyMessage: string;
    /** Shown in the country Select while no country is selected. */
    noCountry: string;
    /** Accessible name of the number input when neither a label, ariaLabel nor ariaLabelledBy names it. */
    numberLabel: string;
    /** Announced when the country changes after the number was typed or pasted; {0} is the country and its dial code. */
    countryDetectedMessage: string;
    /** Announced when the focus leaves an invalid number. */
    invalidMessage: string;
}

/**
 * Custom country change event.
 * @see {@link PhoneInput.onCountryChange}
 * @group Events
 */
export interface PhoneInputCountryChangeEvent {
    /**
     * Browser event, if any.
     */
    originalEvent?: Event;
    /**
     * The selected country, undefined when there is none.
     */
    country: PhoneInputCountry | undefined;
    /**
     * Why it changed: picked in the list, detected from the number typed or pasted, or set by the value.
     */
    source: 'select' | 'input' | 'value';
}

/**
 * Custom complete event.
 * @see {@link PhoneInput.onComplete}
 * @group Events
 */
export interface PhoneInputCompleteEvent {
    /**
     * Browser event, if any.
     */
    originalEvent?: Event;
    /**
     * The value, in the valueFormat.
     */
    value: string;
    /**
     * The parsed number.
     */
    number: PhoneInputNumber;
}

/**
 * Context of the country and selectedcountry templates.
 * @group Interface
 */
export interface PhoneInputCountryTemplateContext {
    /**
     * The country.
     */
    $implicit: PhoneInputCountry;
    /**
     * Whether it is the selected country.
     */
    selected: boolean;
}

/**
 * Defines valid templates in PhoneInput.
 * @group Templates
 */
export interface PhoneInputTemplates {
    /**
     * Custom content of a country in the list.
     * @param {PhoneInputCountryTemplateContext} context - country context.
     */
    country(context: PhoneInputCountryTemplateContext): TemplateRef<PhoneInputCountryTemplateContext>;
    /**
     * Custom content of the selected country in the Select.
     * @param {PhoneInputCountryTemplateContext} context - country context.
     */
    selectedcountry(context: PhoneInputCountryTemplateContext): TemplateRef<PhoneInputCountryTemplateContext>;
}
