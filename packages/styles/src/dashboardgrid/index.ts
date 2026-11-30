export const style = /*css*/ `
    .p-dashboardgrid {
        display: block;
        position: relative;
        min-width: 0;
        max-width: 100%;
    }

    .p-dashboardgrid-grid {
        gap: dt('dashboardgrid.gap');
        min-width: 0;
    }

    .p-dashboardgrid-item {
        position: relative;
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        box-sizing: border-box;
        overflow: hidden;
        padding: dt('dashboardgrid.item.padding');
        background: dt('dashboardgrid.item.background');
        color: dt('dashboardgrid.item.color');
        border: 1px solid dt('dashboardgrid.item.border.color');
        border-radius: dt('dashboardgrid.item.border.radius');
        box-shadow: dt('dashboardgrid.item.shadow');
        transition:
            border-color dt('dashboardgrid.transition.duration'),
            box-shadow dt('dashboardgrid.transition.duration');
    }

    .p-dashboardgrid-item-content {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
    }

    .p-dashboardgrid-item-static {
        background: dt('dashboardgrid.item.static.background');
    }

    .p-dashboardgrid-editable .p-dashboardgrid-item-draggable,
    .p-dashboardgrid-editable .p-dashboardgrid-item-resizable {
        user-select: none;
    }

    .p-dashboardgrid-editable:not(.p-dashboardgrid-with-handle) .p-dashboardgrid-item-draggable {
        cursor: grab;
        /* the tile follows the finger instead of scrolling the page; a drag handle keeps the page scrollable */
        touch-action: none;
    }

    .p-dashboardgrid-editable [data-p-drag-handle] {
        cursor: grab;
        touch-action: none;
    }

    .p-dashboardgrid-editable .p-dashboardgrid-item-draggable:hover,
    .p-dashboardgrid-editable .p-dashboardgrid-item-resizable:hover {
        border-color: dt('dashboardgrid.item.hover.border.color');
    }

    .p-dashboardgrid-item:focus-visible {
        box-shadow: dt('dashboardgrid.item.focus.ring.shadow');
        outline: dt('dashboardgrid.item.focus.ring.width') dt('dashboardgrid.item.focus.ring.style') dt('dashboardgrid.item.focus.ring.color');
        outline-offset: dt('dashboardgrid.item.focus.ring.offset');
    }

    .p-dashboardgrid-item-grabbed,
    .p-dashboardgrid-item-grabbed:hover,
    .p-dashboardgrid-item-resizing,
    .p-dashboardgrid-item-resizing:hover {
        border-color: dt('dashboardgrid.item.grabbed.border.color');
        box-shadow: dt('dashboardgrid.item.grabbed.shadow');
        z-index: 1;
    }

    .p-dashboardgrid-item-dragging,
    .p-dashboardgrid-item-dragging:hover {
        z-index: 2;
        cursor: grabbing;
        border-color: dt('dashboardgrid.item.grabbed.border.color');
        box-shadow: dt('dashboardgrid.item.dragging.shadow');
        opacity: 0.92;
        transition: none;
        will-change: transform;
    }

    .p-dashboardgrid-dragging,
    .p-dashboardgrid-dragging * {
        cursor: grabbing;
    }

    .p-dashboardgrid-placeholder {
        z-index: 0;
        box-sizing: border-box;
        background: dt('dashboardgrid.placeholder.background');
        border: 2px dashed dt('dashboardgrid.placeholder.border.color');
        border-radius: dt('dashboardgrid.placeholder.border.radius');
        pointer-events: none;
    }

    .p-dashboardgrid-resize-handle {
        position: absolute;
        z-index: 1;
        box-sizing: border-box;
        touch-action: none;
        color: dt('dashboardgrid.resize.handle.color');
    }

    .p-dashboardgrid-resize-handle:hover,
    .p-dashboardgrid-item-resizing .p-dashboardgrid-resize-handle {
        color: dt('dashboardgrid.resize.handle.hover.color');
    }

    /* corners: an L drawn with two borders, in a larger hit area */
    .p-dashboardgrid-resize-handle-se,
    .p-dashboardgrid-resize-handle-sw,
    .p-dashboardgrid-resize-handle-ne,
    .p-dashboardgrid-resize-handle-nw {
        width: dt('dashboardgrid.resize.handle.size');
        height: dt('dashboardgrid.resize.handle.size');
    }

    .p-dashboardgrid-resize-handle-se::after,
    .p-dashboardgrid-resize-handle-sw::after,
    .p-dashboardgrid-resize-handle-ne::after,
    .p-dashboardgrid-resize-handle-nw::after {
        content: '';
        position: absolute;
        width: 0.5rem;
        height: 0.5rem;
        border: 0 solid currentColor;
    }

    .p-dashboardgrid-resize-handle-se {
        inset-block-end: 0;
        inset-inline-end: 0;
        cursor: nwse-resize;
    }

    .p-dashboardgrid-resize-handle-se::after {
        inset-block-end: 0.25rem;
        inset-inline-end: 0.25rem;
        border-block-end-width: 2px;
        border-inline-end-width: 2px;
        border-end-end-radius: 2px;
    }

    .p-dashboardgrid-resize-handle-sw {
        inset-block-end: 0;
        inset-inline-start: 0;
        cursor: nesw-resize;
    }

    .p-dashboardgrid-resize-handle-sw::after {
        inset-block-end: 0.25rem;
        inset-inline-start: 0.25rem;
        border-block-end-width: 2px;
        border-inline-start-width: 2px;
        border-end-start-radius: 2px;
    }

    .p-dashboardgrid-resize-handle-ne {
        inset-block-start: 0;
        inset-inline-end: 0;
        cursor: nesw-resize;
    }

    .p-dashboardgrid-resize-handle-ne::after {
        inset-block-start: 0.25rem;
        inset-inline-end: 0.25rem;
        border-block-start-width: 2px;
        border-inline-end-width: 2px;
        border-start-end-radius: 2px;
    }

    .p-dashboardgrid-resize-handle-nw {
        inset-block-start: 0;
        inset-inline-start: 0;
        cursor: nwse-resize;
    }

    .p-dashboardgrid-resize-handle-nw::after {
        inset-block-start: 0.25rem;
        inset-inline-start: 0.25rem;
        border-block-start-width: 2px;
        border-inline-start-width: 2px;
        border-start-start-radius: 2px;
    }

    /* the start and end corners are mirrored in right-to-left layouts */
    .p-dashboardgrid-resize-handle-se:dir(rtl),
    .p-dashboardgrid-resize-handle-nw:dir(rtl) {
        cursor: nesw-resize;
    }

    .p-dashboardgrid-resize-handle-sw:dir(rtl),
    .p-dashboardgrid-resize-handle-ne:dir(rtl) {
        cursor: nwse-resize;
    }

    /* sides: a bar along the edge, shown on hover */
    .p-dashboardgrid-resize-handle-e,
    .p-dashboardgrid-resize-handle-w {
        inset-block: dt('dashboardgrid.resize.handle.size');
        width: 0.5rem;
        cursor: ew-resize;
    }

    .p-dashboardgrid-resize-handle-e {
        inset-inline-end: 0;
    }

    .p-dashboardgrid-resize-handle-w {
        inset-inline-start: 0;
    }

    .p-dashboardgrid-resize-handle-n,
    .p-dashboardgrid-resize-handle-s {
        inset-inline: dt('dashboardgrid.resize.handle.size');
        height: 0.5rem;
        cursor: ns-resize;
    }

    .p-dashboardgrid-resize-handle-n {
        inset-block-start: 0;
    }

    .p-dashboardgrid-resize-handle-s {
        inset-block-end: 0;
    }

    .p-dashboardgrid-resize-handle-e::after,
    .p-dashboardgrid-resize-handle-w::after,
    .p-dashboardgrid-resize-handle-n::after,
    .p-dashboardgrid-resize-handle-s::after {
        content: '';
        position: absolute;
        inset: 0;
        margin: auto;
        border-radius: 2px;
        background: currentColor;
        opacity: 0;
        transition: opacity dt('dashboardgrid.transition.duration');
    }

    .p-dashboardgrid-resize-handle-e::after,
    .p-dashboardgrid-resize-handle-w::after {
        width: 3px;
        height: 2rem;
        max-height: 100%;
    }

    .p-dashboardgrid-resize-handle-n::after,
    .p-dashboardgrid-resize-handle-s::after {
        width: 2rem;
        max-width: 100%;
        height: 3px;
    }

    .p-dashboardgrid-item:hover .p-dashboardgrid-resize-handle::after,
    .p-dashboardgrid-item:focus-visible .p-dashboardgrid-resize-handle::after,
    .p-dashboardgrid-item-resizing .p-dashboardgrid-resize-handle::after {
        opacity: 1;
    }

    .p-dashboardgrid-resize-handle-se::after,
    .p-dashboardgrid-resize-handle-sw::after,
    .p-dashboardgrid-resize-handle-ne::after,
    .p-dashboardgrid-resize-handle-nw::after {
        opacity: 1;
    }

    @media (prefers-reduced-motion: reduce) {
        .p-dashboardgrid-item,
        .p-dashboardgrid-resize-handle::after {
            transition: none;
        }
    }
`;
