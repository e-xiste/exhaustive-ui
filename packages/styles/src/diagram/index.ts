export const style = /*css*/ `
    .p-diagram {
        display: block;
        position: relative;
        height: 28rem;
        min-width: 0;
        max-width: 100%;
        background: dt('diagram.background');
        border: 1px solid dt('diagram.border.color');
        border-radius: dt('diagram.border.radius');
        color: dt('diagram.color');
    }

    .p-diagram-viewport {
        overflow: hidden;
        overflow: clip;
        border-radius: inherit;
        outline: 0 none;
        cursor: grab;
        user-select: none;
    }

    .p-diagram-viewport:focus-visible {
        box-shadow: inset 0 0 0 dt('diagram.focus.ring.width') dt('diagram.focus.ring.color');
    }

    .p-diagram-panning .p-diagram-viewport,
    .p-diagram-space-pan .p-diagram-viewport,
    .p-diagram-space-pan .p-diagram-node {
        cursor: grabbing;
    }

    .p-diagram-background {
        color: dt('diagram.pattern.color');
    }

    .p-diagram-transform {
        will-change: transform;
    }

    .p-diagram-node {
        box-sizing: border-box;
        cursor: default;
        outline: 0 none;
        color: dt('diagram.node.color');
        border-radius: dt('diagram.node.border.radius');
        transition: box-shadow dt('diagram.transition.duration');
    }

    .p-diagram-node-draggable {
        cursor: grab;
    }

    .p-diagram-node-dragging {
        cursor: grabbing;
        transition: none;
    }

    .p-diagram-node-default {
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: dt('diagram.node.min.width');
        padding: dt('diagram.node.padding');
        background: dt('diagram.node.background');
        border: 1px solid dt('diagram.node.border.color');
        box-shadow: dt('diagram.node.shadow');
        font-size: dt('diagram.node.font.size');
        text-align: center;
    }

    .p-diagram-node-default:hover {
        border-color: dt('diagram.node.hover.border.color');
    }

    .p-diagram-node-selected {
        box-shadow: 0 0 0 2px dt('diagram.node.selected.border.color');
    }

    .p-diagram-node-default.p-diagram-node-selected {
        border-color: dt('diagram.node.selected.border.color');
        box-shadow: 0 0 0 1px dt('diagram.node.selected.border.color'), dt('diagram.node.selected.shadow');
    }

    .p-diagram-node:focus-visible {
        outline: dt('diagram.node.focus.ring.width') dt('diagram.node.focus.ring.style') dt('diagram.node.focus.ring.color');
        outline-offset: dt('diagram.node.focus.ring.offset');
    }

    /* The handle is a 24px target on screen (WCAG 2.5.8), whatever the zoom, centered on the side of the node; the dot is drawn inside it */
    .p-diagram-handle {
        position: absolute;
        z-index: 1;
        box-sizing: border-box;
        width: max(24px / var(--p-diagram-zoom, 1), dt('diagram.handle.size'));
        height: max(24px / var(--p-diagram-zoom, 1), dt('diagram.handle.size'));
        border-radius: 50%;
        outline: 0 none;
        transition: transform dt('diagram.transition.duration');
    }

    .p-diagram-handle::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%; /* rtl-physical: centred with translate(-50%) */
        box-sizing: border-box;
        width: dt('diagram.handle.size');
        height: dt('diagram.handle.size');
        transform: translate(-50%, -50%);
        border-radius: 50%;
        background: dt('diagram.handle.background');
        border: dt('diagram.handle.border.width') solid dt('diagram.handle.border.color');
        transition:
            background dt('diagram.transition.duration'),
            border-color dt('diagram.transition.duration');
    }

    .p-diagram-handle-top {
        top: 0;
        left: 50%; /* rtl-physical: diagram coordinates do not mirror */
        transform: translate(-50%, -50%);
    }

    .p-diagram-handle-bottom {
        top: 100%;
        left: 50%; /* rtl-physical: diagram coordinates do not mirror */
        transform: translate(-50%, -50%);
    }

    .p-diagram-handle-left {
        top: 50%;
        left: 0; /* rtl-physical: the left handle of a node */
        transform: translate(-50%, -50%);
    }

    .p-diagram-handle-right {
        top: 50%;
        left: 100%; /* rtl-physical: the right handle of a node */
        transform: translate(-50%, -50%);
    }

    .p-diagram-handle-connectable {
        cursor: crosshair;
    }

    .p-diagram-handle-connectable:hover::before,
    .p-diagram-handle[aria-expanded='true']::before {
        background: dt('diagram.handle.hover.background');
        border-color: dt('diagram.handle.hover.background');
    }

    .p-diagram-handle:focus-visible {
        outline: dt('diagram.node.focus.ring.width') dt('diagram.node.focus.ring.style') dt('diagram.node.focus.ring.color');
        outline-offset: 2px;
    }

    .p-diagram-handle-valid::before {
        background: dt('diagram.handle.valid.background');
        border-color: dt('diagram.handle.valid.background');
    }

    .p-diagram-handle-invalid::before {
        background: dt('diagram.handle.invalid.background');
        border-color: dt('diagram.handle.invalid.background');
    }

    .p-diagram-node-label {
        overflow-wrap: anywhere;
    }

    .p-diagram-edge {
        outline: 0 none;
        cursor: pointer;
    }

    .p-diagram-edge-path {
        stroke: dt('diagram.edge.color');
        stroke-width: dt('diagram.edge.width');
        transition: stroke dt('diagram.transition.duration');
    }

    .p-diagram-edge-selectable:hover .p-diagram-edge-path {
        stroke: dt('diagram.edge.hover.color');
    }

    .p-diagram-edge-selected .p-diagram-edge-path,
    .p-diagram-edge-selected:hover .p-diagram-edge-path {
        stroke: dt('diagram.edge.selected.color');
        stroke-width: calc(dt('diagram.edge.width') + 1px);
    }

    .p-diagram-edge:focus-visible .p-diagram-edge-interaction {
        stroke: dt('diagram.edge.focus.color');
        stroke-width: 8px;
        stroke-opacity: 0.35;
    }

    .p-diagram-edge-animated .p-diagram-edge-path {
        stroke-dasharray: 6 4;
        animation: p-diagram-dash 0.6s linear infinite;
    }

    .p-diagram-marker {
        color: dt('diagram.edge.color');
    }

    .p-diagram-marker-selected {
        color: dt('diagram.edge.selected.color');
    }

    .p-diagram-edge-label {
        padding: dt('diagram.edge.label.padding');
        background: dt('diagram.edge.label.background');
        color: dt('diagram.edge.label.color');
        border: 1px solid dt('diagram.edge.label.border.color');
        border-radius: dt('diagram.edge.label.border.radius');
        font-size: dt('diagram.edge.label.font.size');
        line-height: 1.25;
        white-space: nowrap;
        cursor: pointer;
    }

    .p-diagram-edge-label-selected {
        border-color: dt('diagram.edge.selected.color');
    }

    .p-diagram-connection-line {
        stroke: dt('diagram.connection.line.color');
        stroke-width: dt('diagram.edge.width');
        stroke-dasharray: 5 4;
    }

    .p-diagram-selection-box {
        background: dt('diagram.selection.box.background');
        border: 1px solid dt('diagram.selection.box.border.color');
        border-radius: 2px;
    }

    .p-diagram-controls {
        position: absolute;
        z-index: 3;
        inset-inline-start: dt('diagram.controls.offset');
        inset-block-end: dt('diagram.controls.offset');
        display: flex;
        flex-direction: column;
        gap: dt('diagram.controls.gap');
        padding: dt('diagram.controls.padding');
        background: dt('diagram.controls.background');
        border: 1px solid dt('diagram.controls.border.color');
        border-radius: dt('diagram.controls.border.radius');
        box-shadow: dt('diagram.controls.shadow');
    }

    .p-diagram-control-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: dt('diagram.controls.button.size');
        height: dt('diagram.controls.button.size');
        padding: 0;
        margin: 0;
        border: 0 none;
        border-radius: dt('diagram.controls.button.border.radius');
        background: transparent;
        color: dt('diagram.controls.button.color');
        cursor: pointer;
        transition:
            background dt('diagram.transition.duration'),
            color dt('diagram.transition.duration');
    }

    .p-diagram-control-button:not(:disabled):hover,
    .p-diagram-control-button[aria-pressed='true'] {
        background: dt('diagram.controls.button.hover.background');
        color: dt('diagram.controls.button.hover.color');
    }

    .p-diagram-control-button:disabled {
        opacity: 0.5;
        cursor: default;
    }

    .p-diagram-control-button:focus-visible {
        outline: dt('diagram.node.focus.ring.width') dt('diagram.node.focus.ring.style') dt('diagram.node.focus.ring.color');
        outline-offset: dt('diagram.node.focus.ring.offset');
    }

    .p-diagram-control-icon {
        width: 1rem;
        height: 1rem;
    }

    .p-diagram-minimap {
        position: absolute;
        z-index: 3;
        inset-inline-end: dt('diagram.controls.offset');
        inset-block-end: dt('diagram.controls.offset');
        width: dt('diagram.minimap.width');
        height: dt('diagram.minimap.height');
        background: dt('diagram.minimap.background');
        border: 1px solid dt('diagram.minimap.border.color');
        border-radius: dt('diagram.minimap.border.radius');
        box-shadow: dt('diagram.controls.shadow');
        cursor: pointer;
        touch-action: none;
    }

    .p-diagram-minimap-node {
        fill: dt('diagram.minimap.node.color');
    }

    .p-diagram-minimap-node-selected {
        fill: dt('diagram.minimap.selected.node.color');
    }

    .p-diagram-minimap-mask {
        fill: dt('diagram.minimap.mask.color');
    }

    .p-diagram-connect-menu {
        z-index: 4;
        min-width: 12rem;
        max-height: 16rem;
        overflow: auto;
        padding: dt('diagram.connect.menu.padding');
        background: dt('diagram.connect.menu.background');
        color: dt('diagram.connect.menu.color');
        border: 1px solid dt('diagram.connect.menu.border.color');
        border-radius: dt('diagram.connect.menu.border.radius');
        box-shadow: dt('diagram.connect.menu.shadow');
        outline: 0 none;
    }

    .p-diagram-connect-menu:focus-visible {
        outline: dt('diagram.node.focus.ring.width') dt('diagram.node.focus.ring.style') dt('diagram.node.focus.ring.color');
        outline-offset: dt('diagram.node.focus.ring.offset');
    }

    .p-diagram-connect-option {
        padding: dt('diagram.connect.menu.option.padding');
        border-radius: dt('diagram.connect.menu.option.border.radius');
        cursor: pointer;
    }

    .p-diagram-connect-option:hover {
        background: dt('diagram.connect.menu.option.hover.background');
    }

    .p-diagram-connect-option-active,
    .p-diagram-connect-option-active:hover {
        background: dt('diagram.connect.menu.option.focus.background');
        color: dt('diagram.connect.menu.option.focus.color');
    }

    .p-diagram-outline {
        position: absolute;
        z-index: 3;
        inset-block-start: dt('diagram.controls.offset');
        inset-inline-end: dt('diagram.controls.offset');
        max-width: min(20rem, calc(100% - 2rem));
        max-height: calc(100% - 2rem);
        overflow: auto;
        padding: dt('diagram.outline.padding');
        background: dt('diagram.controls.background');
        border: 1px solid dt('diagram.controls.border.color');
        border-radius: dt('diagram.controls.border.radius');
        box-shadow: dt('diagram.controls.shadow');
        font-size: dt('diagram.outline.font.size');
    }

    .p-diagram-outline ul {
        margin: 0;
        padding-inline-start: 1.25rem;
    }

    .p-diagram-outline > ul {
        padding-inline-start: 1rem;
    }

    .p-diagram-outline ul ul {
        color: dt('diagram.outline.muted.color');
    }

    @keyframes p-diagram-dash {
        to {
            stroke-dashoffset: -10;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-diagram-edge-animated .p-diagram-edge-path {
            animation: none;
        }

        .p-diagram-node,
        .p-diagram-handle,
        .p-diagram-handle::before,
        .p-diagram-edge-path,
        .p-diagram-control-button {
            transition: none;
        }
    }
`;
