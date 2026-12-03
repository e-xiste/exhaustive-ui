import type { SmartPasteButtonDesignTokens, SmartPasteButtonTokenSections } from '@exhaustive-ui/themes/types/smartpastebutton';

export const root: SmartPasteButtonTokenSections.Root = {
    gap: '0.5rem',
    transitionDuration: '{transition.duration}'
};

export const icon: SmartPasteButtonTokenSections.Icon = {
    size: '1rem'
};

export const dialog: SmartPasteButtonTokenSections.Dialog = {
    width: '32rem',
    padding: '{overlay.modal.padding}',
    gap: '1rem',
    background: '{overlay.modal.background}',
    borderColor: '{overlay.modal.border.color}',
    borderRadius: '{overlay.modal.border.radius}',
    color: '{overlay.modal.color}',
    shadow: '{overlay.modal.shadow}',
    backdrop: '{mask.background}',
    titleFontSize: '1.25rem',
    titleFontWeight: '600',
    descriptionColor: '{text.muted.color}'
};

export const pasteInput: SmartPasteButtonTokenSections.PasteInput = {
    padding: '{form.field.padding.y} {form.field.padding.x}',
    background: '{form.field.background}',
    borderColor: '{form.field.border.color}',
    borderRadius: '{form.field.border.radius}',
    color: '{form.field.color}',
    focusBorderColor: '{form.field.focus.border.color}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}'
    }
};

export const preview: SmartPasteButtonTokenSections.Preview = {
    gap: '0.5rem',
    checkColor: '{primary.color}',
    labelFontWeight: '600',
    valueColor: '{text.muted.color}'
};

export const filled: SmartPasteButtonTokenSections.Filled = {
    ringWidth: '2px',
    ringColor: 'color-mix(in srgb, {primary.color} 55%, transparent)'
};

/* The error message is red text next to the button, at least 4.5:1 in both schemes; the ring of the filled fields comes with an announcement of their names. */
export const colorScheme: SmartPasteButtonTokenSections.ColorScheme = {
    light: {
        error: {
            color: '{red.700}'
        }
    },
    dark: {
        error: {
            color: '{red.400}'
        }
    }
};

export default {
    root,
    icon,
    dialog,
    pasteInput,
    preview,
    filled,
    colorScheme
} satisfies SmartPasteButtonDesignTokens;
