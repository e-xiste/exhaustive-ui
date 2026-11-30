import type { PhoneInputDesignTokens, PhoneInputTokenSections } from '@exhaustive-ui/themes/types/phoneinput';

export const selectedCountry: PhoneInputTokenSections.SelectedCountry = {
    gap: '0.5rem'
};

export const flag: PhoneInputTokenSections.Flag = {
    fontSize: '1.125rem'
};

export const overlay: PhoneInputTokenSections.Overlay = {
    minWidth: '18rem'
};

/* The muted text color meets WCAG AA on the overlay background in both schemes; the focused and selected options inherit their color. */
export const option: PhoneInputTokenSections.Option = {
    gap: '0.5rem',
    dialCodeColor: '{text.muted.color}'
};

export const separator: PhoneInputTokenSections.Separator = {
    color: '{content.border.color}'
};

export default {
    selectedCountry,
    flag,
    overlay,
    option,
    separator
} satisfies PhoneInputDesignTokens;
