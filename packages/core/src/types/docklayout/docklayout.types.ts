import type { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { IconValue } from '@exhaustive-ui/core/types/icon';
import type { TieredMenuPassThrough } from '@exhaustive-ui/core/types/tieredmenu';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link DockLayout.pt}
 * @group Interface
 */
export interface DockLayoutPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the area that holds the groups and the panels.
     */
    area?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a group of panels, docked or floating.
     */
    group?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the header of a group.
     */
    header?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the list of tabs of a group.
     */
    tabList?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the tab of a panel.
     */
    tab?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the icon of a tab.
     */
    tabIcon?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the label of a tab.
     */
    tabLabel?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the badge of a tab.
     */
    tabBadge?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the mark of the unsaved changes.
     */
    unsavedMark?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the buttons of the header of a group.
     */
    button?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the icons of the buttons.
     */
    buttonIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to a panel, the element that holds its content.
     */
    panel?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a separator between two sides of the layout.
     */
    separator?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the handle that resizes a floating window.
     */
    resizeHandle?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the mark that shows where a dragged panel lands.
     */
    dropIndicator?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the name that follows the pointer during a drag.
     */
    dragPreview?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to an edge that holds minimized panels.
     */
    rail?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the button of a minimized panel.
     */
    railButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the message shown when every panel is closed.
     */
    empty?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the button that restores the layout when every panel is closed.
     */
    emptyButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the menu of a group.
     * @see {@link TieredMenuPassThrough}
     */
    pcMenu?: TieredMenuPassThrough;
}

/**
 * Defines valid pass-through options in DockLayout.
 * @see {@link DockLayoutPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type DockLayoutPassThrough<I = unknown> = PassThrough<I, DockLayoutPassThroughOptions<I>>;

/**
 * A side of a group or of the layout. `start` and `end` follow the reading direction, `left` and `right` are always what the user sees.
 * @group Types
 */
export type DockLayoutSide = 'left' | 'right' | 'start' | 'end' | 'top' | 'bottom';

/**
 * A side in a layout: it follows the reading direction, so that a layout saved in one direction can be used in the other.
 * @group Types
 */
export type DockLayoutLogicalSide = 'start' | 'end' | 'top' | 'bottom';

/**
 * An edge that holds minimized panels.
 * @group Types
 */
export type DockLayoutMinimizedSide = 'start' | 'end' | 'bottom';

/**
 * Position and size of a floating window, in pixels, from the top and the inline start of the layout: the left, or the right in a right-to-left page.
 * @group Interface
 */
export interface DockLayoutBounds {
    /**
     * Distance from the inline start.
     */
    x: number;
    /**
     * Distance from the top.
     */
    y: number;
    /**
     * Width.
     */
    width: number;
    /**
     * Height.
     */
    height: number;
}

/**
 * A group: panels in the same place, one shown at a time.
 * @group Interface
 */
export interface DockLayoutGroup {
    /**
     * Identifier of the group. Given by the component when it is missing.
     */
    id?: string;
    /**
     * Identifiers of its panels, in the order of the tabs.
     */
    panels: string[];
    /**
     * Identifier of the panel in front. Defaults to the first one.
     */
    active?: string;
}

/**
 * Groups side by side (`row`) or one above the other (`column`).
 * @group Interface
 */
export interface DockLayoutSplit {
    /**
     * Direction in which the children follow each other.
     */
    direction: 'row' | 'column';
    /**
     * Share of each child, as fractions of 1. Equal when they are missing.
     */
    sizes?: number[];
    /**
     * Groups and splits, in reading order.
     */
    children: DockLayoutNode[];
}

/**
 * A part of the layout: a group, or a split of other parts.
 * @group Types
 */
export type DockLayoutNode = DockLayoutGroup | DockLayoutSplit;

/**
 * A floating window. The last one of the list is in front.
 * @group Interface
 */
export interface DockLayoutFloatingGroup extends DockLayoutGroup, DockLayoutBounds {}

/**
 * A panel minimized to an edge.
 * @group Interface
 */
export interface DockLayoutMinimizedPanel {
    /**
     * Identifier of the panel.
     */
    panel: string;
    /**
     * Edge that holds its button.
     */
    side: DockLayoutMinimizedSide;
}

/**
 * Where a panel that is not docked was, so that it goes back there. Written by the component.
 * @group Interface
 */
export interface DockLayoutPlace {
    /**
     * Identifier of the panel.
     */
    panel: string;
    /**
     * Identifier of the group it was in.
     */
    group: string;
    /**
     * Panels of that group, itself included.
     */
    panels: string[];
    /**
     * Panels next to its group, when the group went away with it.
     */
    beside?: string[];
    /**
     * Side of these panels its group was on.
     */
    side?: DockLayoutLogicalSide;
    /**
     * Share its group had.
     */
    size?: number;
    /**
     * Position of its group, when it was a floating window.
     */
    bounds?: DockLayoutBounds;
}

/**
 * The layout, as plain JSON: save it, and give it back later to restore everything.
 * @group Interface
 */
export interface DockLayoutState {
    /**
     * Version of the format.
     */
    version: 1;
    /**
     * The docked panels. Null when there is none.
     */
    root: DockLayoutNode | null;
    /**
     * Floating windows, from back to front.
     */
    floating?: DockLayoutFloatingGroup[];
    /**
     * Panels minimized to an edge.
     */
    minimized?: DockLayoutMinimizedPanel[];
    /**
     * Identifier of the maximized group.
     */
    maximized?: string | null;
    /**
     * Identifiers of the panels that are closed. A panel that is neither here nor elsewhere in the layout is opened.
     */
    closed?: string[];
    /**
     * Places to go back to. Written by the component, it can be left out.
     */
    places?: DockLayoutPlace[];
    /**
     * Panels of the layout that were not declared when it was written, the oldest first. They keep their place until they are. Written by the component, it can be left out.
     */
    missing?: string[];
}

/**
 * Smallest size of a panel, in pixels, header of the group included.
 * @group Interface
 */
export interface DockPanelMinSize {
    /**
     * Smallest width.
     * @defaultValue 120
     */
    width?: number;
    /**
     * Smallest height.
     * @defaultValue 80
     */
    height?: number;
}

/**
 * A panel of the `panels` input. All of them share the template of `pDockPanelItem`.
 * @template T Type of the data of the panel.
 * @group Interface
 */
export interface DockPanelItem<T = any> {
    /**
     * Identifier of the panel, unique in the layout.
     */
    id: string;
    /**
     * Text of the tab. Defaults to the identifier.
     */
    header?: string;
    /**
     * Icon of the tab: a CSS class or an icon of `@exhaustive-ui/icons`.
     */
    icon?: IconValue;
    /**
     * Whether the user can close the panel.
     * @defaultValue true
     */
    closable?: boolean;
    /**
     * Whether the panel can be moved, floated and minimized.
     * @defaultValue true
     */
    movable?: boolean;
    /**
     * Smallest size of the panel, in pixels: a width, or a width and a height.
     */
    minSize?: number | DockPanelMinSize;
    /**
     * Short text after the label of the tab, such as a number of problems.
     */
    badge?: string | number | null;
    /**
     * Whether the panel has unsaved changes: its tab shows a mark.
     * @defaultValue false
     */
    unsaved?: boolean;
    /**
     * Whether the content is kept while the panel is not shown.
     * @defaultValue true
     */
    keepAlive?: boolean;
    /**
     * Any data of the application, for the template.
     */
    data?: T;
}

/**
 * Context of the content of a panel.
 * @group Interface
 */
export interface DockPanelContext {
    /**
     * Identifier of the panel.
     */
    $implicit: string;
    /**
     * Whether the panel is shown: in front in its group, and not minimized.
     */
    active: boolean;
}

/**
 * Context of the shared content of the panels of the `panels` input.
 * @template T Type of the data of the panel.
 * @group Interface
 */
export interface DockPanelItemContext<T = any> {
    /**
     * The panel, as given in `panels`.
     */
    $implicit: DockPanelItem<T>;
    /**
     * Data of the panel.
     */
    data: T;
    /**
     * Whether the panel is shown: in front in its group, and not minimized.
     */
    active: boolean;
}

/**
 * Context of the template of a tab.
 * @group Interface
 */
export interface DockLayoutHeaderTemplateContext {
    /**
     * Text of the tab.
     */
    $implicit: string;
    /**
     * Identifier of the panel.
     */
    panel: string;
    /**
     * Whether the panel is in front in its group.
     */
    active: boolean;
    /**
     * Whether the panel has unsaved changes.
     */
    unsaved: boolean;
    /**
     * Badge of the panel.
     */
    badge: string | number | null;
}

/**
 * Where to put a panel. With `beside` alone it joins the group of that panel, with `side` too it goes on that side of the group.
 * With `side` alone it takes the full height or the full width of that side of the layout.
 * @group Interface
 */
export interface DockLayoutTarget {
    /**
     * Identifier of an open panel.
     */
    beside?: string;
    /**
     * Side of the group of `beside`, or of the layout.
     */
    side?: DockLayoutSide;
    /**
     * Place among the tabs of the group of `beside`, from 0. Defaults to the last one. Only without `side`.
     */
    index?: number;
    /**
     * Share it takes, from 0 to 1. Defaults to a half of the group, or a quarter of the layout.
     */
    size?: number;
}

/**
 * Options of the `open` method.
 * @group Interface
 */
export interface DockLayoutOpenOptions extends DockLayoutTarget {
    /**
     * Whether the focus goes to the tab of the panel.
     * @defaultValue false
     */
    focus?: boolean;
}

/**
 * What changed the layout. `panels` is a change of the panels the application declares.
 * @group Types
 */
export type DockLayoutChangeAction = 'move' | 'resize' | 'activate' | 'open' | 'close' | 'float' | 'minimize' | 'maximize' | 'restore' | 'reset' | 'panels';

/**
 * Custom layout change event.
 * @see {@link DockLayout.onLayoutChange}
 * @group Events
 */
export interface DockLayoutChangeEvent {
    /**
     * The new layout.
     */
    layout: DockLayoutState;
    /**
     * What changed it.
     */
    action: DockLayoutChangeAction;
    /**
     * Identifier of the panel concerned, if there is one.
     */
    panel?: string;
}

/**
 * Custom active panel change event.
 * @see {@link DockLayout.onActivePanelChange}
 * @group Events
 */
export interface DockLayoutActivePanelChangeEvent {
    /**
     * Identifier of the active panel, null when none is open.
     */
    panel: string | null;
    /**
     * Identifier of the one that was active.
     */
    previousPanel: string | null;
}

/**
 * Custom event before a panel is closed. Without an answer the panel is closed.
 * @see {@link DockLayout.onBeforeClose}
 * @group Events
 */
export interface DockLayoutBeforeCloseEvent {
    /**
     * Identifier of the panel.
     */
    panel: string;
    /**
     * Browser event, when the user closes the panel.
     */
    originalEvent?: Event;
    /**
     * Keeps the panel open.
     */
    preventDefault: () => void;
    /**
     * Waits for an answer: the panel is closed when it is true, and stays open when it is false or when it fails. There is no time limit: a promise that never settles leaves the panel waiting.
     */
    waitUntil: (answer: Promise<boolean>) => void;
}

/**
 * Custom panel close event.
 * @see {@link DockLayout.onClose}
 * @group Events
 */
export interface DockLayoutCloseEvent {
    /**
     * Identifier of the panel.
     */
    panel: string;
    /**
     * Browser event, when the user closed the panel.
     */
    originalEvent?: Event;
}

/**
 * Texts of the component.
 * @group Interface
 */
export interface DockLayoutLabels {
    /**
     * Name of a list of tabs.
     */
    panels: string;
    /**
     * Name of the menu of a group. Placeholders: `{panel}`.
     */
    options: string;
    /**
     * Button that maximizes a group.
     */
    maximize: string;
    /**
     * Button that restores a maximized group.
     */
    restoreSize: string;
    /**
     * Button that closes a panel. Placeholders: `{panel}`.
     */
    close: string;
    /**
     * Button that docks a minimized panel.
     */
    pin: string;
    /**
     * Name of an edge that holds minimized panels.
     */
    minimizedPanels: string;
    /**
     * Name of a separator. Placeholders: `{first}`, `{second}`.
     */
    resize: string;
    /**
     * Name of the handle of a floating window. Placeholders: `{panel}`.
     */
    windowHandle: string;
    /**
     * Help of the handle of a floating window.
     */
    windowHelp: string;
    /**
     * Name of the mark of the unsaved changes.
     */
    unsaved: string;
    /**
     * Message shown when every panel is closed.
     */
    empty: string;
    /**
     * Button shown when every panel is closed.
     */
    reset: string;
    /**
     * Menu: full height, on the left.
     */
    moveLeft: string;
    /**
     * Menu: full height, on the right.
     */
    moveRight: string;
    /**
     * Menu: full width, at the top.
     */
    moveTop: string;
    /**
     * Menu: full width, at the bottom.
     */
    moveBottom: string;
    /**
     * Menu: beside the rest of the group.
     */
    splitBeside: string;
    /**
     * Menu: below the rest of the group.
     */
    splitBelow: string;
    /**
     * Menu: joins the next group.
     */
    nextGroup: string;
    /**
     * Menu: one place to the left among the tabs.
     */
    tabLeft: string;
    /**
     * Menu: one place to the right among the tabs.
     */
    tabRight: string;
    /**
     * Menu: floats the panel.
     */
    float: string;
    /**
     * Menu: docks a floating window.
     */
    dock: string;
    /**
     * Menu: minimizes the panel.
     */
    minimize: string;
    /**
     * Menu: moves of all the panels of the group.
     */
    wholeGroup: string;
    /**
     * Menu: sizes.
     */
    size: string;
    /**
     * Menu: more width.
     */
    wider: string;
    /**
     * Menu: less width.
     */
    narrower: string;
    /**
     * Menu: more height.
     */
    taller: string;
    /**
     * Menu: less height.
     */
    shorter: string;
    /**
     * Menu: moves of a floating window.
     */
    window: string;
    /**
     * Menu: moves the window to the left.
     */
    windowLeft: string;
    /**
     * Menu: moves the window to the right.
     */
    windowRight: string;
    /**
     * Menu: moves the window up.
     */
    windowUp: string;
    /**
     * Menu: moves the window down.
     */
    windowDown: string;
    /**
     * Announced after a move. Placeholders: `{panel}`.
     */
    movedLeft: string;
    /**
     * Announced after a move. Placeholders: `{panel}`.
     */
    movedRight: string;
    /**
     * Announced after a move. Placeholders: `{panel}`.
     */
    movedTop: string;
    /**
     * Announced after a move. Placeholders: `{panel}`.
     */
    movedBottom: string;
    /**
     * Announced after a split. Placeholders: `{panel}`, `{other}`.
     */
    placedLeft: string;
    /**
     * Announced after a split. Placeholders: `{panel}`, `{other}`.
     */
    placedRight: string;
    /**
     * Announced after a split. Placeholders: `{panel}`, `{other}`.
     */
    placedAbove: string;
    /**
     * Announced after a split. Placeholders: `{panel}`, `{other}`.
     */
    placedBelow: string;
    /**
     * Announced when a panel joins a group. Placeholders: `{panel}`, `{other}`.
     */
    joined: string;
    /**
     * Announced when a tab changes place. Placeholders: `{panel}`, `{index}`, `{count}`.
     */
    reordered: string;
    /**
     * Announced when a panel opens. Placeholders: `{panel}`.
     */
    opened: string;
    /**
     * Announced when a panel closes. Placeholders: `{panel}`.
     */
    closed: string;
    /**
     * Announced when a panel floats. Placeholders: `{panel}`.
     */
    floated: string;
    /**
     * Announced when a window or a minimized panel is docked. Placeholders: `{panel}`.
     */
    docked: string;
    /**
     * Announced when a panel is minimized. Placeholders: `{panel}`.
     */
    minimized: string;
    /**
     * Announced when a group is maximized. Placeholders: `{panel}`.
     */
    maximized: string;
    /**
     * Announced when a maximized group is restored.
     */
    restored: string;
    /**
     * Announced after a change of size from the menu or the keyboard, as shares of the layout. Placeholders: `{width}`, `{height}`.
     */
    resized: string;
    /**
     * Announced when a floating window moves with the keyboard. Placeholders: `{panel}`.
     */
    windowMoved: string;
    /**
     * Announced when a drag is cancelled.
     */
    cancelled: string;
    /**
     * Announced when the layout is restored.
     */
    resetDone: string;
}

/**
 * Defines valid templates in DockLayout.
 * @group Templates
 */
export interface DockLayoutTemplates {
    /**
     * Custom content of the tabs.
     * @param {Object} context - header context.
     */
    header(context: DockLayoutHeaderTemplateContext): TemplateRef<DockLayoutHeaderTemplateContext>;
    /**
     * Custom content shown when every panel is closed.
     */
    empty(): TemplateRef<void>;
}
