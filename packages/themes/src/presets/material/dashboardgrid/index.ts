import type { DashboardGridDesignTokens, DashboardGridTokenSections } from '@exhaustive-ui/themes/types/dashboardgrid';

export const root: DashboardGridTokenSections.Root = {
    transitionDuration: '{form.field.transition.duration}',
    gap: '1rem'
};

export const item: DashboardGridTokenSections.Item = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    color: '{text.color}',
    padding: '1rem',
    shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)',
    grabbedBorderColor: '{primary.color}',
    grabbedShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
    draggingShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const placeholder: DashboardGridTokenSections.Placeholder = {
    borderColor: '{primary.color}',
    borderRadius: '{content.border.radius}'
};

export const resizeHandle: DashboardGridTokenSections.ResizeHandle = {
    size: '1.25rem',
    color: '{text.muted.color}',
    hoverColor: '{primary.color}'
};

export const colorScheme: DashboardGridTokenSections.ColorScheme = {
    light: {
        item: {
            hoverBorderColor: '{surface.300}',
            staticBackground: '{surface.50}'
        },
        placeholder: {
            background: 'color-mix(in srgb, {primary.color}, transparent 90%)'
        }
    },
    dark: {
        item: {
            hoverBorderColor: '{surface.600}',
            staticBackground: '{surface.950}'
        },
        placeholder: {
            background: 'color-mix(in srgb, {primary.color}, transparent 84%)'
        }
    }
};

export default {
    root,
    item,
    placeholder,
    resizeHandle,
    colorScheme
} satisfies DashboardGridDesignTokens;
