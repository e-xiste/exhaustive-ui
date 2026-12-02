import type { GaugeDesignTokens, GaugeTokenSections } from '@exhaustive-ui/themes/types/gauge';

export const root: GaugeTokenSections.Root = {
    size: '12rem',
    verticalSize: '18rem',
    gap: '0.5rem',
    color: '{text.color}',
    transitionDuration: '0.6s'
};

export const label: GaugeTokenSections.Label = {
    color: '{text.color}',
    fontSize: '0.875rem',
    fontWeight: '600'
};

export const value: GaugeTokenSections.Value = {
    background: '{primary.color}'
};

export const valueText: GaugeTokenSections.ValueText = {
    color: '{text.color}',
    fontWeight: '600',
    arcFontSize: '2.5rem',
    radialFontSize: '1.25rem',
    linearFontSize: '1rem'
};

export const rangeLabel: GaugeTokenSections.RangeLabel = {
    color: '{text.muted.color}',
    fontWeight: '500',
    fontSize: '0.875rem',
    smallFontSize: '0.75rem'
};

export const tickLabel: GaugeTokenSections.TickLabel = {
    color: '{text.muted.color}',
    fontSize: '0.6875rem'
};

export const needle: GaugeTokenSections.Needle = {
    background: '{text.color}'
};

export const pointer: GaugeTokenSections.Pointer = {
    background: '{text.color}'
};

/* The range colors are not the only information: the value and the label of its range are always displayed and read. */
export const colorScheme: GaugeTokenSections.ColorScheme = {
    light: {
        track: {
            background: '{surface.300}'
        },
        range: {
            successBackground: '{green.600}',
            infoBackground: '{sky.600}',
            warnBackground: '{amber.500}',
            dangerBackground: '{red.600}',
            secondaryBackground: '{surface.500}'
        },
        tick: {
            color: '{surface.500}'
        }
    },
    dark: {
        track: {
            background: '{surface.600}'
        },
        range: {
            successBackground: '{green.400}',
            infoBackground: '{sky.400}',
            warnBackground: '{amber.400}',
            dangerBackground: '{red.400}',
            secondaryBackground: '{surface.400}'
        },
        tick: {
            color: '{surface.400}'
        }
    }
};

export default {
    root,
    label,
    value,
    valueText,
    rangeLabel,
    tickLabel,
    needle,
    pointer,
    colorScheme
} satisfies GaugeDesignTokens;
