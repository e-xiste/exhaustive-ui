import { definePreset } from '@exhaustive-ui/themes';
import Aura from '@exhaustive-ui/themes/aura';

/** A gray with a hint of purple, the neutrals of the site, used for the surfaces in both color schemes. */
export const ANGULAR_GRAY = {
    0: '#ffffff',
    50: '#f9f8fa',
    100: '#efeef1',
    200: '#e4e3e6',
    300: '#ccc9cf',
    400: '#a39fa9',
    500: '#746e7c',
    600: '#5a5562',
    700: '#413e46',
    800: '#232125',
    900: '#151417',
    950: '#0f0f11'
};

/** The noir primary color: the surface palette, near black in light mode and near white in dark mode. Shared with the configurator. */
export const noirSemantic = {
    primary: {
        50: '{surface.50}',
        100: '{surface.100}',
        200: '{surface.200}',
        300: '{surface.300}',
        400: '{surface.400}',
        500: '{surface.500}',
        600: '{surface.600}',
        700: '{surface.700}',
        800: '{surface.800}',
        900: '{surface.900}',
        950: '{surface.950}'
    },
    colorScheme: {
        light: {
            primary: {
                color: '{primary.900}',
                contrastColor: '#ffffff',
                hoverColor: '{primary.800}',
                activeColor: '{primary.700}'
            },
            highlight: {
                background: '{primary.900}',
                focusBackground: '{primary.700}',
                color: '#ffffff',
                focusColor: '#ffffff'
            }
        },
        dark: {
            primary: {
                color: '#fbfbfb',
                contrastColor: '{primary.950}',
                hoverColor: '{primary.200}',
                activeColor: '{primary.300}'
            },
            highlight: {
                background: '#fbfbfb',
                focusBackground: '{primary.300}',
                color: '{primary.950}',
                focusColor: '{primary.950}'
            }
        }
    }
};

/** Semantic overrides that make a preset use the site colors: the noir primary on the purple-tinted gray surfaces. */
export const brandSemantic = {
    ...noirSemantic,
    colorScheme: {
        light: { ...noirSemantic.colorScheme.light, surface: ANGULAR_GRAY },
        dark: { ...noirSemantic.colorScheme.dark, surface: ANGULAR_GRAY }
    }
};

const Exhaustive = definePreset(Aura, { semantic: brandSemantic });

export default {
    preset: Exhaustive,
    options: {
        darkModeSelector: '.p-dark'
    }
};
