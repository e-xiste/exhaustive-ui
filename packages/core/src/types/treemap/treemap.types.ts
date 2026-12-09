import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Treemap.pt}
 * @group Interface
 */
export interface TreemapPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the breadcrumb navigation.
     */
    breadcrumb?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the list of the breadcrumb.
     */
    breadcrumbList?: PassThroughOption<HTMLOListElement, I>;
    /**
     * Used to pass attributes to each item of the breadcrumb.
     */
    breadcrumbItem?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the button of each ancestor in the breadcrumb.
     */
    breadcrumbButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the current level of the breadcrumb.
     */
    breadcrumbCurrent?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the element that holds the tiles and the tooltip.
     */
    body?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the element with the tree role that holds the tiles.
     */
    container?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to each tile, a tree item.
     */
    tile?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the header of a group tile.
     */
    header?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the content of a leaf tile.
     */
    content?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the label of a tile.
     */
    label?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the value of a tile.
     */
    value?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the tooltip.
     */
    tooltip?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the message displayed without data.
     */
    empty?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the visually hidden list of the data.
     */
    list?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to the live region that announces the drill downs.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in Treemap component.
 * @see {@link TreemapPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type TreemapPassThrough<I = unknown> = PassThrough<I, TreemapPassThroughOptions<I>>;

/**
 * A node of the hierarchy displayed by the treemap.
 * @group Interface
 */
export interface TreemapNode<T = any> {
    /**
     * Unique key of the node among its siblings. Defaults to its position. A key keeps the tile of the node when the data changes.
     */
    key?: string | number;
    /**
     * Name of the node, displayed in its tile and read by screen readers.
     */
    label: string;
    /**
     * Size of a leaf. The size of a node with children is the sum of the sizes of its children. Negative, null and invalid values count as 0 and are not drawn.
     */
    value?: number | null;
    /**
     * Child nodes.
     */
    children?: TreemapNode<T>[];
    /**
     * Background of the tile, any CSS color. The text color is chosen to contrast with it. The children of a node take its color unless they have their own.
     */
    color?: string;
    /**
     * Value used by `colorMode="value"` in place of `value`, for example a change in percent.
     */
    colorValue?: number | null;
    /**
     * Any data of the node, available in the templates and the events.
     */
    data?: T;
}

/**
 * How the tiles are colored.
 * - `group`: each node at the top of the current view takes a step of the primary palette, and its descendants share it.
 * - `value`: leaves take a step of a primary scale from the lowest to the highest `colorValue`, else `value`; groups are neutral.
 * @group Types
 */
export type TreemapColorMode = 'group' | 'value';

/**
 * Text color of a tile, chosen for its contrast with the background.
 * @group Types
 */
export type TreemapTextTone = 'light' | 'dark';

/**
 * Texts of the component. `{label}`, `{count}`, `{percent}` and `{parent}` are replaced by their value.
 * @group Interface
 */
export interface TreemapLabels {
    /** Accessible name of the treemap when it has no `ariaLabel` or `ariaLabelledBy`. */
    treemap: string;
    /** Name of the top level in the breadcrumb and in the share of the top nodes. */
    root: string;
    /** Accessible name of the breadcrumb, where {label} is the name of the treemap. */
    breadcrumb: string;
    /** Share of a node in its parent, read in its accessible name, for example "{percent} of {parent}". */
    share: string;
    /**
     * Announced after a drill down or up, from `{label}` and `{count}`, the number of tiles. An ICU message: `{count, plural, one {...} other {...}}` chooses the form for the count, `#` is the count.
     * @defaultValue '{label}, {count, plural, one {# item} other {# items}}'
     */
    view: string;
    /** Accessible name of the visually hidden list of the data. */
    list: string;
    /** Displayed without data. */
    empty: string;
}

/**
 * Context of the tile and tooltip templates.
 * @group Interface
 */
export interface TreemapTileTemplateContext<T = any> {
    /**
     * The node.
     */
    $implicit: TreemapNode<T>;
    /**
     * The node.
     */
    node: TreemapNode<T>;
    /**
     * Size of the node, the sum of its leaves.
     */
    value: number;
    /**
     * The size formatted by `valueFormatter` or `valueFormat`.
     */
    formattedValue: string;
    /**
     * Share of the node in its parent, from 0 to 1.
     */
    share: number;
    /**
     * The share formatted as a percent.
     */
    formattedShare: string;
    /**
     * The parent node, null at the top of the hierarchy.
     */
    parent: TreemapNode<T> | null;
    /**
     * Labels of the ancestors of the node, from the top of the hierarchy.
     */
    path: string[];
    /**
     * Depth of the node in the hierarchy, 0 for the top nodes.
     */
    depth: number;
    /**
     * Whether the node has children.
     */
    group: boolean;
    /**
     * Width of the tile in pixels.
     */
    width: number;
    /**
     * Height of the tile in pixels.
     */
    height: number;
    /**
     * Text color of a tile with a custom `color`, chosen for its contrast with the background; null when the theme colors the tile.
     */
    tone: TreemapTextTone | null;
}

/**
 * Event of the nodeClick and nodeSelect outputs.
 * @group Events
 */
export interface TreemapNodeEvent<T = any> {
    /**
     * Browser event.
     */
    originalEvent: Event;
    /**
     * The node.
     */
    node: TreemapNode<T>;
}

/**
 * Event of the drill output.
 * @group Events
 */
export interface TreemapDrillEvent<T = any> {
    /**
     * The node displayed at the top of the treemap, null for the whole hierarchy.
     */
    node: TreemapNode<T> | null;
    /**
     * The nodes from the top of the hierarchy to `node`.
     */
    path: TreemapNode<T>[];
}

/**
 * Defines valid templates in Treemap.
 * @group Templates
 */
export interface TreemapTemplates {
    /**
     * Custom content of a leaf tile.
     * @param {TreemapTileTemplateContext} context - tile context.
     */
    tile(context: TreemapTileTemplateContext): TemplateRef<TreemapTileTemplateContext>;
    /**
     * Custom content of the tooltip.
     * @param {TreemapTileTemplateContext} context - tile context.
     */
    tooltip(context: TreemapTileTemplateContext): TemplateRef<TreemapTileTemplateContext>;
}
