import type { InlineAIAssistDesignTokens, InlineAIAssistTokenSections } from '@exhaustive-ui/themes/types/inlineaiassist';

export const root: InlineAIAssistTokenSections.Root = {
    transitionDuration: '{transition.duration}'
};

export const icon: InlineAIAssistTokenSections.Icon = {
    size: '1rem'
};

export const selectionButton: InlineAIAssistTokenSections.SelectionButton = {
    gap: '0.375rem',
    padding: '0.25rem 0.625rem',
    borderRadius: '{overlay.popover.border.radius}',
    background: '{overlay.popover.background}',
    hoverBackground: '{content.hover.background}',
    borderColor: '{overlay.popover.border.color}',
    color: '{text.color}',
    shadow: '{overlay.popover.shadow}',
    fontSize: '0.875rem'
};

export const panel: InlineAIAssistTokenSections.Panel = {
    width: '22rem',
    background: '{overlay.popover.background}',
    borderColor: '{overlay.popover.border.color}',
    borderRadius: '{overlay.popover.border.radius}',
    color: '{overlay.popover.color}',
    shadow: '{overlay.popover.shadow}'
};

export const prompt: InlineAIAssistTokenSections.Prompt = {
    gap: '0.5rem',
    padding: '0.75rem',
    iconColor: '{primary.color}',
    placeholderColor: '{text.muted.color}',
    focusBorderColor: '{primary.color}'
};

export const list: InlineAIAssistTokenSections.List = {
    padding: '{list.padding}',
    gap: '{list.gap}',
    maxHeight: '16rem'
};

export const option: InlineAIAssistTokenSections.Option = {
    padding: '{list.option.padding}',
    borderRadius: '{list.option.border.radius}',
    color: '{list.option.color}',
    focusBackground: '{list.option.focus.background}',
    focusColor: '{list.option.focus.color}'
};

export const result: InlineAIAssistTokenSections.Result = {
    gap: '0.75rem',
    padding: '0.75rem',
    titleColor: '{text.muted.color}',
    titleFontSize: '0.875rem',
    titleFontWeight: '600'
};

export const preview: InlineAIAssistTokenSections.Preview = {
    maxHeight: '14rem',
    padding: '0.5rem 0.75rem',
    borderRadius: '{content.border.radius}',
    background: '{content.hover.background}',
    color: '{text.color}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '2px'
    }
};

export const footer: InlineAIAssistTokenSections.Footer = {
    gap: '0.5rem'
};

/* The error message is red text on the panel, at least 4.5:1 in both schemes; the suggestion is regular text on a hover background. */
export const colorScheme: InlineAIAssistTokenSections.ColorScheme = {
    light: {
        error: {
            color: '{red.700}'
        }
    },
    dark: {
        error: {
            color: '{red.400}'
        }
    }
};

export default {
    root,
    icon,
    selectionButton,
    panel,
    prompt,
    list,
    option,
    result,
    preview,
    footer,
    colorScheme
} satisfies InlineAIAssistDesignTokens;
