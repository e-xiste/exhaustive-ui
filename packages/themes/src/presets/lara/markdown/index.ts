import type { MarkdownDesignTokens, MarkdownTokenSections } from '@exhaustive-ui/themes/types/markdown';

export const root: MarkdownTokenSections.Root = {
    color: '{text.color}',
    lineHeight: '1.7',
    gap: '1rem'
};

export const heading: MarkdownTokenSections.Heading = {
    color: '{text.color}',
    fontWeight: '600',
    lineHeight: '1.25',
    marginTop: '0.5rem',
    h1: {
        fontSize: '2em'
    },
    h2: {
        fontSize: '1.5em'
    },
    h3: {
        fontSize: '1.25em'
    },
    h4: {
        fontSize: '1.125em'
    },
    h5: {
        fontSize: '1em'
    },
    h6: {
        fontSize: '0.875em'
    }
};

export const anchor: MarkdownTokenSections.Anchor = {
    color: '{text.muted.color}',
    hoverColor: '{primary.color}',
    gap: '0.375em',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const link: MarkdownTokenSections.Link = {
    color: '{primary.color}',
    hoverColor: '{primary.hover.color}',
    textDecoration: 'underline',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const list: MarkdownTokenSections.List = {
    indent: '1.5em',
    itemGap: '0.25em'
};

export const taskCheckbox: MarkdownTokenSections.TaskCheckbox = {
    accentColor: '{primary.color}',
    gap: '0.5em'
};

export const blockquote: MarkdownTokenSections.Blockquote = {
    color: '{text.muted.color}',
    borderWidth: '4px',
    padding: '0 0 0 1rem'
};

export const table: MarkdownTokenSections.Table = {
    borderColor: '{content.border.color}',
    cellPadding: '0.5rem 0.75rem',
    headerColor: '{text.color}',
    headerFontWeight: '600',
    borderRadius: '{content.border.radius}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const code: MarkdownTokenSections.Code = {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
    fontSize: '0.875em',
    padding: '0.125em 0.375em',
    borderRadius: '{border.radius.sm}'
};

export const codeBlock: MarkdownTokenSections.CodeBlock = {
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    padding: '0.875rem 1rem',
    fontSize: '0.875rem',
    lineHeight: '1.6',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const codeHeader: MarkdownTokenSections.CodeHeader = {
    color: '{text.muted.color}',
    borderColor: '{content.border.color}',
    padding: '0.25rem 0.375rem 0.25rem 1rem',
    fontSize: '0.75rem',
    gap: '0.5rem'
};

export const copyButton: MarkdownTokenSections.CopyButton = {
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    padding: '0.25rem 0.5rem',
    borderRadius: '{content.border.radius}',
    gap: '0.375rem',
    iconSize: '0.875rem',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const lineNumbers: MarkdownTokenSections.LineNumbers = {
    gap: '1rem'
};

export const highlight: MarkdownTokenSections.Highlight = {};

export const separator: MarkdownTokenSections.Separator = {
    borderColor: '{content.border.color}',
    borderWidth: '1px'
};

export const image: MarkdownTokenSections.Image = {
    borderRadius: '{content.border.radius}'
};

export const caret: MarkdownTokenSections.Caret = {
    color: '{primary.color}',
    width: '0.5em'
};

export const colorScheme: MarkdownTokenSections.ColorScheme = {
    light: {
        blockquote: {
            borderColor: '{surface.300}'
        },
        table: {
            headerBackground: '{surface.100}',
            stripedBackground: '{surface.50}'
        },
        code: {
            background: '{surface.100}',
            color: '{surface.800}'
        },
        codeBlock: {
            background: '{surface.50}',
            color: '{surface.800}'
        },
        codeHeader: {
            background: '{surface.100}'
        },
        copyButton: {
            hoverBackground: '{surface.200}',
            copiedColor: '{green.800}'
        },
        lineNumbers: {
            color: '{surface.600}'
        },
        highlight: {
            keyword: '{purple.700}',
            string: '{green.700}',
            number: '{orange.700}',
            comment: '{surface.600}',
            title: '{blue.700}',
            type: '{cyan.700}',
            attribute: '{sky.700}',
            variable: '{red.700}',
            tag: '{pink.700}',
            meta: '{surface.600}',
            addition: '{green.800}',
            additionBackground: '{green.50}',
            deletion: '{red.800}',
            deletionBackground: '{red.50}'
        }
    },
    dark: {
        blockquote: {
            borderColor: '{surface.600}'
        },
        table: {
            headerBackground: '{surface.800}',
            stripedBackground: 'color-mix(in srgb, {surface.800}, transparent 50%)'
        },
        code: {
            background: '{surface.800}',
            color: '{surface.100}'
        },
        codeBlock: {
            background: '{surface.950}',
            color: '{surface.100}'
        },
        codeHeader: {
            background: '{surface.900}'
        },
        copyButton: {
            hoverBackground: '{surface.800}',
            copiedColor: '{green.400}'
        },
        lineNumbers: {
            color: '{surface.400}'
        },
        highlight: {
            keyword: '{purple.300}',
            string: '{green.300}',
            number: '{orange.300}',
            comment: '{surface.400}',
            title: '{blue.300}',
            type: '{cyan.300}',
            attribute: '{sky.300}',
            variable: '{red.300}',
            tag: '{pink.300}',
            meta: '{surface.400}',
            addition: '{green.300}',
            additionBackground: 'color-mix(in srgb, {green.400}, transparent 88%)',
            deletion: '{red.300}',
            deletionBackground: 'color-mix(in srgb, {red.400}, transparent 88%)'
        }
    }
};

export default {
    root,
    heading,
    anchor,
    link,
    list,
    taskCheckbox,
    blockquote,
    table,
    code,
    codeBlock,
    codeHeader,
    copyButton,
    lineNumbers,
    highlight,
    separator,
    image,
    caret,
    colorScheme
} satisfies MarkdownDesignTokens;
