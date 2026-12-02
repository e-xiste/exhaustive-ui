import type { DiagramDesignTokens, DiagramTokenSections } from '@exhaustive-ui/themes/types/diagram';

export const root: DiagramTokenSections.Root = {
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    color: '{text.color}',
    transitionDuration: '{form.field.transition.duration}',
    focusRing: {
        width: '{focus.ring.width}',
        color: '{focus.ring.color}'
    }
};

export const pattern: DiagramTokenSections.Pattern = {};

export const node: DiagramTokenSections.Node = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    selectedBorderColor: '{primary.color}',
    borderRadius: '{content.border.radius}',
    color: '{text.color}',
    padding: '0.625rem 1rem',
    minWidth: '9rem',
    fontSize: '0.875rem',
    shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)',
    selectedShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const handle: DiagramTokenSections.Handle = {
    size: '0.625rem',
    background: '{content.background}',
    borderWidth: '2px',
    hoverBackground: '{primary.color}'
};

export const edge: DiagramTokenSections.Edge = {
    width: '1.5px',
    selectedColor: '{primary.color}',
    focusColor: '{focus.ring.color}'
};

export const edgeLabel: DiagramTokenSections.EdgeLabel = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    color: '{text.color}',
    borderRadius: '{border.radius.sm}',
    padding: '0.125rem 0.5rem',
    fontSize: '0.75rem'
};

export const connectionLine: DiagramTokenSections.ConnectionLine = {
    color: '{primary.color}'
};

export const selectionBox: DiagramTokenSections.SelectionBox = {
    background: 'color-mix(in srgb, {primary.color}, transparent 90%)',
    borderColor: '{primary.color}'
};

export const controls: DiagramTokenSections.Controls = {
    offset: '0.75rem',
    gap: '0.125rem',
    padding: '0.25rem',
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    shadow: '{overlay.navigation.shadow}',
    buttonSize: '2rem',
    buttonBorderRadius: '{border.radius.sm}',
    buttonColor: '{text.muted.color}',
    buttonHoverBackground: '{content.hover.background}',
    buttonHoverColor: '{text.hover.color}'
};

export const minimap: DiagramTokenSections.Minimap = {
    width: '12.5rem',
    height: '9rem',
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    selectedNodeColor: '{primary.color}'
};

export const connectMenu: DiagramTokenSections.ConnectMenu = {
    background: '{overlay.popover.background}',
    borderColor: '{overlay.popover.border.color}',
    color: '{overlay.popover.color}',
    borderRadius: '{overlay.popover.border.radius}',
    shadow: '{overlay.popover.shadow}',
    padding: '{list.padding}',
    optionPadding: '{list.option.padding}',
    optionBorderRadius: '{list.option.border.radius}',
    optionHoverBackground: '{list.option.focus.background}',
    optionFocusBackground: '{highlight.background}',
    optionFocusColor: '{highlight.color}'
};

export const outline: DiagramTokenSections.Outline = {
    padding: '0.75rem 1rem',
    fontSize: '0.875rem',
    mutedColor: '{text.muted.color}'
};

export const colorScheme: DiagramTokenSections.ColorScheme = {
    light: {
        root: {
            background: '{surface.50}'
        },
        pattern: {
            color: '{surface.300}'
        },
        node: {
            hoverBorderColor: '{surface.400}'
        },
        handle: {
            borderColor: '{surface.500}',
            validBackground: '{green.600}',
            invalidBackground: '{red.600}'
        },
        edge: {
            color: '{surface.500}',
            hoverColor: '{surface.700}'
        },
        minimap: {
            nodeColor: '{surface.300}',
            maskColor: 'color-mix(in srgb, {surface.500}, transparent 85%)'
        }
    },
    dark: {
        root: {
            background: '{surface.950}'
        },
        pattern: {
            color: '{surface.700}'
        },
        node: {
            hoverBorderColor: '{surface.500}'
        },
        handle: {
            borderColor: '{surface.400}',
            validBackground: '{green.400}',
            invalidBackground: '{red.400}'
        },
        edge: {
            color: '{surface.400}',
            hoverColor: '{surface.200}'
        },
        minimap: {
            nodeColor: '{surface.600}',
            maskColor: 'color-mix(in srgb, {surface.950}, transparent 40%)'
        }
    }
};

export default {
    root,
    pattern,
    node,
    handle,
    edge,
    edgeLabel,
    connectionLine,
    selectionBox,
    controls,
    minimap,
    connectMenu,
    outline,
    colorScheme
} satisfies DiagramDesignTokens;
