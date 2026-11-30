import type { PhoneInputTokenSections } from '@exhaustive-ui/themes/types/phoneinput';

export * from '@exhaustive-ui/themes/types/phoneinput';

declare const selectedCountry: PhoneInputTokenSections.SelectedCountry;
declare const flag: PhoneInputTokenSections.Flag;
declare const overlay: PhoneInputTokenSections.Overlay;
declare const option: PhoneInputTokenSections.Option;
declare const separator: PhoneInputTokenSections.Separator;
declare const _default: {
    selectedCountry: PhoneInputTokenSections.SelectedCountry;
    flag: PhoneInputTokenSections.Flag;
    overlay: PhoneInputTokenSections.Overlay;
    option: PhoneInputTokenSections.Option;
    separator: PhoneInputTokenSections.Separator;
};

export { flag, option, overlay, selectedCountry, separator, _default as default };
