import type { StampDesignerDesignTokens, StampDesignerTokenSections } from '@exhaustive-ui/themes/types/stampdesigner';

export const root: StampDesignerTokenSections.Root = {
    gap: '1.5rem',
    color: '{text.color}',
    transitionDuration: '{form.field.transition.duration}',
    disabledOpacity: '{disabled.opacity}'
};

export const form: StampDesignerTokenSections.Form = {
    gap: '1.5rem'
};

export const section: StampDesignerTokenSections.Section = {
    gap: '0.875rem'
};

export const legend: StampDesignerTokenSections.Legend = {
    color: '{text.color}',
    fontSize: '1rem',
    fontWeight: '600'
};

export const field: StampDesignerTokenSections.Field = {
    gap: '0.375rem',
    inlineGap: '0.5rem'
};

export const label: StampDesignerTokenSections.Label = {
    color: '{text.color}',
    fontSize: '0.875rem',
    fontWeight: '500'
};

export const hint: StampDesignerTokenSections.Hint = {
    color: '{text.muted.color}',
    fontSize: '0.8125rem'
};

export const line: StampDesignerTokenSections.Line = {
    gap: '0.375rem',
    labelWidth: '3.25rem'
};

export const lineButton: StampDesignerTokenSections.LineButton = {
    size: '2rem',
    borderRadius: '{content.border.radius}',
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    hoverBackground: '{content.hover.background}',
    iconSize: '1rem',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const swatch: StampDesignerTokenSections.Swatch = {
    size: '1.75rem',
    gap: '0.625rem',
    checkedGapColor: '{content.background}',
    checkedRingColor: '{text.color}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '5px'
    }
};

export const aside: StampDesignerTokenSections.Aside = {
    gap: '0.75rem',
    top: '1rem'
};

export const preview: StampDesignerTokenSections.Preview = {
    padding: '1.5rem',
    minHeight: '14rem',
    borderColor: '{content.border.color}',
    invalidBorderColor: '{form.field.invalid.border.color}',
    borderRadius: '{content.border.radius}',
    shadow: '{form.field.shadow}',
    stampMaxWidth: '20rem'
};

export const stamp: StampDesignerTokenSections.Stamp = {
    width: '12rem'
};

export const colorScheme: StampDesignerTokenSections.ColorScheme = {
    light: {
        swatch: {
            borderColor: '{surface.0}'
        },
        preview: {
            background: '#fbf8f1',
            grainColor: 'rgba(120, 96, 48, 0.09)'
        }
    },
    dark: {
        swatch: {
            borderColor: '{surface.400}'
        },
        preview: {
            background: '#dcd5c5',
            grainColor: 'rgba(80, 60, 24, 0.12)'
        }
    }
};

export default {
    root,
    form,
    section,
    legend,
    field,
    label,
    hint,
    line,
    lineButton,
    swatch,
    aside,
    preview,
    stamp,
    colorScheme
} satisfies StampDesignerDesignTokens;
