import { TemplateRef } from '@angular/core';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link DashboardGrid.pt}
 * @group Interface
 */
export interface DashboardGridPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the CSS grid that holds the tiles.
     */
    grid?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a tile's DOM element.
     */
    item?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the content of a tile, around the item template.
     */
    itemContent?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a resize handle of a tile.
     */
    resizeHandle?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the placeholder that shows where a dragged tile lands.
     */
    placeholder?: PassThroughOption<HTMLDivElement, I>;
}

/**
 * Defines valid pass-through options in DashboardGrid component.
 * @see {@link DashboardGridPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type DashboardGridPassThrough<I = unknown> = PassThrough<I, DashboardGridPassThroughOptions<I>>;

/**
 * Position and size of a tile, in grid cells.
 * @group Interface
 */
export interface DashboardGridItemPosition {
    /**
     * Unique identifier of the tile.
     */
    id: string | number;
    /**
     * Column of the tile, from 0 at the inline start (the left in left-to-right layouts, the right in right-to-left ones).
     */
    x: number;
    /**
     * Row of the tile, from 0 at the top.
     */
    y: number;
    /**
     * Width of the tile, in columns.
     */
    w: number;
    /**
     * Height of the tile, in rows.
     */
    h: number;
}

/**
 * A tile of the grid.
 * @template T Type of the data of the tile.
 * @group Interface
 */
export interface DashboardGridItem<T = any> extends DashboardGridItemPosition {
    /**
     * Minimum width, in columns.
     */
    minW?: number;
    /**
     * Maximum width, in columns.
     */
    maxW?: number;
    /**
     * Minimum height, in rows.
     */
    minH?: number;
    /**
     * Maximum height, in rows.
     */
    maxH?: number;
    /**
     * Whether the tile never moves: it can not be dragged or resized, and the other tiles go around it.
     */
    static?: boolean;
    /**
     * Whether the tile can be moved in edit mode.
     * @defaultValue true
     */
    draggable?: boolean;
    /**
     * Whether the tile can be resized in edit mode.
     * @defaultValue true
     */
    resizable?: boolean;
    /**
     * Name of the tile, its accessible name and the name used in the announcements, such as "Sales".
     */
    label?: string;
    /**
     * Any data of the application, for the item template.
     */
    data?: T;
}

/**
 * A tile given to addItem: its position is optional, the grid finds free space for it.
 * @template T Type of the data of the tile.
 * @group Interface
 */
export interface DashboardGridNewItem<T = any> extends Omit<DashboardGridItem<T>, 'x' | 'y'> {
    /**
     * Column of the tile. Without it, or when the place is taken, the first free space is used.
     */
    x?: number;
    /**
     * Row of the tile. Without it, or when the place is taken, the first free space is used.
     */
    y?: number;
}

/**
 * A breakpoint of the grid: below or at maxWidth, the grid has the given number of columns.
 * @group Interface
 */
export interface DashboardGridBreakpoint {
    /**
     * Name of the breakpoint, the key of its layout in layouts.
     */
    name: string;
    /**
     * Largest width of the grid, in pixels, where the breakpoint applies.
     */
    maxWidth: number;
    /**
     * Number of columns of the grid at this breakpoint.
     */
    columns: number;
}

/**
 * Side or corner of a resize handle. `e` is the inline end side: the right in left-to-right layouts, the left in right-to-left ones.
 * @group Types
 */
export type DashboardGridResizeHandle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

/**
 * Vertical compaction moves the tiles up to fill the gaps; none leaves them where they are dropped.
 * @group Types
 */
export type DashboardGridCompact = 'vertical' | 'none';

/**
 * Texts of the component. `{0}`, `{1}`... are replaced by values.
 * @group Interface
 */
export interface DashboardGridLabels {
    /**
     * Instructions read with a tile in edit mode, linked with aria-describedby.
     */
    instructions: string;
    /**
     * Announced when a tile is picked up: `{label}` (or `{0}`) the tile, `{column}` (`{1}`), `{row}` (`{2}`), `{width}` (`{3}`) in columns and `{height}` (`{4}`) in rows. An ICU message: `{width, plural, one {...} other {...}}` chooses the form for the number, `#` is the number.
     * @defaultValue 'Picked up {label}, column {column}, row {row}, {width, plural, one {# column} other {# columns}} wide and {height, plural, one {# row} other {# rows}} high'
     */
    pickedUp: string;
    /**
     * Announced when a picked up tile moves: `{label}` (or `{0}`) the tile, `{column}` (`{1}`), `{row}` (`{2}`).
     */
    moved: string;
    /**
     * Announced when a picked up tile is resized: `{label}` (or `{0}`) the tile, `{width}` (`{1}`) in columns and `{height}` (`{2}`) in rows. An ICU message: `{width, plural, one {...} other {...}}` chooses the form for the number, `#` is the number.
     * @defaultValue 'Resized {label} to {width, plural, one {# column} other {# columns}} wide and {height, plural, one {# row} other {# rows}} high'
     */
    resized: string;
    /**
     * Announced when a tile is dropped: `{label}` (or `{0}`) the tile, `{column}` (`{1}`), `{row}` (`{2}`), `{width}` (`{3}`) in columns and `{height}` (`{4}`) in rows. An ICU message: `{width, plural, one {...} other {...}}` chooses the form for the number, `#` is the number.
     * @defaultValue 'Dropped {label} at column {column}, row {row}, {width, plural, one {# column} other {# columns}} wide and {height, plural, one {# row} other {# rows}} high'
     */
    dropped: string;
    /**
     * Announced when a move is cancelled: `{label}` (or `{0}`) the tile, `{column}` (`{1}`), `{row}` (`{2}`).
     */
    cancelled: string;
    /**
     * Announced when a tile can not move further: `{label}` (or `{0}`) the tile.
     */
    blocked: string;
    /**
     * Announced when a tile can not be resized further: `{label}` (or `{0}`) the tile.
     */
    sizeLimit: string;
    /**
     * Announced when addItem adds a tile: `{label}` (or `{0}`) the tile, `{column}` (`{1}`), `{row}` (`{2}`).
     */
    added: string;
    /**
     * Announced when removeItem removes a tile: `{label}` (or `{0}`) the tile.
     */
    removed: string;
}

/**
 * What changed the layout.
 * @group Types
 */
export type DashboardGridChangeAction = 'move' | 'resize' | 'add' | 'remove';

/**
 * Custom layout change event, emitted after the layout model is updated.
 * @template T Type of the data of the tiles.
 * @see {@link DashboardGrid.onLayoutChange}
 * @group Events
 */
export interface DashboardGridLayoutChangeEvent<T = any> {
    /**
     * Tiles of the grid as they are displayed after the change, with their positions at the current breakpoint.
     */
    layout: DashboardGridItem<T>[];
    /**
     * Name of the breakpoint that was edited, or null for the base layout.
     */
    breakpoint: string | null;
    /**
     * Number of columns of the edited layout.
     */
    columns: number;
    /**
     * What changed the layout.
     */
    action: DashboardGridChangeAction;
    /**
     * The tile that was moved, resized, added or removed.
     */
    item: DashboardGridItem<T>;
}

/**
 * Custom drag and resize event.
 * @template T Type of the data of the tiles.
 * @see {@link DashboardGrid.onDragStart}
 * @group Events
 */
export interface DashboardGridItemEvent<T = any> {
    /**
     * The tile, with its position when the event is emitted.
     */
    item: DashboardGridItem<T>;
    /**
     * The pointer or keyboard event, when there is one.
     */
    originalEvent?: Event;
}

/**
 * Custom breakpoint change event.
 * @see {@link DashboardGrid.onBreakpointChange}
 * @group Events
 */
export interface DashboardGridBreakpointChangeEvent {
    /**
     * Name of the active breakpoint, or null when none applies.
     */
    breakpoint: string | null;
    /**
     * Number of columns of the grid.
     */
    columns: number;
    /**
     * Whether the tiles are stacked in a single column.
     */
    stacked: boolean;
}

/**
 * Context of the item template.
 * @template T Type of the data of the tiles.
 * @group Interface
 */
export interface DashboardGridItemTemplateContext<T = any> {
    /**
     * The tile.
     */
    $implicit: DashboardGridItem<T>;
    /**
     * The tile.
     */
    item: DashboardGridItem<T>;
    /**
     * Position and size of the tile as displayed.
     */
    position: DashboardGridItemPosition;
    /**
     * Whether the grid is in edit mode.
     */
    editable: boolean;
    /**
     * Whether the tile is picked up with the keyboard.
     */
    grabbed: boolean;
    /**
     * Whether the tile is dragged with the pointer.
     */
    dragging: boolean;
    /**
     * Whether the tile is resized.
     */
    resizing: boolean;
}

/**
 * Defines valid templates in DashboardGrid.
 * @group Templates
 */
export interface DashboardGridTemplates<T = any> {
    /**
     * Custom content of a tile.
     * @param {DashboardGridItemTemplateContext} context - tile context.
     */
    item(context: DashboardGridItemTemplateContext<T>): TemplateRef<DashboardGridItemTemplateContext<T>>;
}
