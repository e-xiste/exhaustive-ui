import { Injectable } from '@angular/core';
import { style as diagram_style } from '@exhaustive-ui/styles/diagram';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-diagram p-component',
        {
            'p-diagram-readonly': instance.isReadonly(),
            'p-diagram-panning': instance.panning(),
            'p-diagram-space-pan': instance.spacePan(),
            'p-diagram-connecting': !!instance.connecting()
        }
    ],
    viewport: 'p-diagram-viewport',
    background: 'p-diagram-background',
    transform: 'p-diagram-transform',
    nodes: 'p-diagram-nodes',
    node: ({ instance, node, context }) => [
        'p-diagram-node',
        {
            'p-diagram-node-default': instance.isDefaultNode(node),
            'p-diagram-node-selected': !!context?.selected,
            'p-diagram-node-dragging': !!context?.dragging,
            'p-diagram-node-draggable': instance.canDrag(node),
            'p-diagram-node-selectable': instance.nodeSelectable(node)
        }
    ],
    nodeLabel: 'p-diagram-node-label',
    handle: ({ instance, handle }) => {
        const state = instance.handleState(handle);
        return [
            'p-diagram-handle',
            `p-diagram-handle-${handle.side()}`,
            `p-diagram-handle-${handle.kind()}`,
            {
                'p-diagram-handle-connectable': handle.isConnectable(),
                'p-diagram-handle-valid': state === 'valid',
                'p-diagram-handle-invalid': state === 'invalid'
            }
        ];
    },
    edges: 'p-diagram-edges',
    edge: ({ instance, edge, selected }) => [
        'p-diagram-edge',
        {
            'p-diagram-edge-selected': selected,
            'p-diagram-edge-animated': !!edge.animated,
            'p-diagram-edge-selectable': instance.edgeSelectable(edge)
        }
    ],
    edgeInteraction: 'p-diagram-edge-interaction',
    edgePath: 'p-diagram-edge-path',
    edgeLabels: 'p-diagram-edge-labels',
    edgeLabel: ({ instance, edge }) => [
        'p-diagram-edge-label',
        {
            'p-diagram-edge-label-selected': instance.selectedEdges().has(edge.id)
        }
    ],
    marker: ({ selected }) => ['p-diagram-marker', { 'p-diagram-marker-selected': selected }],
    connectionLine: 'p-diagram-connection-line',
    selectionBox: 'p-diagram-selection-box',
    controls: 'p-diagram-controls',
    controlButton: 'p-diagram-control-button',
    controlIcon: 'p-diagram-control-icon',
    minimap: 'p-diagram-minimap',
    minimapNode: ({ selected }) => ['p-diagram-minimap-node', { 'p-diagram-minimap-node-selected': selected }],
    minimapMask: 'p-diagram-minimap-mask',
    connectMenu: 'p-diagram-connect-menu',
    connectOption: ({ active }) => ['p-diagram-connect-option', { 'p-diagram-connect-option-active': active }],
    outline: 'p-diagram-outline'
};

@Injectable()
export class DiagramStyle extends BaseStyle {
    name = 'diagram';

    style = diagram_style;

    classes = classes;
}

/**
 *
 * Diagram is a node-based flow editor: nodes and edges on a canvas that pans and zooms.
 *
 * [Live Demo](https://exhaustive-ui.com/diagram/)
 *
 * @module diagramstyle
 *
 */
export enum DiagramClasses {
    /**
     * Class name of the root element
     */
    root = 'p-diagram',
    /**
     * Class name of the viewport
     */
    viewport = 'p-diagram-viewport',
    /**
     * Class name of the background pattern
     */
    background = 'p-diagram-background',
    /**
     * Class name of the layer translated and scaled with the viewport
     */
    transform = 'p-diagram-transform',
    /**
     * Class name of the layer of the nodes
     */
    nodes = 'p-diagram-nodes',
    /**
     * Class name of a node
     */
    node = 'p-diagram-node',
    /**
     * Class name of the label of a default node
     */
    nodeLabel = 'p-diagram-node-label',
    /**
     * Class name of a connection handle
     */
    handle = 'p-diagram-handle',
    /**
     * Class name of the SVG of the edges
     */
    edges = 'p-diagram-edges',
    /**
     * Class name of an edge
     */
    edge = 'p-diagram-edge',
    /**
     * Class name of the wide invisible path that makes an edge easy to click
     */
    edgeInteraction = 'p-diagram-edge-interaction',
    /**
     * Class name of the visible path of an edge
     */
    edgePath = 'p-diagram-edge-path',
    /**
     * Class name of the layer of the edge labels
     */
    edgeLabels = 'p-diagram-edge-labels',
    /**
     * Class name of the label of an edge
     */
    edgeLabel = 'p-diagram-edge-label',
    /**
     * Class name of an arrow marker
     */
    marker = 'p-diagram-marker',
    /**
     * Class name of the line drawn while connecting
     */
    connectionLine = 'p-diagram-connection-line',
    /**
     * Class name of the rectangle of a box selection
     */
    selectionBox = 'p-diagram-selection-box',
    /**
     * Class name of the controls
     */
    controls = 'p-diagram-controls',
    /**
     * Class name of a button of the controls
     */
    controlButton = 'p-diagram-control-button',
    /**
     * Class name of the icon of a control button
     */
    controlIcon = 'p-diagram-control-icon',
    /**
     * Class name of the minimap
     */
    minimap = 'p-diagram-minimap',
    /**
     * Class name of a node of the minimap
     */
    minimapNode = 'p-diagram-minimap-node',
    /**
     * Class name of the mask of the minimap outside the view
     */
    minimapMask = 'p-diagram-minimap-mask',
    /**
     * Class name of the connect menu
     */
    connectMenu = 'p-diagram-connect-menu',
    /**
     * Class name of a target of the connect menu
     */
    connectOption = 'p-diagram-connect-option',
    /**
     * Class name of the visible text alternative
     */
    outline = 'p-diagram-outline'
}

export interface DiagramStyle extends BaseStyle {}
