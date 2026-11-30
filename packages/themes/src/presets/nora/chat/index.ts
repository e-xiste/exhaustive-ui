import type { ChatDesignTokens, ChatTokenSections } from '@exhaustive-ui/themes/types/chat';

export const root: ChatTokenSections.Root = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    color: '{content.color}',
    transitionDuration: '{transition.duration}'
};

export const header: ChatTokenSections.Header = {
    padding: '0.75rem 1rem',
    borderColor: '{content.border.color}'
};

export const messages: ChatTokenSections.Messages = {
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '-2px',
        shadow: '{focus.ring.shadow}'
    }
};

export const list: ChatTokenSections.List = {
    padding: '1rem',
    gap: '1.25rem'
};

export const message: ChatTokenSections.Message = {
    gap: '0.75rem',
    userMaxWidth: '85%'
};

export const avatar: ChatTokenSections.Avatar = {
    size: '2rem',
    borderRadius: '50%',
    fontSize: '0.75rem',
    iconSize: '1.125rem'
};

export const bubble: ChatTokenSections.Bubble = {
    padding: '0.625rem 0.875rem',
    borderRadius: '1.125rem',
    gap: '0.5rem'
};

export const meta: ChatTokenSections.Meta = {
    color: '{text.muted.color}',
    authorColor: '{text.color}',
    authorFontWeight: '600',
    fontSize: '0.8125rem',
    gap: '0.5rem'
};

export const system: ChatTokenSections.System = {
    color: '{text.muted.color}',
    fontSize: '0.875rem'
};

export const error: ChatTokenSections.Error = {
    borderRadius: '{content.border.radius}',
    padding: '0.5rem 0.75rem',
    gap: '0.5rem',
    fontSize: '0.875rem'
};

export const action: ChatTokenSections.Action = {
    size: '2rem',
    iconSize: '1rem',
    borderRadius: '{content.border.radius}',
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    pressedColor: '{text.color}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const jumpButton: ChatTokenSections.JumpButton = {
    background: '{content.background}',
    hoverBackground: '{content.hover.background}',
    borderColor: '{content.border.color}',
    color: '{text.color}',
    borderRadius: '2rem',
    padding: '0.375rem 0.875rem',
    gap: '0.375rem',
    fontSize: '0.875rem',
    shadow: '0 4px 12px -2px rgba(0, 0, 0, 0.15)',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const empty: ChatTokenSections.Empty = {
    padding: '2rem 1rem',
    color: '{text.color}',
    fontSize: '1.25rem',
    fontWeight: '600'
};

export const suggestion: ChatTokenSections.Suggestion = {
    background: '{content.background}',
    hoverBackground: '{content.hover.background}',
    borderColor: '{content.border.color}',
    color: '{text.color}',
    borderRadius: '2rem',
    padding: '0.5rem 0.875rem',
    fontSize: '0.875rem',
    gap: '0.5rem',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const composer: ChatTokenSections.Composer = {
    padding: '0.75rem 1rem',
    gap: '0.5rem'
};

export const composerBox: ChatTokenSections.ComposerBox = {
    background: '{form.field.background}',
    disabledBackground: '{form.field.disabled.background}',
    borderColor: '{form.field.border.color}',
    hoverBorderColor: '{form.field.hover.border.color}',
    focusBorderColor: '{form.field.focus.border.color}',
    borderRadius: '1rem',
    padding: '0.5rem',
    gap: '0.25rem',
    shadow: '{form.field.shadow}',
    focusRing: {
        width: '{form.field.focus.ring.width}',
        style: '{form.field.focus.ring.style}',
        color: '{form.field.focus.ring.color}',
        offset: '{form.field.focus.ring.offset}',
        shadow: '{form.field.focus.ring.shadow}'
    }
};

export const input: ChatTokenSections.Input = {
    color: '{form.field.color}',
    disabledColor: '{form.field.disabled.color}',
    placeholderColor: '{form.field.placeholder.color}',
    padding: '0.375rem 0.5rem',
    lineHeight: '1.5',
    maxHeight: '12rem'
};

export const attachment: ChatTokenSections.Attachment = {
    color: '{text.color}',
    sizeColor: '{text.muted.color}',
    borderRadius: '{content.border.radius}',
    padding: '0.25rem 0.25rem 0.25rem 0.5rem',
    gap: '0.375rem',
    fontSize: '0.875rem'
};

export const sendButton: ChatTokenSections.SendButton = {
    size: '2.25rem',
    iconSize: '1.125rem',
    borderRadius: '50%',
    background: '{primary.color}',
    hoverBackground: '{primary.hover.color}',
    color: '{primary.contrast.color}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const editButton: ChatTokenSections.EditButton = {
    padding: '0.375rem 0.875rem',
    borderRadius: '{content.border.radius}',
    fontSize: '0.875rem',
    background: '{primary.color}',
    hoverBackground: '{primary.hover.color}',
    color: '{primary.contrast.color}',
    secondaryColor: '{text.color}',
    secondaryBorderColor: '{content.border.color}'
};

export const counter: ChatTokenSections.Counter = {
    color: '{text.muted.color}',
    fontSize: '0.75rem'
};

export const spinner: ChatTokenSections.Spinner = {
    size: '1rem',
    color: '{primary.color}'
};

export const footer: ChatTokenSections.Footer = {
    padding: '0 1rem 0.75rem',
    color: '{text.muted.color}',
    fontSize: '0.75rem'
};

export const colorScheme: ChatTokenSections.ColorScheme = {
    light: {
        avatar: {
            background: '{surface.100}',
            color: '{surface.700}'
        },
        bubble: {
            userBackground: '{surface.100}',
            userColor: '{surface.900}'
        },
        error: {
            background: '{red.50}',
            borderColor: '{red.200}',
            color: '{red.700}'
        },
        action: {
            hoverBackground: '{surface.100}'
        },
        attachment: {
            background: '{surface.100}'
        },
        sendButton: {
            disabledBackground: '{surface.200}',
            disabledColor: '{surface.500}'
        },
        editButton: {
            secondaryHoverBackground: '{surface.100}'
        }
    },
    dark: {
        avatar: {
            background: '{surface.800}',
            color: '{surface.0}'
        },
        bubble: {
            userBackground: '{surface.800}',
            userColor: '{surface.0}'
        },
        error: {
            background: 'color-mix(in srgb, {red.500}, transparent 84%)',
            borderColor: 'color-mix(in srgb, {red.700}, transparent 64%)',
            color: '{red.300}'
        },
        action: {
            hoverBackground: '{surface.800}'
        },
        attachment: {
            background: '{surface.800}'
        },
        sendButton: {
            disabledBackground: '{surface.700}',
            disabledColor: '{surface.400}'
        },
        editButton: {
            secondaryHoverBackground: '{surface.800}'
        }
    }
};

export default {
    root,
    header,
    messages,
    list,
    message,
    avatar,
    bubble,
    meta,
    system,
    error,
    action,
    jumpButton,
    empty,
    suggestion,
    composer,
    composerBox,
    input,
    attachment,
    sendButton,
    editButton,
    counter,
    spinner,
    footer,
    colorScheme
} satisfies ChatDesignTokens;
