import type { SpreadsheetDesignTokens, SpreadsheetTokenSections } from '@exhaustive-ui/themes/types/spreadsheet';

export const root: SpreadsheetTokenSections.Root = {
    width: '100%',
    background: '{content.background}',
    color: '{text.color}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    fontSize: '0.875rem',
    transitionDuration: '{transition.duration}',
    disabledOpacity: '{disabled.opacity}',
    invalidBorderColor: '{form.field.invalid.border.color}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    },
    sm: {
        fontSize: '0.8125rem'
    },
    lg: {
        fontSize: '1rem'
    }
};

export const toolbar: SpreadsheetTokenSections.Toolbar = {
    padding: '0.375rem 0.5rem',
    gap: '0.25rem',
    labelColor: '{text.muted.color}',
    button: {
        size: '2rem',
        padding: '0 0.625rem',
        borderRadius: '{content.border.radius}',
        color: '{text.color}',
        hoverColor: '{text.color}',
        pressedColor: '{primary.color}'
    }
};

export const formulaBar: SpreadsheetTokenSections.FormulaBar = {
    height: '2.25rem',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
    nameBoxWidth: '6.5rem',
    labelColor: '{text.muted.color}'
};

export const header: SpreadsheetTokenSections.Header = {
    fontSize: '0.75rem',
    captionFontWeight: '600'
};

export const cell: SpreadsheetTokenSections.Cell = {
    background: '{content.background}',
    padding: '0 0.5rem'
};

export const gridline: SpreadsheetTokenSections.Gridline = {};

export const frozen: SpreadsheetTokenSections.Frozen = {
    dividerWidth: '2px'
};

export const activeCell: SpreadsheetTokenSections.ActiveCell = {
    outlineColor: '{primary.color}',
    outlineWidth: '2px'
};

export const selection: SpreadsheetTokenSections.Selection = {};

export const fillHandle: SpreadsheetTokenSections.FillHandle = {
    size: '0.4375rem',
    background: '{primary.color}'
};

export const editor: SpreadsheetTokenSections.Editor = {
    background: '{content.background}',
    color: '{text.color}'
};

export const reference: SpreadsheetTokenSections.Reference = {};

export const suggestions: SpreadsheetTokenSections.Suggestions = {
    background: '{overlay.popover.background}',
    borderColor: '{overlay.popover.border.color}',
    color: '{overlay.popover.color}',
    borderRadius: '{overlay.popover.border.radius}',
    shadow: '{overlay.popover.shadow}',
    padding: '0.25rem',
    descriptionColor: '{text.muted.color}',
    option: {
        padding: '0.375rem 0.625rem',
        borderRadius: '{content.border.radius}',
        activeBackground: '{list.option.focus.background}',
        activeColor: '{list.option.focus.color}'
    }
};

export const statusBar: SpreadsheetTokenSections.StatusBar = {
    padding: '0.375rem 0.75rem',
    gap: '1rem',
    fontSize: '0.8125rem',
    color: '{text.muted.color}',
    valueColor: '{text.color}'
};

export const colorScheme: SpreadsheetTokenSections.ColorScheme = {
    light: {
        toolbar: {
            background: '{surface.50}',
            borderColor: '{content.border.color}',
            selectBackground: '{surface.0}',
            selectBorderColor: '{surface.300}',
            button: {
                hoverBackground: '{surface.200}',
                pressedBackground: 'color-mix(in srgb, {primary.color}, transparent 88%)',
                pressedBorderColor: 'color-mix(in srgb, {primary.color}, transparent 60%)'
            }
        },
        formulaBar: {
            background: '{surface.0}',
            borderColor: '{content.border.color}'
        },
        header: {
            background: '{surface.50}',
            color: '{surface.600}',
            borderColor: '{surface.200}',
            captionColor: '{surface.800}',
            selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 86%)',
            selectedColor: '{primary.900}'
        },
        cell: {
            errorColor: '{red.800}',
            invalidColor: '{red.800}',
            readonlyColor: '{surface.600}'
        },
        gridline: {
            color: '{surface.200}'
        },
        frozen: {
            dividerColor: '{surface.400}'
        },
        selection: {
            background: 'color-mix(in srgb, {primary.color}, transparent 90%)'
        },
        fillHandle: {
            borderColor: '{surface.0}'
        },
        editor: {
            shadow: '0 4px 12px rgba(0, 0, 0, 0.12)'
        },
        reference: {
            color1: '{blue.600}',
            color2: '{pink.600}',
            color3: '{violet.600}',
            color4: '{orange.700}',
            color5: '{teal.700}'
        },
        statusBar: {
            background: '{surface.50}',
            borderColor: '{content.border.color}'
        }
    },
    dark: {
        toolbar: {
            background: '{surface.900}',
            borderColor: '{content.border.color}',
            selectBackground: '{surface.950}',
            selectBorderColor: '{surface.700}',
            button: {
                hoverBackground: '{surface.800}',
                pressedBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
                pressedBorderColor: 'color-mix(in srgb, {primary.color}, transparent 60%)'
            }
        },
        formulaBar: {
            background: '{surface.950}',
            borderColor: '{content.border.color}'
        },
        header: {
            background: '{surface.900}',
            color: '{surface.400}',
            borderColor: '{surface.800}',
            captionColor: '{surface.100}',
            selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 80%)',
            selectedColor: '{primary.200}'
        },
        cell: {
            errorColor: '{red.200}',
            invalidColor: '{red.200}',
            readonlyColor: '{surface.400}'
        },
        gridline: {
            color: '{surface.800}'
        },
        frozen: {
            dividerColor: '{surface.600}'
        },
        selection: {
            background: 'color-mix(in srgb, {primary.color}, transparent 84%)'
        },
        fillHandle: {
            borderColor: '{surface.950}'
        },
        editor: {
            shadow: '0 4px 12px rgba(0, 0, 0, 0.5)'
        },
        reference: {
            color1: '{blue.400}',
            color2: '{pink.400}',
            color3: '{violet.400}',
            color4: '{orange.300}',
            color5: '{teal.300}'
        },
        statusBar: {
            background: '{surface.900}',
            borderColor: '{content.border.color}'
        }
    }
};

export default {
    root,
    toolbar,
    formulaBar,
    header,
    cell,
    gridline,
    frozen,
    activeCell,
    selection,
    fillHandle,
    editor,
    reference,
    suggestions,
    statusBar,
    colorScheme
} satisfies SpreadsheetDesignTokens;
