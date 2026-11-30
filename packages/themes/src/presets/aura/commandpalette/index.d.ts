import type { CommandPaletteTokenSections } from '@exhaustive-ui/themes/types/commandpalette';

export * from '@exhaustive-ui/themes/types/commandpalette';

declare const root: CommandPaletteTokenSections.Root;
declare const dialog: CommandPaletteTokenSections.Dialog;
declare const breadcrumb: CommandPaletteTokenSections.Breadcrumb;
declare const search: CommandPaletteTokenSections.Search;
declare const list: CommandPaletteTokenSections.List;
declare const groupHeading: CommandPaletteTokenSections.GroupHeading;
declare const option: CommandPaletteTokenSections.Option;
declare const highlight: CommandPaletteTokenSections.Highlight;
declare const kbd: CommandPaletteTokenSections.Kbd;
declare const emptyMessage: CommandPaletteTokenSections.EmptyMessage;
declare const footer: CommandPaletteTokenSections.Footer;
declare const _default: {
    root: CommandPaletteTokenSections.Root;
    dialog: CommandPaletteTokenSections.Dialog;
    breadcrumb: CommandPaletteTokenSections.Breadcrumb;
    search: CommandPaletteTokenSections.Search;
    list: CommandPaletteTokenSections.List;
    groupHeading: CommandPaletteTokenSections.GroupHeading;
    option: CommandPaletteTokenSections.Option;
    highlight: CommandPaletteTokenSections.Highlight;
    kbd: CommandPaletteTokenSections.Kbd;
    emptyMessage: CommandPaletteTokenSections.EmptyMessage;
    footer: CommandPaletteTokenSections.Footer;
};

export { breadcrumb, dialog, emptyMessage, footer, groupHeading, highlight, kbd, list, option, root, search, _default as default };
