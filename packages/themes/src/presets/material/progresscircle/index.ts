import type { ProgressCircleDesignTokens, ProgressCircleTokenSections } from '@exhaustive-ui/themes/types/progresscircle';

export const root: ProgressCircleTokenSections.Root = {
    size: '4rem',
    transitionDuration: '0.6s'
};

export const sm: ProgressCircleTokenSections.Sm = {
    size: '3rem'
};

export const lg: ProgressCircleTokenSections.Lg = {
    size: '6rem'
};

export const indicator: ProgressCircleTokenSections.Indicator = {
    color: '{primary.color}'
};

export const label: ProgressCircleTokenSections.Label = {
    color: '{text.color}',
    fontSize: 'max(0.625rem, 22cqi)',
    fontWeight: '500'
};

/* The indicator keeps a 3:1 contrast with the background in both schemes: 600 shades on light surfaces, 400 shades on dark ones. */
export const colorScheme: ProgressCircleTokenSections.ColorScheme = {
    light: {
        track: {
            color: '{content.border.color}'
        },
        secondary: {
            color: '{surface.500}'
        },
        success: {
            color: '{green.600}'
        },
        info: {
            color: '{sky.600}'
        },
        warn: {
            color: '{orange.600}'
        },
        danger: {
            color: '{red.600}'
        },
        contrast: {
            color: '{surface.950}'
        }
    },
    dark: {
        track: {
            color: '{content.border.color}'
        },
        secondary: {
            color: '{surface.400}'
        },
        success: {
            color: '{green.400}'
        },
        info: {
            color: '{sky.400}'
        },
        warn: {
            color: '{orange.400}'
        },
        danger: {
            color: '{red.400}'
        },
        contrast: {
            color: '{surface.0}'
        }
    }
};

export const css: ProgressCircleTokenSections.CSS = /*css*/ ``;

export default {
    root,
    sm,
    lg,
    indicator,
    label,
    colorScheme,
    css
} satisfies ProgressCircleDesignTokens;
