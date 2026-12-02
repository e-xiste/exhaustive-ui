import type { SpeechToTextButtonDesignTokens, SpeechToTextButtonTokenSections } from '@exhaustive-ui/themes/types/speechtotextbutton';

export const root: SpeechToTextButtonTokenSections.Root = {
    transitionDuration: '{transition.duration}'
};

export const icon: SpeechToTextButtonTokenSections.Icon = {
    size: '1rem',
    smSize: '0.875rem',
    lgSize: '1.125rem'
};

export const pulse: SpeechToTextButtonTokenSections.Pulse = {
    size: '0.5rem',
    duration: '1.4s'
};

/* The ring around the button while listening adds to the stop icon, the stop text and aria-pressed; the error icon of text and outlined buttons has at least 3:1 against the surface. */
export const colorScheme: SpeechToTextButtonTokenSections.ColorScheme = {
    light: {
        icon: {
            errorColor: '{red.700}'
        },
        pulse: {
            color: 'color-mix(in srgb, {red.500} 45%, transparent)'
        }
    },
    dark: {
        icon: {
            errorColor: '{red.400}'
        },
        pulse: {
            color: 'color-mix(in srgb, {red.400} 45%, transparent)'
        }
    }
};

export default {
    root,
    icon,
    pulse,
    colorScheme
} satisfies SpeechToTextButtonDesignTokens;
