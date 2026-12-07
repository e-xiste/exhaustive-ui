import type { HeatmapDesignTokens, HeatmapTokenSections } from '@exhaustive-ui/themes/types/heatmap';

export const root: HeatmapTokenSections.Root = {
    gap: '0.75rem',
    fontSize: '0.75rem'
};

export const axis: HeatmapTokenSections.Axis = {
    color: '{text.muted.color}'
};

export const cell: HeatmapTokenSections.Cell = {
    borderRadius: '{border.radius.xs}',
    labelFontSize: '0.75rem',
    labelFontWeight: '500'
};

export const focusRing: HeatmapTokenSections.FocusRing = {
    width: '2px',
    color: '{focus.ring.color}'
};

export const legend: HeatmapTokenSections.Legend = {
    gap: '0.25rem',
    color: '{text.muted.color}',
    swatchWidth: '1rem',
    swatchHeight: '0.75rem',
    swatchBorderRadius: '{border.radius.xs}'
};

export const tooltip: HeatmapTokenSections.Tooltip = {
    padding: '0.25rem 0.5rem',
    borderRadius: '{overlay.popover.border.radius}',
    shadow: '{overlay.popover.shadow}',
    fontSize: '0.75rem',
    maxWidth: '16rem',
    gutter: '0.375rem'
};

/*
 * The levels mix two shades of the primary color, or two colors around a neutral middle for a diverging scale.
 * The values are black or white, whichever contrasts most with their level, in browsers with relative colors;
 * elsewhere the label colors below follow the tone of the level, low, medium or high.
 * Colors are never the only cue: every cell has its value in its accessible name and in the tooltip.
 */
export const colorScheme: HeatmapTokenSections.ColorScheme = {
    light: {
        cell: {
            emptyBackground: '{surface.50}',
            emptyBorderColor: '{surface.400}',
            hoverBorderColor: '{surface.900}',
            labelColor: '{surface.900}',
            labelMediumColor: '{surface.900}',
            labelStrongColor: '{surface.0}'
        },
        scale: {
            lowColor: '{primary.100}',
            highColor: '{primary.800}'
        },
        diverging: {
            negativeColor: '{orange.700}',
            middleColor: '{surface.100}',
            positiveColor: '{primary.800}'
        },
        tooltip: {
            background: '{surface.700}',
            color: '{surface.0}'
        }
    },
    dark: {
        cell: {
            emptyBackground: '{surface.900}',
            emptyBorderColor: '{surface.500}',
            hoverBorderColor: '{surface.0}',
            labelColor: '{surface.0}',
            labelMediumColor: '{surface.950}',
            labelStrongColor: '{surface.950}'
        },
        scale: {
            lowColor: '{primary.950}',
            highColor: '{primary.200}'
        },
        diverging: {
            negativeColor: '{orange.300}',
            middleColor: '{surface.800}',
            positiveColor: '{primary.200}'
        },
        tooltip: {
            background: '{surface.700}',
            color: '{surface.0}'
        }
    }
};

export default {
    root,
    axis,
    cell,
    focusRing,
    legend,
    tooltip,
    colorScheme
} satisfies HeatmapDesignTokens;
