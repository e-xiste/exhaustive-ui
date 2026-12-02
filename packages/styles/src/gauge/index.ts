export const style = /*css*/ `
    .p-gauge {
        position: relative;
        display: inline-flex;
        flex-direction: column-reverse;
        align-items: center;
        gap: dt('gauge.gap');
        vertical-align: middle;
        width: dt('gauge.size');
        max-width: 100%;
        color: dt('gauge.color');
        font-family: inherit;
    }

    .p-gauge-horizontal {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        width: 100%;
    }

    .p-gauge-vertical {
        flex-direction: column-reverse;
        width: auto;
        height: dt('gauge.vertical.size');
    }

    .p-gauge-body {
        position: relative;
        width: 100%;
        line-height: 0;
    }

    .p-gauge-vertical .p-gauge-body {
        flex: 1 1 auto;
        min-height: 0;
        width: auto;
        height: 100%;
    }

    .p-gauge-svg {
        display: block;
        width: 100%;
        height: auto;
        overflow: visible;
    }

    .p-gauge-vertical .p-gauge-svg {
        width: auto;
        height: 100%;
    }

    .p-gauge-label {
        color: dt('gauge.label.color');
        font-size: dt('gauge.label.font.size');
        font-weight: dt('gauge.label.font.weight');
        line-height: normal;
        text-align: center;
    }

    .p-gauge-horizontal .p-gauge-label {
        text-align: start;
    }

    .p-gauge-track {
        stroke: dt('gauge.track.background');
    }

    .p-gauge-linear .p-gauge-track {
        stroke: none;
        fill: dt('gauge.track.background');
    }

    .p-gauge-value {
        stroke: dt('gauge.value.background');
    }

    .p-gauge-value-success,
    .p-gauge-range-success {
        stroke: dt('gauge.range.success.background');
        fill: dt('gauge.range.success.background');
    }

    .p-gauge-value-info,
    .p-gauge-range-info {
        stroke: dt('gauge.range.info.background');
        fill: dt('gauge.range.info.background');
    }

    .p-gauge-value-warn,
    .p-gauge-range-warn {
        stroke: dt('gauge.range.warn.background');
        fill: dt('gauge.range.warn.background');
    }

    .p-gauge-value-danger,
    .p-gauge-range-danger {
        stroke: dt('gauge.range.danger.background');
        fill: dt('gauge.range.danger.background');
    }

    .p-gauge-value-secondary,
    .p-gauge-range-secondary {
        stroke: dt('gauge.range.secondary.background');
        fill: dt('gauge.range.secondary.background');
    }

    .p-gauge-value {
        fill: none;
    }

    .p-gauge-arc .p-gauge-range,
    .p-gauge-radial .p-gauge-range {
        fill: none;
    }

    .p-gauge-linear .p-gauge-range {
        stroke: none;
    }

    .p-gauge-ticks {
        stroke: dt('gauge.tick.color');
        fill: dt('gauge.tick.label.color');
    }

    .p-gauge-tick-label {
        fill: dt('gauge.tick.label.color');
        font-size: dt('gauge.tick.label.font.size');
        font-variant-numeric: tabular-nums;
    }

    .p-gauge-needle {
        fill: dt('gauge.needle.background');
        transform-box: view-box;
    }

    .p-gauge-pointer {
        fill: dt('gauge.pointer.background');
    }

    .p-gauge-value-text {
        fill: dt('gauge.value.text.color');
        font-weight: dt('gauge.value.text.font.weight');
        font-variant-numeric: tabular-nums;
    }

    .p-gauge-arc .p-gauge-value-text {
        font-size: dt('gauge.value.text.arc.font.size');
    }

    .p-gauge-radial .p-gauge-value-text {
        font-size: dt('gauge.value.text.radial.font.size');
    }

    .p-gauge-linear .p-gauge-value-text {
        font-size: dt('gauge.value.text.linear.font.size');
    }

    .p-gauge-range-label {
        fill: dt('gauge.range.label.color');
        font-weight: dt('gauge.range.label.font.weight');
    }

    .p-gauge-arc .p-gauge-range-label {
        font-size: dt('gauge.range.label.font.size');
    }

    .p-gauge-radial .p-gauge-range-label,
    .p-gauge-linear .p-gauge-range-label {
        font-size: dt('gauge.range.label.small.font.size');
    }

    .p-gauge-center {
        position: absolute;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        max-width: 70%;
        transform: translate(-50%, -50%);
        line-height: normal;
        text-align: center;
        color: dt('gauge.value.text.color');
    }

    .p-gauge-center[data-p-position='above'] {
        transform: translate(-50%, -100%);
    }

    .p-gauge-animated .p-gauge-value {
        transition: stroke-dasharray dt('gauge.transition.duration') ease-out, stroke dt('gauge.transition.duration') ease-out;
    }

    .p-gauge-animated .p-gauge-needle,
    .p-gauge-animated .p-gauge-pointer {
        transition: transform dt('gauge.transition.duration') ease-out;
    }

    @media (prefers-reduced-motion: reduce) {
        .p-gauge-animated .p-gauge-value,
        .p-gauge-animated .p-gauge-needle,
        .p-gauge-animated .p-gauge-pointer {
            transition: none;
        }
    }
`;
