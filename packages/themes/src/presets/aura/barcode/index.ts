import type { BarcodeDesignTokens, BarcodeTokenSections } from '@exhaustive-ui/themes/types/barcode';

export const root: BarcodeTokenSections.Root = {
    borderRadius: '0'
};

export const text: BarcodeTokenSections.Text = {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    fontWeight: '400'
};

export const error: BarcodeTokenSections.Error = {
    gap: '0.25rem',
    minWidth: '12rem',
    padding: '1rem 1.25rem',
    fontSize: '0.875rem'
};

export const errorIcon: BarcodeTokenSections.ErrorIcon = {
    size: '1.25rem'
};

export const errorTitle: BarcodeTokenSections.ErrorTitle = {
    fontWeight: '600'
};

/* The barcode keeps dark bars on a light background in both schemes: scanners need that contrast. */
export const colorScheme: BarcodeTokenSections.ColorScheme = {
    light: {
        root: {
            foreground: '#000000',
            background: '#ffffff'
        },
        error: {
            background: 'color-mix(in srgb, {red.50}, transparent 5%)',
            borderColor: '{red.300}',
            color: '{surface.700}'
        },
        errorIcon: {
            color: '{red.600}'
        },
        errorTitle: {
            color: '{red.700}'
        }
    },
    dark: {
        root: {
            foreground: '#000000',
            background: '#ffffff'
        },
        error: {
            background: 'color-mix(in srgb, {red.500}, transparent 84%)',
            borderColor: '{red.400}',
            color: '{surface.200}'
        },
        errorIcon: {
            color: '{red.400}'
        },
        errorTitle: {
            color: '{red.300}'
        }
    }
};

export default {
    root,
    text,
    error,
    errorIcon,
    errorTitle,
    colorScheme
} satisfies BarcodeDesignTokens;
