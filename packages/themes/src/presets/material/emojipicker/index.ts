import type { EmojiPickerDesignTokens, EmojiPickerTokenSections } from '@exhaustive-ui/themes/types/emojipicker';

export const root: EmojiPickerTokenSections.Root = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    color: '{content.color}',
    transitionDuration: '{transition.duration}'
};

export const focusRing: EmojiPickerTokenSections.FocusRing = {
    width: '{focus.ring.width}',
    style: '{focus.ring.style}',
    color: '{focus.ring.color}',
    offset: '{focus.ring.offset}',
    shadow: '{focus.ring.shadow}'
};

export const header: EmojiPickerTokenSections.Header = {
    padding: '0.5rem 0.5rem 0.25rem 0.5rem',
    gap: '0.5rem',
    iconColor: '{text.muted.color}'
};

export const tabList: EmojiPickerTokenSections.TabList = {
    padding: '0 0.5rem',
    gap: '0.125rem',
    borderColor: '{content.border.color}'
};

export const tab: EmojiPickerTokenSections.Tab = {
    size: '2rem',
    iconSize: '1.125rem',
    borderRadius: '{border.radius.sm}',
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    hoverBackground: '{content.hover.background}',
    selectedColor: '{primary.color}',
    selectedBorderColor: '{primary.color}'
};

export const viewport: EmojiPickerTokenSections.Viewport = {
    padding: '0.375rem'
};

export const heading: EmojiPickerTokenSections.Heading = {
    height: '1.75rem',
    padding: '0 0.25rem',
    fontSize: '0.75rem',
    fontWeight: '600',
    color: '{text.muted.color}'
};

export const cell: EmojiPickerTokenSections.Cell = {
    size: '2.25rem',
    borderRadius: '{border.radius.sm}',
    hoverBackground: '{content.hover.background}',
    focusBackground: '{content.hover.background}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '-2px',
        shadow: '{focus.ring.shadow}'
    }
};

export const emoji: EmojiPickerTokenSections.Emoji = {
    size: '1.5rem',
    fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "Twemoji Mozilla", "Android Emoji", "EmojiOne Color", sans-serif'
};

export const skinTones: EmojiPickerTokenSections.SkinTones = {
    gap: '0.25rem'
};

export const skinTone: EmojiPickerTokenSections.SkinTone = {
    size: '2.25rem',
    borderRadius: '{border.radius.sm}',
    emojiSize: '1.25rem',
    hoverBackground: '{content.hover.background}',
    checkedBackground: '{highlight.background}',
    checkedBorderColor: '{primary.color}'
};

export const emptyMessage: EmojiPickerTokenSections.EmptyMessage = {
    padding: '1.5rem 1rem',
    gap: '0.5rem',
    color: '{text.muted.color}'
};

export const preview: EmojiPickerTokenSections.Preview = {
    height: '3.25rem',
    padding: '0.5rem 0.75rem',
    gap: '0.625rem',
    borderColor: '{content.border.color}',
    emojiSize: '1.75rem',
    labelColor: '{text.color}',
    labelFontSize: '0.875rem',
    labelFontWeight: '600',
    shortcodeColor: '{text.muted.color}',
    shortcodeFontSize: '0.75rem'
};

export default {
    root,
    focusRing,
    header,
    tabList,
    tab,
    viewport,
    heading,
    cell,
    emoji,
    skinTones,
    skinTone,
    emptyMessage,
    preview
} satisfies EmojiPickerDesignTokens;
