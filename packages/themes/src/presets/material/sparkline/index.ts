import type { SparklineDesignTokens, SparklineTokenSections } from '@exhaustive-ui/themes/types/sparkline';

export const root: SparklineTokenSections.Root = {
    padding: '0.125rem',
    borderRadius: '{border.radius.xs}'
};

export const focusRing: SparklineTokenSections.FocusRing = {
    width: '{focus.ring.width}',
    style: '{focus.ring.style}',
    color: '{focus.ring.color}',
    offset: '{focus.ring.offset}',
    shadow: '{focus.ring.shadow}'
};

export const line: SparklineTokenSections.Line = {
    width: '1.5px'
};

export const area: SparklineTokenSections.Area = {
    opacity: '0.18'
};

export const bar: SparklineTokenSections.Bar = {
    inactiveOpacity: '0.45'
};

export const referenceLine: SparklineTokenSections.ReferenceLine = {
    width: '1px'
};

export const target: SparklineTokenSections.Target = {
    width: '2px'
};

export const marker: SparklineTokenSections.Marker = {
    size: '5px'
};

export const activeMarker: SparklineTokenSections.ActiveMarker = {
    size: '8px'
};

export const tooltip: SparklineTokenSections.Tooltip = {
    padding: '0.25rem 0.5rem',
    borderRadius: '{overlay.popover.border.radius}',
    shadow: '{overlay.popover.shadow}',
    fontSize: '0.75rem',
    maxWidth: '12.5rem',
    gutter: '0.375rem'
};

/* Graphical parts keep a 3:1 contrast with the surface, as WCAG 1.4.11 asks for. */
export const colorScheme: SparklineTokenSections.ColorScheme = {
    light: {
        root: {
            color: '{primary.color}',
            negativeColor: '{red.600}'
        },
        baseline: {
            color: '{surface.400}'
        },
        referenceLine: {
            color: '{surface.500}'
        },
        target: {
            color: '{surface.900}'
        },
        range: {
            firstBackground: '{surface.300}',
            secondBackground: '{surface.200}',
            thirdBackground: '{surface.100}'
        },
        marker: {
            color: '{primary.color}',
            minColor: '{red.600}',
            maxColor: '{green.600}'
        },
        tooltip: {
            background: '{surface.600}',
            color: '{surface.0}'
        }
    },
    dark: {
        root: {
            color: '{primary.color}',
            negativeColor: '{red.400}'
        },
        baseline: {
            color: '{surface.500}'
        },
        referenceLine: {
            color: '{surface.400}'
        },
        target: {
            color: '{surface.0}'
        },
        range: {
            firstBackground: '{surface.600}',
            secondBackground: '{surface.700}',
            thirdBackground: '{surface.800}'
        },
        marker: {
            color: '{primary.color}',
            minColor: '{red.400}',
            maxColor: '{green.400}'
        },
        tooltip: {
            background: '{surface.600}',
            color: '{surface.0}'
        }
    }
};

export default {
    root,
    focusRing,
    line,
    area,
    bar,
    referenceLine,
    target,
    marker,
    activeMarker,
    tooltip,
    colorScheme
} satisfies SparklineDesignTokens;
