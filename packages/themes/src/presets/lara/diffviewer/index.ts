import type { DiffViewerDesignTokens, DiffViewerTokenSections } from '@exhaustive-ui/themes/types/diffviewer';

export const root: DiffViewerTokenSections.Root = {
    background: '{content.background}',
    color: '{text.color}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    transitionDuration: '{transition.duration}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const header: DiffViewerTokenSections.Header = {
    borderColor: '{content.border.color}',
    padding: '0.5rem 0.75rem',
    gap: '0.75rem',
    fontSize: '0.875rem',
    title: {
        fontWeight: '600'
    }
};

export const button: DiffViewerTokenSections.Button = {
    size: '2rem',
    padding: '0.25rem 0.75rem',
    color: '{text.color}',
    hoverColor: '{text.color}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}'
};

export const code: DiffViewerTokenSections.Code = {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
    fontSize: '0.8125rem',
    lineHeight: '1.6',
    padding: '0.75rem'
};

export const lineNumber: DiffViewerTokenSections.LineNumber = {
    width: '3.5rem',
    padding: '0.5rem'
};

export const marker: DiffViewerTokenSections.Marker = {
    width: '1.5rem'
};

export const columnHeader: DiffViewerTokenSections.ColumnHeader = {
    color: '{text.color}',
    fontWeight: '600',
    padding: '0.5rem 0.75rem'
};

export const gap: DiffViewerTokenSections.Gap = {
    padding: '0.25rem 0.5rem',
    fontSize: '0.8125rem',
    button: {
        size: '1.75rem',
        padding: '0.125rem 0.5rem'
    }
};

export const hunkHeader: DiffViewerTokenSections.HunkHeader = {
    color: '{text.color}',
    padding: '0.375rem 0.75rem',
    gap: '0.75rem',
    fontSize: '0.8125rem'
};

export const current: DiffViewerTokenSections.Current = {
    borderColor: '{primary.color}'
};

export const highlight: DiffViewerTokenSections.Highlight = {};

export const colorScheme: DiffViewerTokenSections.ColorScheme = {
    light: {
        header: {
            background: '{surface.50}',
            mutedColor: '{surface.600}'
        },
        button: {
            hoverBackground: '{surface.100}',
            activeColor: '{surface.0}'
        },
        lineNumber: {
            color: '{surface.600}'
        },
        columnHeader: {
            background: '{surface.50}'
        },
        gap: {
            background: '{surface.50}',
            color: '{surface.700}'
        },
        hunkHeader: {
            background: '{surface.100}'
        },
        emptyCell: {
            background: '{surface.50}'
        },
        added: {
            background: 'color-mix(in srgb, {green.500}, transparent 88%)',
            lineNumberBackground: 'color-mix(in srgb, {green.500}, transparent 80%)',
            lineNumberColor: '{green.900}',
            inlineBackground: 'color-mix(in srgb, {green.500}, transparent 68%)',
            markerColor: '{green.700}'
        },
        removed: {
            background: 'color-mix(in srgb, {red.500}, transparent 90%)',
            lineNumberBackground: 'color-mix(in srgb, {red.500}, transparent 82%)',
            lineNumberColor: '{red.900}',
            inlineBackground: 'color-mix(in srgb, {red.500}, transparent 72%)',
            markerColor: '{red.700}'
        },
        highlight: {
            keyword: '{purple.800}',
            string: '{indigo.800}',
            number: '{orange.800}',
            comment: '{surface.600}',
            title: '{blue.800}',
            type: '{cyan.800}',
            attribute: '{sky.800}',
            variable: '{red.800}',
            tag: '{pink.800}',
            meta: '{surface.600}'
        }
    },
    dark: {
        header: {
            background: '{surface.800}',
            mutedColor: '{surface.400}'
        },
        button: {
            hoverBackground: '{surface.700}',
            activeColor: '{surface.950}'
        },
        lineNumber: {
            color: '{surface.400}'
        },
        columnHeader: {
            background: '{surface.800}'
        },
        gap: {
            background: 'color-mix(in srgb, {surface.800}, transparent 40%)',
            color: '{surface.200}'
        },
        hunkHeader: {
            background: '{surface.800}'
        },
        emptyCell: {
            background: 'color-mix(in srgb, {surface.800}, transparent 50%)'
        },
        added: {
            background: 'color-mix(in srgb, {green.400}, transparent 86%)',
            lineNumberBackground: 'color-mix(in srgb, {green.400}, transparent 80%)',
            lineNumberColor: '{green.200}',
            inlineBackground: 'color-mix(in srgb, {green.400}, transparent 62%)',
            markerColor: '{green.300}'
        },
        removed: {
            background: 'color-mix(in srgb, {red.400}, transparent 86%)',
            lineNumberBackground: 'color-mix(in srgb, {red.400}, transparent 80%)',
            lineNumberColor: '{red.200}',
            inlineBackground: 'color-mix(in srgb, {red.400}, transparent 62%)',
            markerColor: '{red.300}'
        },
        highlight: {
            keyword: '{purple.300}',
            string: '{indigo.300}',
            number: '{orange.300}',
            comment: '{surface.400}',
            title: '{blue.300}',
            type: '{cyan.300}',
            attribute: '{sky.300}',
            variable: '{red.300}',
            tag: '{pink.300}',
            meta: '{surface.400}'
        }
    }
};

export default {
    root,
    header,
    button,
    code,
    lineNumber,
    marker,
    columnHeader,
    gap,
    hunkHeader,
    current,
    highlight,
    colorScheme
} satisfies DiffViewerDesignTokens;
