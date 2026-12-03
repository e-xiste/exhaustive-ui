import type { ImageEditorDesignTokens, ImageEditorTokenSections } from '@exhaustive-ui/themes/types/imageeditor';

export const root: ImageEditorTokenSections.Root = {
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    color: '{text.color}',
    height: '34rem',
    transitionDuration: '{transition.duration}',
    disabledOpacity: '{disabled.opacity}'
};

export const toolbar: ImageEditorTokenSections.Toolbar = {
    padding: '0.375rem',
    gap: '0.125rem'
};

export const toolbarButton: ImageEditorTokenSections.ToolbarButton = {
    size: '2.25rem',
    borderRadius: '{content.border.radius}',
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    hoverBackground: '{content.hover.background}',
    activeColor: '{highlight.color}',
    activeBackground: '{highlight.background}',
    iconSize: '1.125rem',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const panel: ImageEditorTokenSections.Panel = {
    width: '18rem',
    padding: '0.875rem',
    gap: '1rem',
    sheetMaxHeight: '55%',
    sheetShadow: '0 -6px 20px rgba(0, 0, 0, 0.16)'
};

export const label: ImageEditorTokenSections.Label = {
    color: '{text.color}',
    fontSize: '0.875rem',
    fontWeight: '500'
};

export const value: ImageEditorTokenSections.Value = {
    color: '{text.muted.color}',
    fontSize: '0.8125rem'
};

export const option: ImageEditorTokenSections.Option = {
    padding: '0.375rem 0.625rem',
    borderRadius: '{content.border.radius}',
    borderColor: '{content.border.color}',
    background: '{content.background}',
    color: '{text.color}',
    hoverBackground: '{content.hover.background}',
    checkedBackground: '{highlight.background}',
    checkedColor: '{highlight.color}',
    checkedBorderColor: '{primary.color}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const primaryButton: ImageEditorTokenSections.PrimaryButton = {
    background: '{primary.color}',
    color: '{primary.contrast.color}',
    hoverBackground: '{primary.hover.color}'
};

export const stage: ImageEditorTokenSections.Stage = {
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const message: ImageEditorTokenSections.Message = {
    gap: '0.75rem',
    padding: '1.5rem',
    color: '{text.muted.color}',
    fontSize: '0.875rem',
    dragBorderColor: '{primary.color}'
};

export const colorScheme: ImageEditorTokenSections.ColorScheme = {
    light: {
        root: {
            background: '{content.background}'
        },
        stage: {
            background: '{surface.100}'
        },
        errorIcon: {
            color: '{red.600}'
        }
    },
    dark: {
        root: {
            background: '{content.background}'
        },
        stage: {
            background: '{surface.950}'
        },
        errorIcon: {
            color: '{red.400}'
        }
    }
};

export default {
    root,
    toolbar,
    toolbarButton,
    panel,
    label,
    value,
    option,
    primaryButton,
    stage,
    message,
    colorScheme
} satisfies ImageEditorDesignTokens;
