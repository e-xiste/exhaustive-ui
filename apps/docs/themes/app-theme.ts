import { definePreset } from '@exhaustive-ui/themes';
import Aura from '@exhaustive-ui/themes/aura';

/** The ExhaustiveUI brand color: an ultramarine whose 600 step is the primary color in light mode. */
export const ULTRAMARINE = {
    50: '#eef1ff',
    100: '#e0e5ff',
    200: '#c7cfff',
    300: '#a3adff',
    400: '#7d87fb',
    500: '#5b63f4',
    600: '#2b3ae0',
    700: '#2330c4',
    800: '#1f2a9e',
    900: '#1f297c',
    950: '#141a4a'
};

/** A cool grey leaning towards the brand blue, used for the surfaces in both color schemes. */
export const STEEL = {
    0: '#ffffff',
    50: '#f7f8fa',
    100: '#eceef3',
    200: '#dcdfe8',
    300: '#c3c8d5',
    400: '#9198ab',
    500: '#646b80',
    600: '#4a5064',
    700: '#383d4f',
    800: '#24283a',
    900: '#171a28',
    950: '#0d0f1a'
};

/** Semantic overrides that make a preset use the brand colors; shared with the configurator. */
export const brandSemantic = {
    primary: ULTRAMARINE,
    colorScheme: {
        light: {
            surface: STEEL,
            primary: {
                color: '{primary.600}',
                contrastColor: '#ffffff',
                hoverColor: '{primary.700}',
                activeColor: '{primary.800}'
            },
            highlight: {
                background: '{primary.50}',
                focusBackground: '{primary.100}',
                color: '{primary.700}',
                focusColor: '{primary.800}'
            }
        },
        dark: {
            surface: STEEL,
            primary: {
                color: '{primary.400}',
                contrastColor: '{surface.950}',
                hoverColor: '{primary.300}',
                activeColor: '{primary.200}'
            },
            highlight: {
                background: 'color-mix(in srgb, {primary.400}, transparent 84%)',
                focusBackground: 'color-mix(in srgb, {primary.400}, transparent 76%)',
                color: 'rgba(255,255,255,.87)',
                focusColor: 'rgba(255,255,255,.87)'
            }
        }
    }
};

const Exhaustive = definePreset(Aura, { semantic: brandSemantic });

export default {
    preset: Exhaustive,
    options: {
        darkModeSelector: '.p-dark'
    }
};
