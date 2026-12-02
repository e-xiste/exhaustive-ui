import type { FormFieldDesignTokens, FormFieldTokenSections } from '@exhaustive-ui/themes/types/formfield';

export const root: FormFieldTokenSections.Root = {
    gap: '0.5rem'
};

export const horizontal: FormFieldTokenSections.Horizontal = {
    gap: '1rem',
    labelWidth: '10rem',
    labelPaddingTop: '{form.field.padding.y}'
};

export const label: FormFieldTokenSections.Label = {
    color: '{text.color}',
    disabledColor: '{form.field.disabled.color}',
    fontWeight: '500',
    fontSize: '1rem',
    smFontSize: '{form.field.sm.font.size}',
    lgFontSize: '{form.field.lg.font.size}'
};

export const optional: FormFieldTokenSections.Optional = {
    color: '{text.muted.color}',
    fontWeight: '400'
};

export const message: FormFieldTokenSections.Message = {
    gap: '0.375rem',
    smFontSize: '0.75rem',
    lgFontSize: '1rem'
};

export const hint: FormFieldTokenSections.Hint = {
    color: '{text.muted.color}',
    fontSize: '0.875rem'
};

export const error: FormFieldTokenSections.Error = {
    fontSize: '0.875rem',
    iconSize: '1rem'
};

export const counter: FormFieldTokenSections.Counter = {
    color: '{text.muted.color}',
    fontSize: '0.875rem'
};

export const group: FormFieldTokenSections.Group = {
    gap: '1rem'
};

export const invalid: FormFieldTokenSections.Invalid = {
    borderColor: '{form.field.invalid.border.color}'
};

/* The error texts and the asterisk keep a 4.5:1 contrast with the surface in both color schemes, like the simple error messages. */
export const colorScheme: FormFieldTokenSections.ColorScheme = {
    light: {
        required: {
            color: '{red.800}'
        },
        error: {
            color: '{red.800}'
        }
    },
    dark: {
        required: {
            color: '{red.300}'
        },
        error: {
            color: '{red.300}'
        }
    }
};

export default {
    root,
    horizontal,
    label,
    optional,
    message,
    hint,
    error,
    counter,
    group,
    invalid,
    colorScheme
} satisfies FormFieldDesignTokens;
