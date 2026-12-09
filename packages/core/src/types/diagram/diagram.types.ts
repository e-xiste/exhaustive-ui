import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Diagram.pt}
 * @group Interface
 */
export interface DiagramPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the viewport, the area that is panned and zoomed.
     */
    viewport?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the SVG of the background pattern.
     */
    background?: PassThroughOption<SVGSVGElement, I>;
    /**
     * Used to pass attributes to the layer that is translated and scaled with the viewport.
     */
    transform?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the layer of the nodes.
     */
    nodes?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a node.
     */
    node?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the SVG of the edges.
     */
    edges?: PassThroughOption<SVGSVGElement, I>;
    /**
     * Used to pass attributes to the group of an edge.
     */
    edge?: PassThroughOption<SVGGElement, I>;
    /**
     * Used to pass attributes to the visible path of an edge.
     */
    edgePath?: PassThroughOption<SVGPathElement, I>;
    /**
     * Used to pass attributes to the label of an edge.
     */
    edgeLabel?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the line drawn while a connection is dragged.
     */
    connectionLine?: PassThroughOption<SVGPathElement, I>;
    /**
     * Used to pass attributes to the rectangle of a box selection.
     */
    selectionBox?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the zoom controls.
     */
    controls?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a button of the controls.
     */
    controlButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the minimap.
     */
    minimap?: PassThroughOption<SVGSVGElement, I>;
    /**
     * Used to pass attributes to the list of targets opened from a handle with the keyboard.
     */
    connectMenu?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a target of the connect menu.
     */
    connectOption?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the text alternative, the list of the nodes and their connections.
     */
    outline?: PassThroughOption<HTMLDivElement, I>;
}

/**
 * Defines valid pass-through options in Diagram component.
 * @see {@link DiagramPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type DiagramPassThrough<I = unknown> = PassThrough<I, DiagramPassThroughOptions<I>>;

/**
 * A point of the diagram, in pixels of the diagram at zoom 1.
 * @group Interface
 */
export interface DiagramXYPosition {
    /**
     * Horizontal coordinate, from the left.
     */
    x: number;
    /**
     * Vertical coordinate, from the top.
     */
    y: number;
}

/**
 * A node of the diagram.
 * @template T Type of the data of the node.
 * @group Interface
 */
export interface DiagramNode<T = any> {
    /**
     * Unique identifier of the node.
     */
    id: string;
    /**
     * Position of the top left corner of the node.
     */
    position: DiagramXYPosition;
    /**
     * Any data of the application, for the node template. Its `label` field names the node by default.
     */
    data?: T;
    /**
     * Type of the node, the name of the `pDiagramNode` template that draws it. Nodes without a type, or with a type that has no template, use the default template.
     */
    type?: string;
    /**
     * Width of the node, in pixels. Without it, the node takes the width of its content.
     */
    width?: number;
    /**
     * Height of the node, in pixels. Without it, the node takes the height of its content.
     */
    height?: number;
    /**
     * Whether the node can be moved.
     * @defaultValue true
     */
    draggable?: boolean;
    /**
     * Whether connections can start from or end at the handles of the node.
     * @defaultValue true
     */
    connectable?: boolean;
    /**
     * Whether the node can be selected.
     * @defaultValue true
     */
    selectable?: boolean;
    /**
     * Whether the node can be deleted with the Delete or Backspace key.
     * @defaultValue true
     */
    deletable?: boolean;
}

/**
 * Shape of an edge.
 * @group Types
 */
export type DiagramEdgeType = 'bezier' | 'step' | 'straight';

/**
 * Marker at the end of an edge.
 * @group Types
 */
export type DiagramMarker = 'arrow' | 'arrowclosed' | 'none';

/**
 * A connection between two nodes.
 * @template T Type of the data of the edge.
 * @group Interface
 */
export interface DiagramEdge<T = any> {
    /**
     * Unique identifier of the edge.
     */
    id: string;
    /**
     * Identifier of the node the edge starts from.
     */
    source: string;
    /**
     * Identifier of the source handle, the handleId of a pDiagramHandle. Without it, the first source handle of the node.
     */
    sourceHandle?: string | null;
    /**
     * Identifier of the node the edge goes to.
     */
    target: string;
    /**
     * Identifier of the target handle. Without it, the first target handle of the node.
     */
    targetHandle?: string | null;
    /**
     * Text shown in the middle of the edge, also part of its accessible name.
     */
    label?: string;
    /**
     * Shape of the edge. Defaults to the defaultEdgeType of the diagram.
     */
    type?: DiagramEdgeType;
    /**
     * Whether a dash moves along the edge, to show a flow. The dash stands still when the user prefers reduced motion.
     */
    animated?: boolean;
    /**
     * Marker at the end of the edge. Defaults to the defaultMarkerEnd of the diagram.
     */
    markerEnd?: DiagramMarker;
    /**
     * Whether the edge can be selected.
     * @defaultValue true
     */
    selectable?: boolean;
    /**
     * Whether the edge can be deleted with the Delete or Backspace key.
     * @defaultValue true
     */
    deletable?: boolean;
    /**
     * Any data of the application.
     */
    data?: T;
}

/**
 * Side of a node where a handle sits.
 * @group Types
 */
export type DiagramHandlePosition = 'top' | 'right' | 'bottom' | 'left';

/**
 * A source handle starts connections, a target handle receives them.
 * @group Types
 */
export type DiagramHandleType = 'source' | 'target';

/**
 * A connection between two handles, before it becomes an edge.
 * @group Interface
 */
export interface DiagramConnection {
    /**
     * Identifier of the source node.
     */
    source: string;
    /**
     * Identifier of the source handle, or null for a handle without handleId.
     */
    sourceHandle: string | null;
    /**
     * Identifier of the target node.
     */
    target: string;
    /**
     * Identifier of the target handle, or null for a handle without handleId.
     */
    targetHandle: string | null;
}

/**
 * Position and zoom of the viewport: the diagram is translated by x and y, in screen pixels, then scaled by zoom.
 * @group Interface
 */
export interface DiagramViewport {
    /**
     * Horizontal translation, in pixels.
     */
    x: number;
    /**
     * Vertical translation, in pixels.
     */
    y: number;
    /**
     * Zoom factor, 1 for 100%.
     */
    zoom: number;
}

/**
 * Options of fitView.
 * @group Interface
 */
export interface DiagramFitViewOptions {
    /**
     * Space around the nodes, as a fraction of the size of the viewport.
     * @defaultValue 0.1
     */
    padding?: number;
    /**
     * Largest zoom fitView may use, so that a small diagram is not blown up.
     * @defaultValue 1
     */
    maxZoom?: number;
    /**
     * Identifiers of the nodes to fit, all the nodes by default.
     */
    nodes?: string[];
}

/**
 * Direction of a layered layout and of the handles of the default node.
 * @group Types
 */
export type DiagramDirection = 'horizontal' | 'vertical';

/**
 * Options of the layered layout.
 * @group Interface
 */
export interface DiagramLayoutOptions {
    /**
     * Horizontal places the layers from left to right, vertical from top to bottom.
     * @defaultValue 'horizontal'
     */
    direction?: DiagramDirection;
    /**
     * Space between two layers, in pixels.
     * @defaultValue 80
     */
    layerGap?: number;
    /**
     * Space between two nodes of a layer, in pixels.
     * @defaultValue 40
     */
    nodeGap?: number;
    /**
     * Size of the nodes that have no width or height, in pixels, or a function that gives the size of a node. The diagram passes the measured sizes.
     * @defaultValue { width: 160, height: 48 }
     */
    nodeSize?: { width: number; height: number } | ((node: DiagramNode) => { width: number; height: number });
    /**
     * Position of the first layer.
     * @defaultValue { x: 0, y: 0 }
     */
    origin?: DiagramXYPosition;
}

/**
 * What changed the nodes or the edges.
 * @group Types
 */
export type DiagramChangeAction = 'move' | 'add' | 'remove' | 'layout';

/**
 * Custom nodes change event, emitted after the nodes model is updated.
 * @template T Type of the data of the nodes.
 * @see {@link Diagram.onNodesChange}
 * @group Events
 */
export interface DiagramNodesChangeEvent<T = any> {
    /**
     * Nodes of the diagram after the change.
     */
    nodes: DiagramNode<T>[];
    /**
     * What changed the nodes.
     */
    action: DiagramChangeAction;
    /**
     * The nodes that were moved, added or removed.
     */
    changed: DiagramNode<T>[];
}

/**
 * Custom edges change event, emitted after the edges model is updated.
 * @see {@link Diagram.onEdgesChange}
 * @group Events
 */
export interface DiagramEdgesChangeEvent {
    /**
     * Edges of the diagram after the change.
     */
    edges: DiagramEdge[];
    /**
     * What changed the edges.
     */
    action: DiagramChangeAction;
    /**
     * The edges that were added or removed.
     */
    changed: DiagramEdge[];
}

/**
 * Custom connect event.
 * @see {@link Diagram.onConnect}
 * @group Events
 */
export interface DiagramConnectEvent {
    /**
     * The new connection.
     */
    connection: DiagramConnection;
    /**
     * The edge added to edges, or null when autoConnect is off and the application adds it itself.
     */
    edge: DiagramEdge | null;
    /**
     * Whether the connection was made with the keyboard, from the connect menu.
     */
    keyboard: boolean;
}

/**
 * Custom node click event.
 * @template T Type of the data of the node.
 * @see {@link Diagram.onNodeClick}
 * @group Events
 */
export interface DiagramNodeClickEvent<T = any> {
    /**
     * The node.
     */
    node: DiagramNode<T>;
    /**
     * The pointer event.
     */
    originalEvent: Event;
}

/**
 * Custom edge click event.
 * @see {@link Diagram.onEdgeClick}
 * @group Events
 */
export interface DiagramEdgeClickEvent {
    /**
     * The edge.
     */
    edge: DiagramEdge;
    /**
     * The pointer event.
     */
    originalEvent: Event;
}

/**
 * Custom selection change event.
 * @template T Type of the data of the nodes.
 * @see {@link Diagram.onSelectionChange}
 * @group Events
 */
export interface DiagramSelectionChangeEvent<T = any> {
    /**
     * Selected nodes.
     */
    nodes: DiagramNode<T>[];
    /**
     * Selected edges.
     */
    edges: DiagramEdge[];
}

/**
 * The state of a diagram, as returned by toObject, to save and restore it.
 * @template T Type of the data of the nodes.
 * @group Interface
 */
export interface DiagramFlow<T = any> {
    /**
     * Nodes of the diagram.
     */
    nodes: DiagramNode<T>[];
    /**
     * Edges of the diagram.
     */
    edges: DiagramEdge[];
    /**
     * Position and zoom of the viewport.
     */
    viewport: DiagramViewport;
}

/**
 * Texts of the component. `{0}`, `{1}`... are replaced by values.
 * @group Interface
 */
export interface DiagramLabels {
    /**
     * Accessible name of the diagram when neither ariaLabel nor ariaLabelledBy is set.
     */
    diagram: string;
    /**
     * Role description of a node.
     */
    node: string;
    /**
     * Role description of an edge.
     */
    edge: string;
    /**
     * Instructions of a node, linked with aria-describedby.
     */
    nodeInstructions: string;
    /**
     * Instructions of a node in a read-only diagram.
     */
    readonlyInstructions: string;
    /**
     * Accessible name of a selected node. {0} node.
     */
    selectedNode: string;
    /**
     * Accessible name of the group of the edges.
     */
    edges: string;
    /**
     * Accessible name of an edge. {0} source node, {1} target node.
     */
    edgeLabel: string;
    /**
     * Accessible name of an edge with a label. {0} source node, {1} target node, {2} label.
     */
    edgeLabelWithText: string;
    /**
     * Accessible name of a source handle. {0} node, {1} side.
     */
    handleLabel: string;
    /**
     * Names of the sides, used in handleLabel and in the connect menu.
     */
    top: string;
    /**
     * Name of the right side.
     */
    right: string;
    /**
     * Name of the bottom side.
     */
    bottom: string;
    /**
     * Name of the left side.
     */
    left: string;
    /**
     * Accessible name of the connect menu. {0} node.
     */
    connectMenu: string;
    /**
     * Target of the connect menu when the node has several target handles. {0} node, {1} side.
     */
    connectOption: string;
    /**
     * Announced when no node can be connected. {0} node.
     */
    noTarget: string;
    /**
     * Announced when a connection is made. {0} source node, {1} target node.
     */
    connected: string;
    /**
     * Announced when a connection is refused by isValidConnection.
     */
    invalidConnection: string;
    /**
     * Announced when a node is moved with the keyboard. {0} node, {1} x, {2} y.
     */
    moved: string;
    /**
     * Announced when several selected nodes are moved together, from `{count}` (or `{0}`), the number of nodes. An ICU message: `{count, plural, one {...} other {...}}` chooses the form for the count, `#` is the count.
     * @defaultValue 'Moved {count, plural, one {# node} other {# nodes}}'
     */
    movedMany: string;
    /**
     * Announced when a node can not move. {0} node.
     */
    notMovable: string;
    /**
     * Announced when an element is selected. {0} element.
     */
    selected: string;
    /**
     * Announced when an element leaves the selection. {0} element.
     */
    deselected: string;
    /**
     * Announced after a deletion. {0} names of the deleted nodes and edges.
     */
    deleted: string;
    /**
     * Accessible name of the zoom in button.
     */
    zoomIn: string;
    /**
     * Accessible name of the zoom out button.
     */
    zoomOut: string;
    /**
     * Accessible name of the fit view button.
     */
    fitView: string;
    /**
     * Accessible name of the button that shows the text alternative.
     */
    showOutline: string;
    /**
     * Announced after a zoom with the controls. {0} percentage.
     */
    zoomLevel: string;
    /**
     * Accessible name of the text alternative.
     */
    outline: string;
    /**
     * An outgoing connection in the text alternative. {0} target node.
     */
    connectsTo: string;
    /**
     * An outgoing connection with a label in the text alternative. {0} target node, {1} label.
     */
    connectsToWithLabel: string;
    /**
     * A node without outgoing connection in the text alternative.
     */
    noConnection: string;
    /**
     * Shown in the text alternative when the diagram has no node.
     */
    empty: string;
}

/**
 * Context of a node template.
 * @template T Type of the data of the node.
 * @group Interface
 */
export interface DiagramNodeTemplateContext<T = any> {
    /**
     * The node.
     */
    $implicit: DiagramNode<T>;
    /**
     * The node.
     */
    node: DiagramNode<T>;
    /**
     * The data of the node.
     */
    data: T | undefined;
    /**
     * Whether the node is selected.
     */
    selected: boolean;
    /**
     * Whether the node is being dragged.
     */
    dragging: boolean;
    /**
     * The name of the node, as read by screen readers.
     */
    label: string;
}
