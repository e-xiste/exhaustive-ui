export const style = /*css*/ `
    .p-sparkline {
        position: relative;
        display: inline-block;
        box-sizing: border-box;
        flex: none;
        vertical-align: middle;
        line-height: 0;
        padding: dt('sparkline.padding');
        color: dt('sparkline.color');
    }

    .p-sparkline-svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
        border-radius: dt('sparkline.border.radius');
        outline: 0 none;
    }

    .p-sparkline-svg:focus-visible {
        box-shadow: dt('sparkline.focus.ring.shadow');
        outline: dt('sparkline.focus.ring.width') dt('sparkline.focus.ring.style') dt('sparkline.focus.ring.color');
        outline-offset: dt('sparkline.focus.ring.offset');
    }

    .p-sparkline-line {
        stroke: dt('sparkline.color');
        stroke-width: dt('sparkline.line.width');
    }

    .p-sparkline-area {
        fill: dt('sparkline.color');
        fill-opacity: dt('sparkline.area.opacity');
    }

    .p-sparkline-bars {
        fill: dt('sparkline.color');
    }

    .p-sparkline-bars-negative {
        fill: dt('sparkline.negative.color');
        fill-opacity: 1;
    }

    .p-sparkline-svg[data-p-active] .p-sparkline-bars,
    .p-sparkline-svg[data-p-active] .p-sparkline-bars-negative {
        fill-opacity: dt('sparkline.bar.inactive.opacity');
    }

    .p-sparkline-active-bar {
        fill: dt('sparkline.color');
    }

    .p-sparkline-active-bar-negative {
        fill: dt('sparkline.negative.color');
    }

    .p-sparkline-baseline {
        stroke: dt('sparkline.baseline.color');
        stroke-opacity: 1;
    }

    .p-sparkline-reference-line {
        stroke: dt('sparkline.reference.line.color');
        stroke-width: dt('sparkline.reference.line.width');
    }

    .p-sparkline-bullet .p-sparkline-reference-line {
        stroke: dt('sparkline.target.color');
        stroke-width: dt('sparkline.target.width');
    }

    .p-sparkline-range {
        fill-opacity: 1;
    }

    .p-sparkline-range[data-p-range='0'] {
        fill: dt('sparkline.range.first.background');
    }

    .p-sparkline-range[data-p-range='1'] {
        fill: dt('sparkline.range.second.background');
    }

    .p-sparkline-range[data-p-range='2'] {
        fill: dt('sparkline.range.third.background');
    }

    .p-sparkline-marker {
        stroke: dt('sparkline.marker.color');
        stroke-width: dt('sparkline.marker.size');
    }

    .p-sparkline-marker-min {
        stroke: dt('sparkline.marker.min.color');
    }

    .p-sparkline-marker-max {
        stroke: dt('sparkline.marker.max.color');
    }

    .p-sparkline-active-marker {
        stroke: dt('sparkline.color');
        stroke-width: dt('sparkline.active.marker.size');
    }

    .p-sparkline-tooltip {
        position: absolute;
        z-index: 1;
        width: max-content;
        max-width: dt('sparkline.tooltip.max.width');
        transform: translate(-50%, calc(-100% - dt('sparkline.tooltip.gutter')));
        padding: dt('sparkline.tooltip.padding');
        border-radius: dt('sparkline.tooltip.border.radius');
        background: dt('sparkline.tooltip.background');
        color: dt('sparkline.tooltip.color');
        box-shadow: dt('sparkline.tooltip.shadow');
        font-size: dt('sparkline.tooltip.font.size');
        line-height: normal;
        white-space: nowrap;
        pointer-events: none;
    }
`;
