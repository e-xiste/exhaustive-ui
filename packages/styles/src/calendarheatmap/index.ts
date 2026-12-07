export const style = /*css*/ `
    .p-calendarheatmap {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: dt('calendarheatmap.gap');
        min-width: 0;
        font-size: dt('calendarheatmap.font.size');
        color: dt('calendarheatmap.axis.color');
    }

    .p-calendarheatmap-body {
        width: 100%;
        overflow-x: auto;
        overflow-y: hidden;
    }

    .p-calendarheatmap-svg {
        display: block;
        overflow: visible;
        font-size: dt('calendarheatmap.font.size');
        user-select: none;
    }

    .p-calendarheatmap-axis-label {
        fill: dt('calendarheatmap.axis.color');
    }

    .p-calendarheatmap-day {
        outline: 0 none;
        cursor: default;
    }

    .p-calendarheatmap-day-rect {
        fill: color-mix(in oklab, dt('calendarheatmap.scale.high.color') calc(var(--p-heatmap-intensity, 0) * 100%), dt('calendarheatmap.scale.low.color'));
        fill-opacity: 1;
        rx: dt('calendarheatmap.day.border.radius');
        stroke: transparent;
        stroke-width: 0;
    }

    .p-calendarheatmap-day-empty .p-calendarheatmap-day-rect {
        fill: dt('calendarheatmap.day.empty.background');
        stroke: dt('calendarheatmap.day.empty.border.color');
        stroke-width: 1px;
    }

    .p-calendarheatmap-day:hover .p-calendarheatmap-day-rect {
        stroke: dt('calendarheatmap.day.hover.border.color');
        stroke-width: 1.5px;
    }

    .p-calendarheatmap-day:focus-visible .p-calendarheatmap-day-rect {
        stroke: dt('calendarheatmap.focus.ring.color');
        stroke-width: dt('calendarheatmap.focus.ring.width');
    }

    .p-calendarheatmap-legend {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: dt('calendarheatmap.legend.gap');
        color: dt('calendarheatmap.legend.color');
        font-size: dt('calendarheatmap.font.size');
        line-height: 1;
    }

    .p-calendarheatmap-legend-swatch {
        display: inline-block;
        flex: none;
        width: dt('calendarheatmap.legend.swatch.size');
        height: dt('calendarheatmap.legend.swatch.size');
        border-radius: dt('calendarheatmap.day.border.radius');
        background: color-mix(in oklab, dt('calendarheatmap.scale.high.color') calc(var(--p-heatmap-intensity, 0) * 100%), dt('calendarheatmap.scale.low.color'));
    }

    .p-calendarheatmap-tooltip {
        position: absolute;
        z-index: 1;
        width: max-content;
        max-width: dt('calendarheatmap.tooltip.max.width');
        transform: translate(-50%, calc(-100% - dt('calendarheatmap.tooltip.gutter')));
        padding: dt('calendarheatmap.tooltip.padding');
        border-radius: dt('calendarheatmap.tooltip.border.radius');
        background: dt('calendarheatmap.tooltip.background');
        color: dt('calendarheatmap.tooltip.color');
        box-shadow: dt('calendarheatmap.tooltip.shadow');
        font-size: dt('calendarheatmap.tooltip.font.size');
        line-height: normal;
        pointer-events: none;
    }

    @media (forced-colors: active) {
        .p-calendarheatmap-svg,
        .p-calendarheatmap-legend-swatch {
            forced-color-adjust: none;
        }

        .p-calendarheatmap-axis-label {
            fill: CanvasText;
        }

        .p-calendarheatmap-day-rect,
        .p-calendarheatmap-day-empty .p-calendarheatmap-day-rect {
            stroke: CanvasText;
            stroke-width: 1px;
        }

        .p-calendarheatmap-day:hover .p-calendarheatmap-day-rect,
        .p-calendarheatmap-day:focus-visible .p-calendarheatmap-day-rect {
            stroke: Highlight;
            stroke-width: 3px;
        }

        .p-calendarheatmap-legend-swatch {
            outline: 1px solid CanvasText;
        }

        .p-calendarheatmap-tooltip {
            border: 1px solid CanvasText;
        }
    }
`;
