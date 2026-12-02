import type { FormFieldTokenSections } from '@exhaustive-ui/themes/types/formfield';

export * from '@exhaustive-ui/themes/types/formfield';

declare const root: FormFieldTokenSections.Root;
declare const horizontal: FormFieldTokenSections.Horizontal;
declare const label: FormFieldTokenSections.Label;
declare const optional: FormFieldTokenSections.Optional;
declare const message: FormFieldTokenSections.Message;
declare const hint: FormFieldTokenSections.Hint;
declare const error: FormFieldTokenSections.Error;
declare const counter: FormFieldTokenSections.Counter;
declare const group: FormFieldTokenSections.Group;
declare const invalid: FormFieldTokenSections.Invalid;
declare const colorScheme: FormFieldTokenSections.ColorScheme;
declare const _default: {
    root: FormFieldTokenSections.Root;
    horizontal: FormFieldTokenSections.Horizontal;
    label: FormFieldTokenSections.Label;
    optional: FormFieldTokenSections.Optional;
    message: FormFieldTokenSections.Message;
    hint: FormFieldTokenSections.Hint;
    error: FormFieldTokenSections.Error;
    counter: FormFieldTokenSections.Counter;
    group: FormFieldTokenSections.Group;
    invalid: FormFieldTokenSections.Invalid;
    colorScheme: FormFieldTokenSections.ColorScheme;
};

export { colorScheme, counter, error, group, hint, horizontal, invalid, label, message, optional, root, _default as default };
