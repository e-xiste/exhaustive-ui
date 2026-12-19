import type { GanttDesignTokens, GanttTokenSections } from '@exhaustive-ui/themes/types/gantt';

export const root: GanttTokenSections.Root = {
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

export const toolbar: GanttTokenSections.Toolbar = {
    padding: '0.5rem 0.625rem',
    gap: '0.375rem',
    button: {
        size: '2rem',
        padding: '0 0.625rem',
        borderRadius: '{content.border.radius}',
        color: '{text.color}'
    }
};

export const header: GanttTokenSections.Header = {
    fontSize: '0.75rem'
};

export const list: GanttTokenSections.List = {
    cellPadding: '0 0.5rem',
    summaryFontWeight: '600'
};

export const row: GanttTokenSections.Row = {
    focusWidth: '2px',
    focusColor: '{primary.color}'
};

export const splitter: GanttTokenSections.Splitter = {
    size: '6px'
};

export const timeline: GanttTokenSections.Timeline = {};

export const bar: GanttTokenSections.Bar = {
    height: '1.125rem',
    borderRadius: '5px'
};

export const critical: GanttTokenSections.Critical = {};

export const summary: GanttTokenSections.Summary = {
    height: '0.4375rem'
};

export const milestone: GanttTokenSections.Milestone = {
    size: '0.875rem'
};

export const link: GanttTokenSections.Link = {
    width: '1.25px'
};

export const today: GanttTokenSections.Today = {
    width: '2px'
};

export const tooltip: GanttTokenSections.Tooltip = {
    padding: '0.1875rem 0.5rem',
    borderRadius: '6px',
    fontSize: '0.75rem'
};

export const statusBar: GanttTokenSections.StatusBar = {
    padding: '0 0.75rem',
    height: '2.25rem',
    gap: '0.875rem',
    fontSize: '0.75rem'
};

export const colorScheme: GanttTokenSections.ColorScheme = {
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
        header: {
            background: '{surface.50}',
            color: '{text.muted.color}',
            topColor: '{text.color}',
            borderColor: '{content.border.color}'
        },
        list: {
            background: '{content.background}',
            borderColor: '{content.border.color}',
            mutedColor: '{text.muted.color}'
        },
        row: {
            borderColor: '{surface.100}',
            hoverBackground: 'color-mix(in srgb, {surface.500}, transparent 94%)',
            selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 93%)',
            selectedColor: '{text.color}'
        },
        splitter: {
            hoverBackground: 'color-mix(in srgb, {primary.color}, transparent 75%)'
        },
        timeline: {
            nonWorkingBackground: '{surface.50}'
        },
        bar: {
            background: 'color-mix(in srgb, {primary.color} 14%, {content.background})',
            borderColor: 'color-mix(in srgb, {primary.color} 45%, {content.background})',
            progressBackground: '{primary.color}',
            labelColor: '{text.muted.color}',
            selectedColor: '{primary.color}',
            handleColor: '{surface.700}'
        },
        critical: {
            background: 'color-mix(in srgb, {orange.900} 14%, {content.background})',
            borderColor: 'color-mix(in srgb, {orange.900} 60%, {content.background})',
            progressBackground: 'color-mix(in srgb, {orange.900} 80%, #000000)',
            color: 'color-mix(in srgb, {orange.900} 80%, #000000)'
        },
        summary: {
            background: '{surface.700}'
        },
        milestone: {
            background: '{surface.700}'
        },
        link: {
            color: '{surface.500}',
            hoverColor: '{text.color}',
            selectedColor: '{primary.color}'
        },
        today: {
            color: '{blue.600}'
        },
        tooltip: {
            background: '{surface.900}',
            color: '{surface.0}'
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
        header: {
            background: '{surface.950}',
            color: '{text.muted.color}',
            topColor: '{text.color}',
            borderColor: '{content.border.color}'
        },
        list: {
            background: '{content.background}',
            borderColor: '{content.border.color}',
            mutedColor: '{text.muted.color}'
        },
        row: {
            borderColor: '{surface.800}',
            hoverBackground: 'color-mix(in srgb, {surface.0}, transparent 96%)',
            selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 86%)',
            selectedColor: '{text.color}'
        },
        splitter: {
            hoverBackground: 'color-mix(in srgb, {primary.color}, transparent 65%)'
        },
        timeline: {
            nonWorkingBackground: 'color-mix(in srgb, {surface.0}, transparent 96%)'
        },
        bar: {
            background: 'color-mix(in srgb, {primary.color} 22%, {content.background})',
            borderColor: 'color-mix(in srgb, {primary.color} 50%, {content.background})',
            progressBackground: '{primary.color}',
            labelColor: '{text.muted.color}',
            selectedColor: '{primary.color}',
            handleColor: '{surface.200}'
        },
        critical: {
            background: 'color-mix(in srgb, {orange.400} 20%, {content.background})',
            borderColor: 'color-mix(in srgb, {orange.400} 60%, {content.background})',
            progressBackground: '{orange.400}',
            color: '{orange.400}'
        },
        summary: {
            background: '{surface.300}'
        },
        milestone: {
            background: '{surface.300}'
        },
        link: {
            color: '{surface.400}',
            hoverColor: '{text.color}',
            selectedColor: '{primary.color}'
        },
        today: {
            color: '{blue.400}'
        },
        tooltip: {
            background: '{surface.0}',
            color: '{surface.900}'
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
    header,
    list,
    row,
    splitter,
    timeline,
    bar,
    critical,
    summary,
    milestone,
    link,
    today,
    tooltip,
    statusBar,
    colorScheme
} satisfies GanttDesignTokens;
