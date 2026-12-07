import type { TreemapTokenSections } from '@exhaustive-ui/themes/types/treemap';

export * from '@exhaustive-ui/themes/types/treemap';

declare const root: TreemapTokenSections.Root;
declare const breadcrumb: TreemapTokenSections.Breadcrumb;
declare const tile: TreemapTokenSections.Tile;
declare const header: TreemapTokenSections.Header;
declare const tooltip: TreemapTokenSections.Tooltip;
declare const empty: TreemapTokenSections.Empty;
declare const colorScheme: TreemapTokenSections.ColorScheme;
declare const _default: {
    root: TreemapTokenSections.Root;
    breadcrumb: TreemapTokenSections.Breadcrumb;
    tile: TreemapTokenSections.Tile;
    header: TreemapTokenSections.Header;
    tooltip: TreemapTokenSections.Tooltip;
    empty: TreemapTokenSections.Empty;
    colorScheme: TreemapTokenSections.ColorScheme;
};

export { breadcrumb, colorScheme, empty, header, root, tile, tooltip, _default as default };
