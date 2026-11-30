import type { JsonViewerDesignTokens, JsonViewerTokenSections } from '@exhaustive-ui/themes/types/jsonviewer';

export const root: JsonViewerTokenSections.Root = {
    background: '{content.background}',
    color: '{text.color}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
    fontSize: '0.875rem',
    lineHeight: '1.5'
};

export const toolbar: JsonViewerTokenSections.Toolbar = {
    padding: '0.5rem',
    gap: '0.5rem',
    borderColor: '{content.border.color}'
};

export const filterInput: JsonViewerTokenSections.FilterInput = {
    background: '{form.field.background}',
    color: '{form.field.color}',
    borderColor: '{form.field.border.color}',
    hoverBorderColor: '{form.field.hover.border.color}',
    focusBorderColor: '{form.field.focus.border.color}',
    placeholderColor: '{form.field.placeholder.color}',
    iconColor: '{form.field.icon.color}',
    borderRadius: '{form.field.border.radius}',
    padding: '0.375rem 0.625rem',
    width: '16rem',
    focusRing: {
        width: '{form.field.focus.ring.width}',
        style: '{form.field.focus.ring.style}',
        color: '{form.field.focus.ring.color}',
        offset: '{form.field.focus.ring.offset}',
        shadow: '{form.field.focus.ring.shadow}'
    }
};

export const matchCount: JsonViewerTokenSections.MatchCount = {
    color: '{text.muted.color}'
};

export const toolbarButton: JsonViewerTokenSections.ToolbarButton = {
    color: '{text.color}',
    hoverColor: '{text.color}',
    hoverBackground: '{content.hover.background}',
    padding: '0.375rem 0.625rem',
    borderRadius: '{content.border.radius}',
    iconSize: '1rem',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const tree: JsonViewerTokenSections.Tree = {
    padding: '0.5rem'
};

export const node: JsonViewerTokenSections.Node = {
    padding: '0.125rem 0.375rem',
    gap: '0.375rem',
    indent: '1.25rem',
    borderRadius: '{content.border.radius}',
    hoverBackground: '{content.hover.background}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '-1px',
        shadow: '{focus.ring.shadow}'
    }
};

export const toggler: JsonViewerTokenSections.Toggler = {
    color: '{text.muted.color}',
    size: '1rem'
};

export const key: JsonViewerTokenSections.Key = {
    fontWeight: '500'
};

export const highlight: JsonViewerTokenSections.Highlight = {
    borderRadius: '2px'
};

export const moreButton: JsonViewerTokenSections.MoreButton = {
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    borderRadius: '{content.border.radius}',
    padding: '0 0.375rem'
};

export const copyButton: JsonViewerTokenSections.CopyButton = {
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    hoverBackground: '{content.hover.background}',
    size: '1.5rem',
    iconSize: '0.875rem',
    borderRadius: '{content.border.radius}'
};

export const error: JsonViewerTokenSections.Error = {
    padding: '0.75rem 1rem',
    gap: '0.375rem',
    borderRadius: '{content.border.radius}'
};

export const emptyMessage: JsonViewerTokenSections.EmptyMessage = {
    color: '{text.muted.color}',
    padding: '0.75rem 1rem'
};

export const colorScheme: JsonViewerTokenSections.ColorScheme = {
    light: {
        key: {
            color: '{purple.700}'
        },
        value: {
            stringColor: '{green.700}',
            numberColor: '{blue.700}',
            booleanColor: '{orange.700}',
            nullColor: '{surface.600}',
            otherColor: '{pink.700}'
        },
        summary: {
            color: '{surface.600}'
        },
        node: {
            currentMatchBackground: '{yellow.50}'
        },
        highlight: {
            background: '{yellow.200}',
            color: '{surface.900}',
            currentBackground: '{yellow.400}',
            currentColor: '{surface.900}'
        },
        copyButton: {
            copiedColor: '{green.700}'
        },
        error: {
            background: '{red.50}',
            borderColor: '{red.200}',
            color: '{red.800}',
            markBackground: '{red.200}'
        }
    },
    dark: {
        key: {
            color: '{purple.300}'
        },
        value: {
            stringColor: '{green.300}',
            numberColor: '{blue.300}',
            booleanColor: '{orange.300}',
            nullColor: '{surface.400}',
            otherColor: '{pink.300}'
        },
        summary: {
            color: '{surface.400}'
        },
        node: {
            currentMatchBackground: 'color-mix(in srgb, {yellow.400}, transparent 88%)'
        },
        highlight: {
            background: 'color-mix(in srgb, {yellow.400}, transparent 65%)',
            color: '{surface.0}',
            currentBackground: '{yellow.400}',
            currentColor: '{surface.950}'
        },
        copyButton: {
            copiedColor: '{green.400}'
        },
        error: {
            background: 'color-mix(in srgb, {red.500}, transparent 88%)',
            borderColor: 'color-mix(in srgb, {red.700}, transparent 64%)',
            color: '{red.300}',
            markBackground: 'color-mix(in srgb, {red.400}, transparent 60%)'
        }
    }
};

export default {
    root,
    toolbar,
    filterInput,
    matchCount,
    toolbarButton,
    tree,
    node,
    toggler,
    key,
    highlight,
    moreButton,
    copyButton,
    error,
    emptyMessage,
    colorScheme
} satisfies JsonViewerDesignTokens;
