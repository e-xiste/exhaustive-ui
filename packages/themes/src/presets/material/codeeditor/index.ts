import type { CodeEditorDesignTokens, CodeEditorTokenSections } from '@exhaustive-ui/themes/types/codeeditor';

export const root: CodeEditorTokenSections.Root = {
    background: '{form.field.background}',
    filledBackground: '{form.field.filled.background}',
    color: '{text.color}',
    borderColor: '{form.field.border.color}',
    hoverBorderColor: '{form.field.hover.border.color}',
    focusBorderColor: '{form.field.focus.border.color}',
    invalidBorderColor: '{form.field.invalid.border.color}',
    borderRadius: '{border.radius.xl}',
    shadow: '{form.field.shadow}',
    transitionDuration: '{form.field.transition.duration}',
    focusRing: {
        width: '{form.field.focus.ring.width}',
        style: '{form.field.focus.ring.style}',
        color: '{form.field.focus.ring.color}',
        offset: '{form.field.focus.ring.offset}',
        shadow: '{form.field.focus.ring.shadow}'
    }
};

export const toolbar: CodeEditorTokenSections.Toolbar = {
    background: 'transparent',
    padding: '0.5rem 0.625rem',
    gap: '0.375rem'
};

export const button: CodeEditorTokenSections.Button = {
    height: '2rem',
    paddingX: '0.625rem',
    borderRadius: '{content.border.radius}',
    color: '{text.color}',
    activeColor: '{text.color}',
    disabledColor: '{form.field.disabled.color}',
    fontSize: '0.8125rem',
    iconSize: '1rem',
    primaryBackground: '{primary.color}',
    primaryHoverBackground: '{primary.hover.color}',
    primaryColor: '{primary.contrast.color}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const input: CodeEditorTokenSections.Input = {
    background: '{form.field.background}',
    color: '{form.field.color}',
    borderColor: '{form.field.border.color}'
};

export const code: CodeEditorTokenSections.Code = {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
    fontSize: '0.8125rem',
    lineHeight: '1.7',
    paddingX: '1.5rem',
    paddingY: '0.5rem',
    minHeight: '6rem',
    cursorColor: '{text.color}',
    sm: {
        fontSize: '0.75rem'
    },
    lg: {
        fontSize: '0.9375rem'
    }
};

export const gutter: CodeEditorTokenSections.Gutter = {
    activeColor: '{text.color}'
};

export const bracket: CodeEditorTokenSections.Bracket = {
    background: 'transparent'
};

export const overlay: CodeEditorTokenSections.Overlay = {
    background: '{overlay.select.background}',
    color: '{overlay.select.color}',
    borderColor: '{overlay.select.border.color}',
    borderRadius: '{overlay.select.border.radius}',
    shadow: '{overlay.select.shadow}',
    selectedColor: '{text.color}'
};

export const problem: CodeEditorTokenSections.Problem = {
    panelMaxHeight: '10rem'
};

export const statusBar: CodeEditorTokenSections.StatusBar = {
    gap: '0.25rem 0.75rem',
    padding: '0.125rem 0.75rem',
    fontSize: '0.75rem'
};

export const colorScheme: CodeEditorTokenSections.ColorScheme = {
    light: {
        root: {
            disabledBackground: '{surface.100}'
        },
        panel: {
            background: '{surface.50}',
            mutedColor: '{surface.600}'
        },
        button: {
            hoverBackground: '{surface.100}',
            activeBackground: '{surface.200}'
        },
        input: {
            placeholderColor: '{surface.600}'
        },
        code: {
            placeholderColor: '{surface.600}'
        },
        gutter: {
            color: '{surface.600}'
        },
        activeLine: {
            background: 'color-mix(in srgb, {surface.900}, transparent 96%)'
        },
        selection: {
            background: 'color-mix(in srgb, {violet.500}, transparent 82%)',
            matchBackground: 'color-mix(in srgb, {violet.500}, transparent 90%)'
        },
        bracket: {
            borderColor: '{surface.500}'
        },
        search: {
            matchBackground: '{amber.200}',
            matchColor: '{surface.900}'
        },
        added: {
            background: 'color-mix(in srgb, {green.500}, transparent 88%)',
            color: '{green.800}'
        },
        removed: {
            background: 'color-mix(in srgb, {red.500}, transparent 90%)',
            color: '{red.900}'
        },
        overlay: {
            selectedBackground: '{surface.200}',
            detailColor: '{surface.600}'
        },
        problem: {
            errorColor: '{red.700}',
            warningColor: '{amber.950}',
            infoColor: '{sky.900}'
        },
        statusBar: {
            color: '{surface.600}'
        },
        syntax: {
            keywordColor: '{purple.800}',
            stringColor: '{pink.900}',
            numberColor: '{blue.900}',
            commentColor: '{surface.600}',
            propertyColor: '{indigo.800}',
            functionColor: '{sky.900}',
            typeColor: '{cyan.900}'
        }
    },
    dark: {
        root: {
            disabledBackground: '{surface.900}'
        },
        panel: {
            background: '{surface.900}',
            mutedColor: '{surface.400}'
        },
        button: {
            hoverBackground: '{surface.800}',
            activeBackground: '{surface.700}'
        },
        input: {
            placeholderColor: '{surface.400}'
        },
        code: {
            placeholderColor: 'color-mix(in srgb, {surface.300}, {surface.400})'
        },
        gutter: {
            color: 'color-mix(in srgb, {surface.300}, {surface.400})'
        },
        activeLine: {
            background: 'color-mix(in srgb, {surface.0}, transparent 95%)'
        },
        selection: {
            background: 'color-mix(in srgb, {violet.400}, transparent 76%)',
            matchBackground: 'color-mix(in srgb, {violet.400}, transparent 86%)'
        },
        bracket: {
            borderColor: '{surface.400}'
        },
        search: {
            matchBackground: '{amber.950}',
            matchColor: '{surface.0}'
        },
        added: {
            background: 'color-mix(in srgb, {green.400}, transparent 86%)',
            color: '{green.300}'
        },
        removed: {
            background: 'color-mix(in srgb, {red.400}, transparent 86%)',
            color: '{red.300}'
        },
        overlay: {
            selectedBackground: '{surface.700}',
            detailColor: '{surface.400}'
        },
        problem: {
            errorColor: '{red.300}',
            warningColor: '{amber.300}',
            infoColor: '{sky.300}'
        },
        statusBar: {
            color: '{surface.400}'
        },
        syntax: {
            keywordColor: '{purple.200}',
            stringColor: '{pink.200}',
            numberColor: '{blue.200}',
            commentColor: 'color-mix(in srgb, {surface.300}, {surface.400})',
            propertyColor: '{indigo.200}',
            functionColor: '{sky.200}',
            typeColor: '{cyan.200}'
        }
    }
};

export default {
    root,
    toolbar,
    button,
    input,
    code,
    gutter,
    bracket,
    overlay,
    problem,
    statusBar,
    colorScheme
} satisfies CodeEditorDesignTokens;
