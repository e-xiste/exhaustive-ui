import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import type { PhoneInputLibphonenumberModule, PhoneInputLibphonenumberOptions, PhoneInputNumber, PhoneInputValidationResult, PhoneInputValidator } from '@exhaustive-ui/core/types/phoneinput';
import { phoneInputCheck, phoneInputParse } from './phoneinput.metadata';

/**
 * Validates a parsed number with a validator when it is ready, with the built-in check otherwise.
 * @group Utils
 */
export function phoneInputValidateNumber(number: PhoneInputNumber | null, validator?: PhoneInputValidator | null): PhoneInputValidationResult {
    if (!number || (!number.nationalNumber && !number.dialCode)) return { valid: false, reason: 'empty' };
    return (number.e164 && validator?.validate(number)) || phoneInputCheck(number);
}

/**
 * Options of phoneNumberValidator().
 * @group Interface
 */
export interface PhoneNumberValidatorOptions {
    /**
     * ISO code of the country of the values in national format.
     */
    country?: string;
    /**
     * A validator that replaces the built-in check once it is loaded, such as libphonenumberValidator().
     */
    validator?: PhoneInputValidator;
}

/**
 * An Angular validator for phone numbers, for a form control that PhoneInput is not bound to (PhoneInput validates its own control).
 * An empty value is valid: combine it with Validators.required. The error is `{ phoneNumber: { reason } }`.
 * @group Utils
 */
export function phoneNumberValidator(options: PhoneNumberValidatorOptions = {}): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value;
        if (value === null || value === undefined || value === '') return null;
        const result = phoneInputValidateNumber(phoneInputParse(String(value), options.country), options.validator);
        return result.valid ? null : { phoneNumber: { reason: result.reason, type: result.type } };
    };
}

/**
 * A full validation with libphonenumber-js (MIT), an optional peer dependency that is loaded only when this validator is used,
 * by the loader you give, for example `libphonenumberValidator(() => import('libphonenumber-js/max'))`. The built-in check is used
 * until it is loaded, and during server-side rendering.
 * @param {() => Promise<PhoneInputLibphonenumberModule>} loader - Imports a libphonenumber-js entry: `libphonenumber-js` (min metadata), `/max` or `/mobile`.
 * @param {PhoneInputLibphonenumberOptions} options - Types of numbers to accept, or a check of the length only.
 * @group Utils
 */
export function libphonenumberValidator(loader: () => Promise<PhoneInputLibphonenumberModule | { default: PhoneInputLibphonenumberModule }>, options: PhoneInputLibphonenumberOptions = {}): PhoneInputValidator {
    let lib: PhoneInputLibphonenumberModule | undefined;
    let loading: Promise<unknown> | undefined;
    return {
        load() {
            loading ??= loader().then((module) => {
                const candidate = module as PhoneInputLibphonenumberModule & { default?: PhoneInputLibphonenumberModule };
                lib = candidate.parsePhoneNumberFromString || candidate.parsePhoneNumber ? candidate : candidate.default;
            });
            return loading;
        },
        validate(number: PhoneInputNumber): PhoneInputValidationResult | undefined {
            const parse = lib?.parsePhoneNumberFromString ?? lib?.parsePhoneNumber;
            if (!parse || !number.e164) return undefined;
            let parsed: ReturnType<typeof parse>;
            try {
                parsed = parse(number.e164);
            } catch {
                parsed = undefined;
            }
            if (!parsed) return { valid: false, reason: 'invalid' };
            if (options.possibleOnly) return parsed.isPossible() ? { valid: true } : { valid: false, reason: 'invalid' };
            if (!parsed.isValid()) return { valid: false, reason: 'invalid' };
            const type = parsed.getType();
            if (options.types?.length && (!type || !options.types.includes(type))) return { valid: false, reason: 'invalid', type };
            return { valid: true, type };
        }
    };
}
