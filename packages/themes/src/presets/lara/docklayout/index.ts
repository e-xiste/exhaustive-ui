import type { DockLayoutDesignTokens, DockLayoutTokenSections } from '@exhaustive-ui/themes/types/docklayout';

export const root: DockLayoutTokenSections.Root = {
    transitionDuration: '{transition.duration}',
    gap: '6px',
    focusRing: {
        width: '2px',
        style: 'solid',
        color: '{primary.color}',
        offset: '-2px',
        shadow: 'none'
    }
};

export const group: DockLayoutTokenSections.Group = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    color: '{content.color}'
};

export const header: DockLayoutTokenSections.Header = {
    height: '2.375rem',
    borderColor: '{content.border.color}'
};

export const tab: DockLayoutTokenSections.Tab = {
    padding: '0 0.875rem',
    gap: '0.4375rem',
    maxWidth: '14rem',
    fontSize: '0.8125rem',
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    hoverBackground: '{content.hover.background}',
    activeBackground: '{content.background}',
    activeColor: '{text.color}',
    activeFontWeight: '500',
    borderColor: '{content.border.color}',
    iconSize: '0.9375rem',
    unsavedColor: '{text.color}'
};

export const button: DockLayoutTokenSections.Button = {
    size: '1.75rem',
    iconSize: '1rem',
    borderRadius: '{content.border.radius}',
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    hoverBackground: '{content.hover.background}'
};

export const separator: DockLayoutTokenSections.Separator = {
    borderRadius: '3px'
};

export const resizeHandle: DockLayoutTokenSections.ResizeHandle = {
    size: '1.5rem',
    color: '{text.muted.color}',
    hoverColor: '{text.color}'
};

export const dropIndicator: DockLayoutTokenSections.DropIndicator = {
    borderColor: '{primary.color}',
    borderWidth: '2px'
};

export const dragPreview: DockLayoutTokenSections.DragPreview = {
    background: '{overlay.popover.background}',
    color: '{overlay.popover.color}',
    shadow: '0 8px 24px rgba(0, 0, 0, 0.2)'
};

export const rail: DockLayoutTokenSections.Rail = {
    size: '1.875rem',
    gap: '0.25rem',
    activeBackground: '{content.hover.background}',
    borderColor: '{content.border.color}',
    color: '{text.color}'
};

export const overlay: DockLayoutTokenSections.Overlay = {
    width: '18.75rem',
    height: '16.25rem'
};

export const colorScheme: DockLayoutTokenSections.ColorScheme = {
    light: {
        group: {
            activeBorderColor: '{surface.400}',
            floatingShadow: '0 12px 32px rgba(0, 0, 0, 0.18)',
            overlayShadow: '0 8px 24px rgba(0, 0, 0, 0.16)'
        },
        header: {
            background: '{surface.50}'
        },
        tab: {
            badgeBackground: '{surface.200}',
            badgeColor: '{surface.700}'
        },
        separator: {
            hoverBackground: '{surface.500}'
        },
        dropIndicator: {
            background: 'color-mix(in srgb, {primary.color}, transparent 87%)'
        },
        dragPreview: {
            borderColor: '{surface.400}'
        },
        rail: {
            background: '{surface.50}'
        }
    },
    dark: {
        group: {
            activeBorderColor: '{surface.500}',
            floatingShadow: '0 12px 32px rgba(0, 0, 0, 0.5)',
            overlayShadow: '0 8px 24px rgba(0, 0, 0, 0.45)'
        },
        header: {
            background: 'color-mix(in srgb, {surface.900}, {surface.800} 55%)'
        },
        tab: {
            badgeBackground: '{surface.700}',
            badgeColor: '{surface.0}'
        },
        separator: {
            hoverBackground: '{surface.400}'
        },
        dropIndicator: {
            background: 'color-mix(in srgb, {primary.color}, transparent 82%)'
        },
        dragPreview: {
            borderColor: '{surface.500}'
        },
        rail: {
            background: 'color-mix(in srgb, {surface.900}, {surface.800} 55%)'
        }
    }
};

export default {
    root,
    group,
    header,
    tab,
    button,
    separator,
    resizeHandle,
    dropIndicator,
    dragPreview,
    rail,
    overlay,
    colorScheme
} satisfies DockLayoutDesignTokens;
