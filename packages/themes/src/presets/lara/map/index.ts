import type { MapDesignTokens, MapTokenSections } from '@exhaustive-ui/themes/types/map';

export const root: MapTokenSections.Root = {
    height: '24rem',
    gap: '0.75rem',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    fontSize: '0.875rem',
    transitionDuration: '{transition.duration}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const message: MapTokenSections.Message = {
    fontSize: '0.875rem'
};

export const loading: MapTokenSections.Loading = {
    color: '{text.muted.color}',
    iconSize: '2rem'
};

export const error: MapTokenSections.Error = {
    background: '{content.background}'
};

export const scrollHint: MapTokenSections.ScrollHint = {
    background: 'rgba(0, 0, 0, 0.6)',
    color: '#ffffff',
    fontSize: '1rem',
    fontWeight: '600'
};

export const tile: MapTokenSections.Tile = {};

export const zoomBox: MapTokenSections.ZoomBox = {
    background: 'color-mix(in srgb, {primary.color} 15%, transparent)',
    borderColor: '{primary.color}'
};

export const marker: MapTokenSections.Marker = {
    background: '{primary.color}',
    activeBackground: '{primary.hover.color}',
    borderColor: '{primary.contrast.color}',
    dotColor: '{primary.contrast.color}',
    borderRadius: '{content.border.radius}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const control: MapTokenSections.Control = {
    size: '2rem',
    margin: '0.625rem',
    background: '{content.background}',
    hoverBackground: '{content.hover.background}',
    color: '{text.color}',
    hoverColor: '{content.hover.color}',
    disabledColor: '{text.muted.color}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    shadow: '0 1px 3px rgba(0, 0, 0, 0.2)',
    fontSize: '1.25rem',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const attribution: MapTokenSections.Attribution = {
    background: 'color-mix(in srgb, {content.background} 88%, transparent)',
    color: '{text.color}',
    linkColor: '{text.color}',
    fontSize: '0.75rem',
    padding: '0.125rem 0.375rem',
    borderRadius: '{content.border.radius}'
};

export const popup: MapTokenSections.Popup = {
    background: '{overlay.popover.background}',
    borderColor: '{overlay.popover.border.color}',
    color: '{overlay.popover.color}',
    borderRadius: '{overlay.popover.border.radius}',
    shadow: '{overlay.popover.shadow}',
    padding: '0.75rem 1rem',
    gap: '0.25rem',
    fontSize: '0.875rem',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    },
    title: {
        fontSize: '1rem',
        fontWeight: '600'
    },
    description: {
        color: '{text.muted.color}'
    },
    closeButton: {
        size: '1.75rem',
        color: '{text.muted.color}',
        hoverColor: '{text.color}',
        hoverBackground: '{content.hover.background}'
    }
};

export const listToggle: MapTokenSections.ListToggle = {
    gap: '0.5rem',
    padding: '0.5rem 0.75rem',
    background: 'transparent',
    hoverBackground: '{content.hover.background}',
    color: '{text.color}',
    hoverColor: '{text.hover.color}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    fontSize: '0.875rem',
    fontWeight: '500'
};

export const list: MapTokenSections.List = {
    padding: '0.25rem',
    gap: '2px',
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const listItem: MapTokenSections.ListItem = {
    padding: '0.5rem 0.75rem',
    borderRadius: '{content.border.radius}',
    color: '{text.color}',
    hoverBackground: '{content.hover.background}',
    activeBackground: '{highlight.background}',
    activeColor: '{highlight.color}',
    fontSize: '0.875rem',
    title: {
        fontWeight: '600'
    },
    description: {
        color: '{text.muted.color}'
    }
};

export const colorScheme: MapTokenSections.ColorScheme = {
    light: {
        root: {
            background: '{surface.100}'
        },
        loading: {
            background: '{surface.100}',
            highlightBackground: '{surface.200}'
        },
        error: {
            color: '{red.700}'
        },
        tile: {
            filter: 'none'
        }
    },
    dark: {
        root: {
            background: '{surface.800}'
        },
        loading: {
            background: '{surface.800}',
            highlightBackground: '{surface.700}'
        },
        error: {
            color: '{red.300}'
        },
        tile: {
            filter: 'none'
        }
    }
};

export default {
    root,
    message,
    loading,
    error,
    scrollHint,
    tile,
    zoomBox,
    marker,
    control,
    attribution,
    popup,
    listToggle,
    list,
    listItem,
    colorScheme
} satisfies MapDesignTokens;
