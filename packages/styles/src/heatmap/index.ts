export const style = /*css*/ `
    .p-heatmap {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: dt('heatmap.gap');
        min-width: 0;
        font-size: dt('heatmap.font.size');
        color: dt('heatmap.axis.color');
    }

    .p-heatmap-body {
        width: 100%;
        overflow-x: auto;
        overflow-y: hidden;
    }

    .p-heatmap-svg {
        display: block;
        overflow: visible;
        font-size: dt('heatmap.font.size');
        user-select: none;
    }

    .p-heatmap-axis-label {
        fill: dt('heatmap.axis.color');
    }

    .p-heatmap-cell {
        outline: 0 none;
        cursor: default;
    }

    .p-heatmap-cell-rect {
        fill: color-mix(in oklab, dt('heatmap.scale.high.color') calc(var(--p-heatmap-intensity, 0) * 100%), dt('heatmap.scale.low.color'));
        fill-opacity: 1;
        rx: dt('heatmap.cell.border.radius');
        stroke: transparent;
        stroke-width: 0;
    }

    .p-heatmap-cell[data-p-side='negative'] .p-heatmap-cell-rect {
        fill: color-mix(in oklab, dt('heatmap.diverging.negative.color') calc(var(--p-heatmap-intensity, 0) * 100%), dt('heatmap.diverging.middle.color'));
    }

    .p-heatmap-cell[data-p-side='positive'] .p-heatmap-cell-rect {
        fill: color-mix(in oklab, dt('heatmap.diverging.positive.color') calc(var(--p-heatmap-intensity, 0) * 100%), dt('heatmap.diverging.middle.color'));
    }

    .p-heatmap-cell[data-p-side='middle'] .p-heatmap-cell-rect {
        fill: dt('heatmap.diverging.middle.color');
    }

    .p-heatmap-cell-empty .p-heatmap-cell-rect {
        fill: dt('heatmap.cell.empty.background');
        stroke: dt('heatmap.cell.empty.border.color');
        stroke-width: 1px;
        stroke-dasharray: 3 2;
    }

    .p-heatmap-cell:hover .p-heatmap-cell-rect {
        stroke: dt('heatmap.cell.hover.border.color');
        stroke-width: 1.5px;
        stroke-dasharray: none;
    }

    .p-heatmap-cell:focus-visible .p-heatmap-cell-rect {
        stroke: dt('heatmap.focus.ring.color');
        stroke-width: dt('heatmap.focus.ring.width');
        stroke-dasharray: none;
    }

    .p-heatmap-cell-label {
        fill: dt('heatmap.cell.label.color');
        font-size: dt('heatmap.cell.label.font.size');
        font-weight: dt('heatmap.cell.label.font.weight');
        font-variant-numeric: tabular-nums;
        pointer-events: none;
    }

    .p-heatmap-cell[data-p-tone='medium'] .p-heatmap-cell-label {
        fill: dt('heatmap.cell.label.medium.color');
    }

    .p-heatmap-cell[data-p-tone='high'] .p-heatmap-cell-label {
        fill: dt('heatmap.cell.label.strong.color');
    }

    /* Where relative colors are supported, the values are black or white, whichever contrasts most with the color of their level. */
    @supports (color: oklch(from red l c h)) {
        .p-heatmap-cell[data-p-tone] .p-heatmap-cell-label {
            fill: oklch(from color-mix(in oklab, dt('heatmap.scale.high.color') calc(var(--p-heatmap-intensity, 0) * 100%), dt('heatmap.scale.low.color')) clamp(0, (0.555 - l) * 100000, 1) 0 0);
        }

        .p-heatmap-cell[data-p-side='negative'] .p-heatmap-cell-label {
            fill: oklch(from color-mix(in oklab, dt('heatmap.diverging.negative.color') calc(var(--p-heatmap-intensity, 0) * 100%), dt('heatmap.diverging.middle.color')) clamp(0, (0.555 - l) * 100000, 1) 0 0);
        }

        .p-heatmap-cell[data-p-side='positive'] .p-heatmap-cell-label {
            fill: oklch(from color-mix(in oklab, dt('heatmap.diverging.positive.color') calc(var(--p-heatmap-intensity, 0) * 100%), dt('heatmap.diverging.middle.color')) clamp(0, (0.555 - l) * 100000, 1) 0 0);
        }

        .p-heatmap-cell[data-p-side='middle'] .p-heatmap-cell-label {
            fill: oklch(from dt('heatmap.diverging.middle.color') clamp(0, (0.555 - l) * 100000, 1) 0 0);
        }
    }

    .p-heatmap-legend {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: dt('heatmap.legend.gap');
        color: dt('heatmap.legend.color');
        font-size: dt('heatmap.font.size');
        line-height: 1;
    }

    .p-heatmap-legend-label {
        font-variant-numeric: tabular-nums;
    }

    .p-heatmap-legend-swatch {
        display: inline-block;
        flex: none;
        width: dt('heatmap.legend.swatch.width');
        height: dt('heatmap.legend.swatch.height');
        border-radius: dt('heatmap.legend.swatch.border.radius');
        background: color-mix(in oklab, dt('heatmap.scale.high.color') calc(var(--p-heatmap-intensity, 0) * 100%), dt('heatmap.scale.low.color'));
    }

    .p-heatmap-legend-swatch[data-p-side='negative'] {
        background: color-mix(in oklab, dt('heatmap.diverging.negative.color') calc(var(--p-heatmap-intensity, 0) * 100%), dt('heatmap.diverging.middle.color'));
    }

    .p-heatmap-legend-swatch[data-p-side='positive'] {
        background: color-mix(in oklab, dt('heatmap.diverging.positive.color') calc(var(--p-heatmap-intensity, 0) * 100%), dt('heatmap.diverging.middle.color'));
    }

    .p-heatmap-legend-swatch[data-p-side='middle'] {
        background: dt('heatmap.diverging.middle.color');
    }

    .p-heatmap-tooltip {
        position: absolute;
        z-index: 1;
        width: max-content;
        max-width: dt('heatmap.tooltip.max.width');
        transform: translate(-50%, calc(-100% - dt('heatmap.tooltip.gutter')));
        padding: dt('heatmap.tooltip.padding');
        border-radius: dt('heatmap.tooltip.border.radius');
        background: dt('heatmap.tooltip.background');
        color: dt('heatmap.tooltip.color');
        box-shadow: dt('heatmap.tooltip.shadow');
        font-size: dt('heatmap.tooltip.font.size');
        line-height: normal;
        pointer-events: none;
    }

    @media (forced-colors: active) {
        .p-heatmap-svg,
        .p-heatmap-legend-swatch {
            forced-color-adjust: none;
        }

        .p-heatmap-axis-label {
            fill: CanvasText;
        }

        .p-heatmap-cell-rect,
        .p-heatmap-cell-empty .p-heatmap-cell-rect {
            stroke: CanvasText;
            stroke-width: 1px;
        }

        .p-heatmap-cell:hover .p-heatmap-cell-rect,
        .p-heatmap-cell:focus-visible .p-heatmap-cell-rect {
            stroke: Highlight;
            stroke-width: 3px;
        }

        .p-heatmap-legend-swatch {
            outline: 1px solid CanvasText;
        }

        .p-heatmap-tooltip {
            border: 1px solid CanvasText;
        }
    }
`;
