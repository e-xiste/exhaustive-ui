import type { PivotGridDesignTokens, PivotGridTokenSections } from '@exhaustive-ui/themes/types/pivotgrid';

export const root: PivotGridTokenSections.Root = {
    background: '{content.background}',
    color: '{text.color}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    fontSize: '0.8125rem',
    transitionDuration: '{transition.duration}',
    disabledOpacity: '{disabled.opacity}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    },
    sm: {
        fontSize: '0.75rem'
    },
    lg: {
        fontSize: '0.875rem'
    }
};

export const toolbar: PivotGridTokenSections.Toolbar = {
    padding: '0.5rem 0.625rem',
    gap: '0.375rem',
    button: {
        size: '2rem',
        padding: '0 0.625rem',
        borderRadius: '{content.border.radius}',
        color: '{text.color}'
    }
};

export const fieldPanel: PivotGridTokenSections.FieldPanel = {
    width: '15.25rem',
    padding: '0.75rem',
    gap: '0.875rem'
};

export const zone: PivotGridTokenSections.Zone = {
    padding: '0.25rem',
    gap: '0.25rem',
    minHeight: '2.125rem',
    borderRadius: '{content.border.radius}'
};

export const chip: PivotGridTokenSections.Chip = {
    height: '1.875rem',
    gap: '0.25rem',
    borderRadius: '6px',
    button: {
        size: '1.625rem',
        borderRadius: '6px'
    }
};

export const header: PivotGridTokenSections.Header = {
    fontSize: '0.75rem',
    fontWeight: '500'
};

export const row: PivotGridTokenSections.Row = {};

export const cell: PivotGridTokenSections.Cell = {
    padding: '0 0.75rem'
};

export const group: PivotGridTokenSections.Group = {
    fontWeight: '600'
};

export const total: PivotGridTokenSections.Total = {};

export const focus: PivotGridTokenSections.Focus = {
    width: '2px',
    color: '{primary.color}'
};

export const heatmap: PivotGridTokenSections.Heatmap = {};

export const statusBar: PivotGridTokenSections.StatusBar = {
    padding: '0 0.75rem',
    height: '2.25rem',
    gap: '0.875rem',
    fontSize: '0.75rem'
};

export const colorScheme: PivotGridTokenSections.ColorScheme = {
    light: {
        toolbar: {
            background: '{content.background}',
            borderColor: '{content.border.color}',
            button: {
                hoverBackground: '{surface.100}',
                pressedBackground: 'color-mix(in srgb, {primary.color}, transparent 90%)',
                pressedColor: '{primary.700}'
            }
        },
        fieldPanel: {
            background: '{surface.50}',
            borderColor: '{content.border.color}',
            titleColor: '{text.muted.color}'
        },
        zone: {
            borderColor: '{content.border.color}',
            overBackground: 'color-mix(in srgb, {primary.color}, transparent 94%)',
            overBorderColor: '{primary.color}',
            emptyColor: '{text.muted.color}',
            dropColor: '{primary.color}'
        },
        chip: {
            background: '{content.background}',
            borderColor: '{content.border.color}',
            color: '{text.color}',
            button: {
                color: '{text.muted.color}',
                hoverBackground: '{surface.100}',
                hoverColor: '{text.color}',
                activeColor: '{primary.700}'
            }
        },
        header: {
            background: '{surface.50}',
            color: '{text.muted.color}',
            strongColor: '{text.color}',
            borderColor: '{content.border.color}',
            hoverBackground: '{surface.100}',
            sortedColor: '{primary.700}'
        },
        row: {
            borderColor: '{surface.100}',
            hoverBackground: 'color-mix(in srgb, {surface.500}, transparent 94%)'
        },
        cell: {
            selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 88%)',
            selectedColor: '{text.color}',
            emptyColor: '{text.muted.color}'
        },
        total: {
            background: '{surface.50}'
        },
        heatmap: {
            color: '{blue.500}'
        },
        statusBar: {
            background: '{content.background}',
            borderColor: '{content.border.color}',
            color: '{text.muted.color}',
            valueColor: '{text.color}'
        }
    },
    dark: {
        toolbar: {
            background: '{content.background}',
            borderColor: '{content.border.color}',
            button: {
                hoverBackground: '{surface.800}',
                pressedBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
                pressedColor: '{primary.200}'
            }
        },
        fieldPanel: {
            background: '{surface.950}',
            borderColor: '{content.border.color}',
            titleColor: '{text.muted.color}'
        },
        zone: {
            borderColor: '{content.border.color}',
            overBackground: 'color-mix(in srgb, {primary.color}, transparent 88%)',
            overBorderColor: '{primary.color}',
            emptyColor: '{text.muted.color}',
            dropColor: '{primary.color}'
        },
        chip: {
            background: '{surface.900}',
            borderColor: '{content.border.color}',
            color: '{text.color}',
            button: {
                color: '{text.muted.color}',
                hoverBackground: '{surface.800}',
                hoverColor: '{text.color}',
                activeColor: '{primary.300}'
            }
        },
        header: {
            background: '{surface.950}',
            color: '{text.muted.color}',
            strongColor: '{text.color}',
            borderColor: '{content.border.color}',
            hoverBackground: '{surface.800}',
            sortedColor: '{primary.300}'
        },
        row: {
            borderColor: '{surface.800}',
            hoverBackground: 'color-mix(in srgb, {surface.0}, transparent 96%)'
        },
        cell: {
            selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 80%)',
            selectedColor: '{text.color}',
            emptyColor: '{text.muted.color}'
        },
        total: {
            background: 'color-mix(in srgb, {surface.0}, transparent 97%)'
        },
        heatmap: {
            color: '{blue.400}'
        },
        statusBar: {
            background: '{content.background}',
            borderColor: '{content.border.color}',
            color: '{text.muted.color}',
            valueColor: '{text.color}'
        }
    }
};

export default {
    root,
    toolbar,
    fieldPanel,
    zone,
    chip,
    header,
    row,
    cell,
    group,
    total,
    focus,
    heatmap,
    statusBar,
    colorScheme
} satisfies PivotGridDesignTokens;
