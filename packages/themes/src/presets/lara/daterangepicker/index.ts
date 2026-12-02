import type { DateRangePickerDesignTokens, DateRangePickerTokenSections } from '@exhaustive-ui/themes/types/daterangepicker';

export const root: DateRangePickerTokenSections.Root = {
    transitionDuration: '{transition.duration}'
};

export const dropdown: DateRangePickerTokenSections.Dropdown = {
    width: '2.5rem',
    sm: {
        width: '2rem'
    },
    lg: {
        width: '3rem'
    },
    borderColor: '{form.field.border.color}',
    hoverBorderColor: '{form.field.border.color}',
    activeBorderColor: '{form.field.border.color}',
    borderRadius: '{form.field.border.radius}',
    focusRing: {
        width: '{form.field.focus.ring.width}',
        style: '{form.field.focus.ring.style}',
        color: '{form.field.focus.ring.color}',
        offset: '{form.field.focus.ring.offset}',
        shadow: '{form.field.focus.ring.shadow}'
    }
};

export const clearButton: DateRangePickerTokenSections.ClearButton = {
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    borderRadius: '{border.radius.sm}'
};

export const panel: DateRangePickerTokenSections.Panel = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    color: '{content.color}',
    borderRadius: '{content.border.radius}',
    shadow: '{overlay.popover.shadow}',
    padding: '{overlay.popover.padding}',
    gap: '0.75rem'
};

export const presets: DateRangePickerTokenSections.Presets = {
    minWidth: '9rem',
    padding: '0',
    gap: '{list.gap}',
    borderColor: '{content.border.color}'
};

export const preset: DateRangePickerTokenSections.Preset = {
    padding: '{list.option.padding}',
    borderRadius: '{list.option.border.radius}',
    color: '{list.option.color}',
    focusBackground: '{list.option.focus.background}',
    focusColor: '{list.option.focus.color}',
    selectedBackground: '{list.option.selected.background}',
    selectedColor: '{list.option.selected.color}',
    selectedFocusBackground: '{list.option.selected.focus.background}',
    selectedFocusColor: '{list.option.selected.focus.color}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const colorScheme: DateRangePickerTokenSections.ColorScheme = {
    light: {
        dropdown: {
            background: '{surface.50}',
            hoverBackground: '{surface.100}',
            activeBackground: '{surface.200}',
            color: '{surface.600}',
            hoverColor: '{surface.700}',
            activeColor: '{surface.800}'
        }
    },
    dark: {
        dropdown: {
            background: '{surface.800}',
            hoverBackground: '{surface.700}',
            activeBackground: '{surface.600}',
            color: '{surface.300}',
            hoverColor: '{surface.200}',
            activeColor: '{surface.100}'
        }
    }
};

export default {
    root,
    dropdown,
    clearButton,
    panel,
    presets,
    preset,
    colorScheme
} satisfies DateRangePickerDesignTokens;
