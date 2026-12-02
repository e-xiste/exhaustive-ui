import type { BarcodeTokenSections } from '@exhaustive-ui/themes/types/barcode';

export * from '@exhaustive-ui/themes/types/barcode';

declare const root: BarcodeTokenSections.Root;
declare const text: BarcodeTokenSections.Text;
declare const error: BarcodeTokenSections.Error;
declare const errorIcon: BarcodeTokenSections.ErrorIcon;
declare const errorTitle: BarcodeTokenSections.ErrorTitle;
declare const colorScheme: BarcodeTokenSections.ColorScheme;
declare const _default: {
    root: BarcodeTokenSections.Root;
    text: BarcodeTokenSections.Text;
    error: BarcodeTokenSections.Error;
    errorIcon: BarcodeTokenSections.ErrorIcon;
    errorTitle: BarcodeTokenSections.ErrorTitle;
    colorScheme: BarcodeTokenSections.ColorScheme;
};

export { colorScheme, error, errorIcon, errorTitle, root, text, _default as default };
