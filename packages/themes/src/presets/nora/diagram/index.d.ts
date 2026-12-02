import type { DiagramTokenSections } from '@exhaustive-ui/themes/types/diagram';

export * from '@exhaustive-ui/themes/types/diagram';

declare const root: DiagramTokenSections.Root;
declare const pattern: DiagramTokenSections.Pattern;
declare const node: DiagramTokenSections.Node;
declare const handle: DiagramTokenSections.Handle;
declare const edge: DiagramTokenSections.Edge;
declare const edgeLabel: DiagramTokenSections.EdgeLabel;
declare const connectionLine: DiagramTokenSections.ConnectionLine;
declare const selectionBox: DiagramTokenSections.SelectionBox;
declare const controls: DiagramTokenSections.Controls;
declare const minimap: DiagramTokenSections.Minimap;
declare const connectMenu: DiagramTokenSections.ConnectMenu;
declare const outline: DiagramTokenSections.Outline;
declare const colorScheme: DiagramTokenSections.ColorScheme;
declare const _default: {
    root: DiagramTokenSections.Root;
    pattern: DiagramTokenSections.Pattern;
    node: DiagramTokenSections.Node;
    handle: DiagramTokenSections.Handle;
    edge: DiagramTokenSections.Edge;
    edgeLabel: DiagramTokenSections.EdgeLabel;
    connectionLine: DiagramTokenSections.ConnectionLine;
    selectionBox: DiagramTokenSections.SelectionBox;
    controls: DiagramTokenSections.Controls;
    minimap: DiagramTokenSections.Minimap;
    connectMenu: DiagramTokenSections.ConnectMenu;
    outline: DiagramTokenSections.Outline;
    colorScheme: DiagramTokenSections.ColorScheme;
};

export { colorScheme, connectionLine, connectMenu, controls, edge, edgeLabel, handle, minimap, node, outline, pattern, root, selectionBox, _default as default };
