import type { PdfViewerDesignTokens, PdfViewerTokenSections } from '@exhaustive-ui/themes/types/pdfviewer';

export const root: PdfViewerTokenSections.Root = {
    background: '{content.background}',
    color: '{text.color}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    height: '40rem',
    transitionDuration: '{form.field.transition.duration}'
};

export const toolbar: PdfViewerTokenSections.Toolbar = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    padding: '0.375rem 0.5rem',
    gap: '0.75rem',
    groupGap: '0.25rem'
};

export const toolbarButton: PdfViewerTokenSections.ToolbarButton = {
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    hoverBackground: '{content.hover.background}',
    pressedColor: '{text.color}',
    pressedBackground: '{content.hover.background}',
    size: '2.25rem',
    iconSize: '1.125rem',
    borderRadius: '{content.border.radius}',
    disabledOpacity: '{disabled.opacity}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const field: PdfViewerTokenSections.Field = {
    background: '{form.field.background}',
    color: '{form.field.color}',
    borderColor: '{form.field.border.color}',
    hoverBorderColor: '{form.field.hover.border.color}',
    focusBorderColor: '{form.field.focus.border.color}',
    placeholderColor: '{form.field.placeholder.color}',
    borderRadius: '{form.field.border.radius}',
    padding: '0.3125rem 0.5rem',
    fontSize: '0.875rem',
    focusRing: {
        width: '{form.field.focus.ring.width}',
        style: '{form.field.focus.ring.style}',
        color: '{form.field.focus.ring.color}',
        offset: '{form.field.focus.ring.offset}',
        shadow: '{form.field.focus.ring.shadow}'
    }
};

export const pageCount: PdfViewerTokenSections.PageCount = {
    color: '{text.muted.color}',
    fontSize: '0.875rem'
};

export const search: PdfViewerTokenSections.Search = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    padding: '0.375rem 0.5rem',
    gap: '0.25rem',
    inputWidth: '16rem'
};

export const matchCount: PdfViewerTokenSections.MatchCount = {
    color: '{text.muted.color}',
    fontSize: '0.875rem'
};

export const progress: PdfViewerTokenSections.Progress = {
    height: '0.1875rem',
    background: 'transparent',
    valueBackground: '{primary.color}'
};

export const document: PdfViewerTokenSections.Document = {
    padding: '1rem',
    gap: '1rem'
};

export const page: PdfViewerTokenSections.Page = {
    background: '#ffffff'
};

export const placeholder: PdfViewerTokenSections.Placeholder = {
    background: '{surface.100}',
    shineBackground: '{surface.50}'
};

export const highlight: PdfViewerTokenSections.Highlight = {
    background: 'color-mix(in srgb, {yellow.400}, transparent 50%)',
    currentBackground: 'color-mix(in srgb, {orange.500}, transparent 40%)',
    currentOutlineColor: '{orange.700}'
};

export const link: PdfViewerTokenSections.Link = {
    hoverBackground: 'color-mix(in srgb, {blue.500}, transparent 85%)',
    borderRadius: '2px',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const message: PdfViewerTokenSections.Message = {
    padding: '2.5rem 1rem',
    gap: '0.75rem',
    maxWidth: '26rem',
    color: '{text.color}',
    mutedColor: '{text.muted.color}',
    iconSize: '2rem',
    iconColor: '{text.muted.color}',
    titleFontWeight: '600'
};

export const passwordButton: PdfViewerTokenSections.PasswordButton = {
    background: '{primary.color}',
    color: '{primary.contrast.color}',
    hoverBackground: '{primary.hover.color}',
    borderRadius: '{form.field.border.radius}',
    padding: '0.3125rem 1rem',
    fontWeight: '500',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const colorScheme: PdfViewerTokenSections.ColorScheme = {
    light: {
        document: {
            background: '{surface.100}'
        },
        page: {
            shadow: '0 1px 3px 0 rgb(0 0 0 / 0.14), 0 1px 2px -1px rgb(0 0 0 / 0.1)'
        },
        message: {
            errorColor: '{red.700}'
        }
    },
    dark: {
        document: {
            background: '{surface.950}'
        },
        page: {
            shadow: '0 1px 3px 0 rgb(0 0 0 / 0.6), 0 0 0 1px rgb(255 255 255 / 0.06)'
        },
        message: {
            errorColor: '{red.400}'
        }
    }
};

export default {
    root,
    toolbar,
    toolbarButton,
    field,
    pageCount,
    search,
    matchCount,
    progress,
    document,
    page,
    placeholder,
    highlight,
    link,
    message,
    passwordButton,
    colorScheme
} satisfies PdfViewerDesignTokens;
