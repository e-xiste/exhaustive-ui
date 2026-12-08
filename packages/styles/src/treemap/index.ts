export const style = /*css*/ `
    .p-treemap {
        display: flex;
        flex-direction: column;
        gap: dt('treemap.gap');
        color: dt('treemap.color');
        font-family: inherit;
    }

    .p-treemap-breadcrumb-list {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('treemap.breadcrumb.gap');
        margin: 0;
        padding: 0;
        list-style: none;
        font-size: dt('treemap.breadcrumb.font.size');
    }

    .p-treemap-breadcrumb-item {
        display: inline-flex;
        align-items: center;
        gap: dt('treemap.breadcrumb.gap');
    }

    .p-treemap-breadcrumb-item + .p-treemap-breadcrumb-item::before {
        content: '/';
        color: dt('treemap.breadcrumb.separator.color');
    }

    .p-treemap-breadcrumb-button {
        margin: 0;
        padding: dt('treemap.breadcrumb.padding');
        border: 0 none;
        border-radius: dt('treemap.breadcrumb.border.radius');
        background: transparent;
        color: dt('treemap.breadcrumb.color');
        font: inherit;
        text-decoration: underline;
        text-underline-offset: 0.2em;
        cursor: pointer;
    }

    .p-treemap-breadcrumb-button:hover {
        color: dt('treemap.breadcrumb.hover.color');
    }

    .p-treemap-breadcrumb-button:focus-visible {
        outline: dt('treemap.breadcrumb.focus.ring.width') dt('treemap.breadcrumb.focus.ring.style') dt('treemap.breadcrumb.focus.ring.color');
        outline-offset: dt('treemap.breadcrumb.focus.ring.offset');
        box-shadow: dt('treemap.breadcrumb.focus.ring.shadow');
    }

    .p-treemap-breadcrumb-current {
        padding: dt('treemap.breadcrumb.padding');
        color: dt('treemap.breadcrumb.current.color');
        font-weight: dt('treemap.breadcrumb.current.font.weight');
    }

    .p-treemap-body {
        position: relative;
    }

    .p-treemap-container {
        position: relative;
        height: dt('treemap.height');
        overflow: hidden;
        border-radius: dt('treemap.border.radius');
        background: dt('treemap.background');
    }

    /*
     * The transparent border draws the gap between tiles: the fill stops at the padding box.
     * --p-treemap-tile-fill is the color of the tile, --p-treemap-tile-shade moves the smaller leaves
     * of a group a little away from their text color, so that neighbours of one color stay apart.
     */
    .p-treemap-tile {
        position: absolute;
        box-sizing: border-box;
        overflow: hidden;
        border: dt('treemap.tile.border.width') solid dt('treemap.tile.border.color');
        border-radius: dt('treemap.tile.border.radius');
        background-color: var(--p-treemap-tile-fill, transparent);
        /* Mixed with the opposite of the text color: the contrast of the text can only grow */
        background-color: color-mix(
            in srgb,
            var(--p-treemap-tile-fill, transparent),
            rgb(from currentColor calc(255 - r) calc(255 - g) calc(255 - b)) calc(var(--p-treemap-tile-shade, 0) * dt('treemap.tile.shade.step'))
        );
        background-clip: padding-box;
        cursor: pointer;
        outline: 0 none;
        transition: filter 0.15s;
    }

    .p-treemap-tile-light {
        color: dt('treemap.tile.inverted.color');
    }

    .p-treemap-tile-dark {
        color: dt('treemap.tile.color');
    }

    .p-treemap-tile-neutral {
        --p-treemap-tile-fill: dt('treemap.neutral.background');
        color: dt('treemap.neutral.color');
    }

    .p-treemap-tile-palette-1 {
        --p-treemap-tile-fill: dt('treemap.palette.color1.background');
        color: dt('treemap.palette.color1.color');
    }

    .p-treemap-tile-palette-2 {
        --p-treemap-tile-fill: dt('treemap.palette.color2.background');
        color: dt('treemap.palette.color2.color');
    }

    .p-treemap-tile-palette-3 {
        --p-treemap-tile-fill: dt('treemap.palette.color3.background');
        color: dt('treemap.palette.color3.color');
    }

    .p-treemap-tile-palette-4 {
        --p-treemap-tile-fill: dt('treemap.palette.color4.background');
        color: dt('treemap.palette.color4.color');
    }

    .p-treemap-tile-palette-5 {
        --p-treemap-tile-fill: dt('treemap.palette.color5.background');
        color: dt('treemap.palette.color5.color');
    }

    .p-treemap-tile-palette-6 {
        --p-treemap-tile-fill: dt('treemap.palette.color6.background');
        color: dt('treemap.palette.color6.color');
    }

    .p-treemap-tile-scale-1 {
        --p-treemap-tile-fill: dt('treemap.scale.step1.background');
        color: dt('treemap.scale.step1.color');
    }

    .p-treemap-tile-scale-2 {
        --p-treemap-tile-fill: dt('treemap.scale.step2.background');
        color: dt('treemap.scale.step2.color');
    }

    .p-treemap-tile-scale-3 {
        --p-treemap-tile-fill: dt('treemap.scale.step3.background');
        color: dt('treemap.scale.step3.color');
    }

    .p-treemap-tile-scale-4 {
        --p-treemap-tile-fill: dt('treemap.scale.step4.background');
        color: dt('treemap.scale.step4.color');
    }

    .p-treemap-tile-scale-5 {
        --p-treemap-tile-fill: dt('treemap.scale.step5.background');
        color: dt('treemap.scale.step5.color');
    }

    .p-treemap-tile-scale-6 {
        --p-treemap-tile-fill: dt('treemap.scale.step6.background');
        color: dt('treemap.scale.step6.color');
    }

    .p-treemap-tile-scale-7 {
        --p-treemap-tile-fill: dt('treemap.scale.step7.background');
        color: dt('treemap.scale.step7.color');
    }

    /* An open group is a light tint of its color, with the text color of the page */
    .p-treemap-tile.p-treemap-tile-expanded {
        background-color: color-mix(in srgb, var(--p-treemap-tile-fill, transparent) dt('treemap.group.tint'), dt('treemap.background'));
        color: dt('treemap.header.color');
    }

    .p-treemap-tile:not(.p-treemap-tile-expanded):hover {
        filter: dt('treemap.tile.hover.filter');
    }

    .p-treemap-tile-expanded:hover > .p-treemap-header {
        text-decoration: underline;
        text-underline-offset: 0.2em;
    }

    .p-treemap-tile-selected {
        box-shadow: inset 0 0 0 dt('treemap.tile.selected.width') currentColor;
    }

    .p-treemap-tile:not(.p-treemap-tile-expanded).p-treemap-tile-selected:hover {
        box-shadow: inset 0 0 0 dt('treemap.tile.selected.width') currentColor;
    }

    /* Two rings, light and dark, so that the focus is visible on any tile color. */
    .p-treemap-tile:focus-visible {
        z-index: 1;
        outline: dt('treemap.tile.focus.width') solid dt('treemap.tile.color');
        outline-offset: calc(-1 * dt('treemap.tile.focus.width'));
        box-shadow: inset 0 0 0 calc(2 * dt('treemap.tile.focus.width')) dt('treemap.tile.inverted.color');
    }

    .p-treemap-header,
    .p-treemap-content {
        display: flex;
        min-width: 0;
        line-height: 1.25;
    }

    .p-treemap-header {
        box-sizing: border-box;
        align-items: center;
        gap: 0.5em;
        padding: dt('treemap.header.padding');
        font-size: dt('treemap.header.font.size');
        font-weight: dt('treemap.header.font.weight');
    }

    .p-treemap-content {
        flex-direction: column;
        height: 100%;
        box-sizing: border-box;
        padding: dt('treemap.tile.padding');
        font-size: dt('treemap.tile.font.size');
    }

    .p-treemap-label,
    .p-treemap-value {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    .p-treemap-content .p-treemap-label {
        font-weight: dt('treemap.tile.font.weight');
    }

    .p-treemap-header .p-treemap-label {
        flex: 0 1 auto;
    }

    .p-treemap-header .p-treemap-value {
        flex: 0 0 auto;
        margin-inline-start: auto;
        font-weight: dt('treemap.tile.value.font.weight');
        font-variant-numeric: tabular-nums;
    }

    .p-treemap-content .p-treemap-value {
        font-size: dt('treemap.tile.value.font.size');
        font-weight: dt('treemap.tile.value.font.weight');
        font-variant-numeric: tabular-nums;
    }

    .p-treemap-tooltip {
        position: absolute;
        z-index: 2;
        max-width: dt('treemap.tooltip.max.width');
        padding: dt('treemap.tooltip.padding');
        border-radius: dt('treemap.tooltip.border.radius');
        background: dt('treemap.tooltip.background');
        color: dt('treemap.tooltip.color');
        box-shadow: dt('treemap.tooltip.shadow');
        font-size: dt('treemap.tooltip.font.size');
        line-height: 1.4;
        pointer-events: none;
        width: max-content;
    }

    .p-treemap-tooltip-label {
        font-weight: 600;
    }

    .p-treemap-empty {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        color: dt('treemap.empty.color');
    }

    .p-treemap-transitioning .p-treemap-tile {
        transition:
            left dt('treemap.transition.duration') ease-in-out,
            top dt('treemap.transition.duration') ease-in-out,
            width dt('treemap.transition.duration') ease-in-out,
            height dt('treemap.transition.duration') ease-in-out;
    }

    .p-treemap-transitioning .p-treemap-tile-enter {
        animation: p-treemap-enter dt('treemap.transition.duration') ease-in;
    }

    @keyframes p-treemap-enter {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-treemap-transitioning .p-treemap-tile,
        .p-treemap-transitioning .p-treemap-tile-enter {
            transition: none;
            animation: none;
        }

        .p-treemap-tile {
            transition: none;
        }
    }

    @media (forced-colors: active) {
        .p-treemap-tile {
            border-color: CanvasText;
            background: Canvas;
            color: CanvasText;
        }

        .p-treemap-tile-expanded > .p-treemap-header {
            border-block-end: 1px solid CanvasText;
        }

        .p-treemap-tile-selected {
            background: Highlight;
            color: HighlightText;
        }

        .p-treemap-tile:focus-visible {
            outline-color: Highlight;
            box-shadow: none;
            outline-width: 3px;
            outline-offset: -3px;
        }

        .p-treemap-tooltip {
            border: 1px solid CanvasText;
        }
    }
`;
