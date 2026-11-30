import type { CopyButtonDesignTokens, CopyButtonTokenSections } from '@exhaustive-ui/themes/types/copybutton';

export const root: CopyButtonTokenSections.Root = {
    transitionDuration: '{transition.duration}'
};

export const icon: CopyButtonTokenSections.Icon = {
    size: '1rem',
    smSize: '0.875rem',
    lgSize: '1.125rem'
};

/* The check and error icons of text and outlined buttons are colored, with at least 3:1 against the surface; filled buttons keep their text color. */
export const colorScheme: CopyButtonTokenSections.ColorScheme = {
    light: {
        icon: {
            copiedColor: '{green.700}',
            failedColor: '{red.700}'
        }
    },
    dark: {
        icon: {
            copiedColor: '{green.400}',
            failedColor: '{red.400}'
        }
    }
};

export default {
    root,
    icon,
    colorScheme
} satisfies CopyButtonDesignTokens;
