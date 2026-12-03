import type { FormRendererDesignTokens, FormRendererTokenSections } from '@exhaustive-ui/themes/types/formrenderer';

export const root: FormRendererTokenSections.Root = {
    color: '{text.color}',
    gap: '1.5rem'
};

export const title: FormRendererTokenSections.Title = {
    fontSize: '1.25rem',
    fontWeight: '600'
};

export const description: FormRendererTokenSections.Description = {
    color: '{text.muted.color}'
};

export const section: FormRendererTokenSections.Section = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    padding: '0.5rem 1.25rem 1.25rem 1.25rem'
};

export const legend: FormRendererTokenSections.Legend = {
    padding: '0 0.5rem',
    fontSize: '1rem',
    fontWeight: '600',
    color: '{text.color}'
};

export const grid: FormRendererTokenSections.Grid = {
    columnGap: '1rem',
    rowGap: '1.25rem'
};

export const arrayItem: FormRendererTokenSections.ArrayItem = {
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    padding: '0.5rem 1rem 1rem 1rem'
};

export const option: FormRendererTokenSections.Option = {
    gap: '0.5rem'
};

export const error: FormRendererTokenSections.Error = {
    fontSize: '0.875rem'
};

export const errorSummary: FormRendererTokenSections.ErrorSummary = {
    borderRadius: '{content.border.radius}',
    padding: '1rem 1.25rem'
};

export const actions: FormRendererTokenSections.Actions = {
    gap: '0.5rem'
};

/* The colors of the colorScheme meet WCAG AA on their backgrounds in both schemes. */
export const colorScheme: FormRendererTokenSections.ColorScheme = {
    light: {
        arrayItem: {
            background: '{surface.50}'
        },
        error: {
            color: '{red.700}'
        },
        errorSummary: {
            background: '{red.50}',
            borderColor: '{red.400}',
            color: '{red.800}'
        }
    },
    dark: {
        arrayItem: {
            background: '{surface.950}'
        },
        error: {
            color: '{red.400}'
        },
        errorSummary: {
            background: 'color-mix(in srgb, {red.500}, transparent 84%)',
            borderColor: '{red.500}',
            color: '{red.200}'
        }
    }
};

export default {
    root,
    title,
    description,
    section,
    legend,
    grid,
    arrayItem,
    option,
    error,
    errorSummary,
    actions,
    colorScheme
} satisfies FormRendererDesignTokens;
