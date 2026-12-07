import type { CalendarHeatmapDesignTokens, CalendarHeatmapTokenSections } from '@exhaustive-ui/themes/types/calendarheatmap';

export const root: CalendarHeatmapTokenSections.Root = {
    gap: '0.5rem',
    fontSize: '0.75rem'
};

export const axis: CalendarHeatmapTokenSections.Axis = {
    color: '{text.muted.color}'
};

export const day: CalendarHeatmapTokenSections.Day = {
    borderRadius: '2px'
};

export const focusRing: CalendarHeatmapTokenSections.FocusRing = {
    width: '2px',
    color: '{focus.ring.color}'
};

export const legend: CalendarHeatmapTokenSections.Legend = {
    gap: '0.25rem',
    color: '{text.muted.color}',
    swatchSize: '0.75rem'
};

export const tooltip: CalendarHeatmapTokenSections.Tooltip = {
    padding: '0.25rem 0.5rem',
    borderRadius: '{overlay.popover.border.radius}',
    shadow: '{overlay.popover.shadow}',
    fontSize: '0.75rem',
    maxWidth: '18rem',
    gutter: '0.375rem'
};

/*
 * The levels mix two shades of the primary color. Colors are never the only cue:
 * every day has its date and value in its accessible name and in the tooltip.
 */
export const colorScheme: CalendarHeatmapTokenSections.ColorScheme = {
    light: {
        day: {
            emptyBackground: '{surface.100}',
            emptyBorderColor: '{surface.200}',
            hoverBorderColor: '{surface.900}'
        },
        scale: {
            lowColor: '{primary.200}',
            highColor: '{primary.800}'
        },
        tooltip: {
            background: '{surface.700}',
            color: '{surface.0}'
        }
    },
    dark: {
        day: {
            emptyBackground: '{surface.800}',
            emptyBorderColor: '{surface.700}',
            hoverBorderColor: '{surface.0}'
        },
        scale: {
            lowColor: '{primary.700}',
            highColor: '{primary.200}'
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
    day,
    focusRing,
    legend,
    tooltip,
    colorScheme
} satisfies CalendarHeatmapDesignTokens;
