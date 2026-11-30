import type { CommandPaletteDesignTokens, CommandPaletteTokenSections } from '@exhaustive-ui/themes/types/commandpalette';

export const root: CommandPaletteTokenSections.Root = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    color: '{content.color}',
    focusBorderColor: '{form.field.focus.border.color}',
    transitionDuration: '{form.field.transition.duration}'
};

export const dialog: CommandPaletteTokenSections.Dialog = {
    width: '40rem',
    offset: '12vh'
};

export const breadcrumb: CommandPaletteTokenSections.Breadcrumb = {
    padding: '0.5rem 0.75rem 0 0.75rem',
    gap: '0.25rem',
    fontSize: '0.875rem',
    color: '{text.muted.color}',
    currentColor: '{text.color}',
    currentFontWeight: '600',
    itemPadding: '0.125rem 0.375rem',
    itemBorderRadius: '{border.radius.sm}',
    itemHoverBackground: '{content.hover.background}'
};

export const search: CommandPaletteTokenSections.Search = {
    padding: '0.75rem 1rem',
    gap: '0.75rem',
    borderColor: '{content.border.color}',
    color: '{text.color}',
    fontSize: '1rem',
    iconColor: '{text.muted.color}',
    placeholderColor: '{form.field.placeholder.color}'
};

export const list: CommandPaletteTokenSections.List = {
    padding: '{list.padding}',
    gap: '{list.gap}'
};

export const groupHeading: CommandPaletteTokenSections.GroupHeading = {
    padding: '{list.option.group.padding}',
    color: '{text.muted.color}',
    fontSize: '0.75rem',
    fontWeight: '{list.option.group.font.weight}'
};

export const option: CommandPaletteTokenSections.Option = {
    focusBackground: '{list.option.focus.background}',
    color: '{list.option.color}',
    focusColor: '{list.option.focus.color}',
    padding: '{list.option.padding}',
    borderRadius: '{list.option.border.radius}',
    gap: '0.75rem',
    iconColor: '{text.muted.color}',
    iconFocusColor: '{text.color}',
    descriptionColor: '{text.muted.color}',
    descriptionFontSize: '0.875rem'
};

export const highlight: CommandPaletteTokenSections.Highlight = {
    color: '{primary.color}',
    fontWeight: '600'
};

export const kbd: CommandPaletteTokenSections.Kbd = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    color: '{text.muted.color}',
    borderRadius: '{border.radius.xs}',
    padding: '0 0.375rem',
    fontSize: '0.75rem',
    gap: '0.25rem'
};

export const emptyMessage: CommandPaletteTokenSections.EmptyMessage = {
    padding: '1.5rem 1rem',
    color: '{text.muted.color}'
};

export const footer: CommandPaletteTokenSections.Footer = {
    padding: '0.5rem 1rem',
    gap: '1rem',
    borderColor: '{content.border.color}',
    color: '{text.muted.color}',
    fontSize: '0.75rem'
};

export default {
    root,
    dialog,
    breadcrumb,
    search,
    list,
    groupHeading,
    option,
    highlight,
    kbd,
    emptyMessage,
    footer
} satisfies CommandPaletteDesignTokens;
