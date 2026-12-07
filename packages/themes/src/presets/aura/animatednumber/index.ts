import type { AnimatedNumberDesignTokens, AnimatedNumberTokenSections } from '@exhaustive-ui/themes/types/animatednumber';

export const root: AnimatedNumberTokenSections.Root = {
    transitionDuration: '{transition.duration}'
};

export const digit: AnimatedNumberTokenSections.Digit = {
    maskSize: '0.15em'
};

/* The up and down colors mean a gain and a loss, and keep a 4.5:1 text contrast in both schemes: 700 shades on light surfaces, 400 shades on dark ones. */
export const colorScheme: AnimatedNumberTokenSections.ColorScheme = {
    light: {
        up: {
            color: '{green.700}'
        },
        down: {
            color: '{red.700}'
        }
    },
    dark: {
        up: {
            color: '{green.400}'
        },
        down: {
            color: '{red.400}'
        }
    }
};

export default {
    root,
    digit,
    colorScheme
} satisfies AnimatedNumberDesignTokens;
