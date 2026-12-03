import type { FormBuilderDesignTokens, FormBuilderTokenSections } from '@exhaustive-ui/themes/types/formbuilder';

export const root: FormBuilderTokenSections.Root = {
    color: '{text.color}',
    gap: '1rem'
};

export const toolbar: FormBuilderTokenSections.Toolbar = {
    gap: '0.5rem'
};

export const panel: FormBuilderTokenSections.Panel = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    padding: '1rem',
    gap: '0.75rem'
};

export const panelTitle: FormBuilderTokenSections.PanelTitle = {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '{text.muted.color}'
};

export const paletteItem: FormBuilderTokenSections.PaletteItem = {
    background: '{content.background}',
    hoverBackground: '{content.hover.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    padding: '0.5rem 0.75rem',
    color: '{text.color}'
};

export const canvas: FormBuilderTokenSections.Canvas = {
    minHeight: '16rem'
};

export const canvasField: FormBuilderTokenSections.CanvasField = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    hoverBorderColor: '{surface.400}',
    selectedBorderColor: '{primary.color}',
    borderRadius: '{content.border.radius}',
    padding: '0.75rem',
    gap: '0.5rem'
};

export const placeholder: FormBuilderTokenSections.Placeholder = {
    borderColor: '{primary.color}'
};

export const emptyMessage: FormBuilderTokenSections.EmptyMessage = {
    color: '{text.muted.color}',
    padding: '2rem 1rem'
};

/* The colors of the colorScheme meet WCAG AA on their backgrounds in both schemes. */
export const colorScheme: FormBuilderTokenSections.ColorScheme = {
    light: {
        canvas: {
            background: '{surface.50}'
        },
        placeholder: {
            background: 'color-mix(in srgb, {primary.color}, transparent 92%)'
        }
    },
    dark: {
        canvas: {
            background: '{surface.950}'
        },
        placeholder: {
            background: 'color-mix(in srgb, {primary.color}, transparent 84%)'
        }
    }
};

export default {
    root,
    toolbar,
    panel,
    panelTitle,
    paletteItem,
    canvas,
    canvasField,
    placeholder,
    emptyMessage,
    colorScheme
} satisfies FormBuilderDesignTokens;
