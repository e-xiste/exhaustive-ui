import type { SignaturePadDesignTokens, SignaturePadTokenSections } from '@exhaustive-ui/themes/types/signaturepad';

export const root: SignaturePadTokenSections.Root = {
    width: '30rem',
    gap: '0.5rem',
    transitionDuration: '{form.field.transition.duration}',
    disabledOpacity: '{disabled.opacity}',
    exportPenColor: '{surface.900}'
};

export const tabList: SignaturePadTokenSections.TabList = {
    gap: '0.25rem',
    borderColor: '{content.border.color}'
};

export const tab: SignaturePadTokenSections.Tab = {
    padding: '0.5rem 0.875rem',
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    activeColor: '{text.color}',
    activeBorderColor: '{primary.color}',
    fontSize: '0.875rem',
    fontWeight: '600',
    borderRadius: '{content.border.radius} {content.border.radius} 0 0',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '-1px',
        shadow: '{focus.ring.shadow}'
    }
};

export const pad: SignaturePadTokenSections.Pad = {
    height: '11rem',
    background: '{form.field.background}',
    filledBackground: '{form.field.filled.background}',
    disabledBackground: '{form.field.disabled.background}',
    borderColor: '{form.field.border.color}',
    hoverBorderColor: '{form.field.hover.border.color}',
    focusBorderColor: '{form.field.focus.border.color}',
    invalidBorderColor: '{form.field.invalid.border.color}',
    borderRadius: '{form.field.border.radius}',
    shadow: '{form.field.shadow}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    },
    sm: {
        height: '8rem'
    },
    lg: {
        height: '15rem'
    }
};

export const baseline: SignaturePadTokenSections.Baseline = {
    inset: '1.5rem',
    width: '1px',
    style: 'solid',
    color: '{form.field.border.color}'
};

export const placeholder: SignaturePadTokenSections.Placeholder = {
    color: '{text.muted.color}',
    fontSize: '0.875rem'
};

export const typedLabel: SignaturePadTokenSections.TypedLabel = {
    gap: '0.375rem',
    color: '{text.color}',
    fontSize: '0.875rem',
    fontWeight: '500'
};

export const typedInput: SignaturePadTokenSections.TypedInput = {
    fontSize: '1.375rem'
};

export const toolbar: SignaturePadTokenSections.Toolbar = {
    gap: '0.25rem'
};

export const button: SignaturePadTokenSections.Button = {
    size: '2rem',
    padding: '0.5rem',
    gap: '0.375rem',
    borderRadius: '{content.border.radius}',
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    hoverBackground: '{content.hover.background}',
    fontSize: '0.875rem',
    fontWeight: '500',
    iconSize: '1rem',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const colorScheme: SignaturePadTokenSections.ColorScheme = {
    light: {
        root: {
            penColor: '{surface.900}'
        }
    },
    dark: {
        root: {
            penColor: '{surface.0}'
        }
    }
};

export default {
    root,
    tabList,
    tab,
    pad,
    baseline,
    placeholder,
    typedLabel,
    typedInput,
    toolbar,
    button,
    colorScheme
} satisfies SignaturePadDesignTokens;
