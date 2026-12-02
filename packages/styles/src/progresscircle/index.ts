export const style = /*css*/ `
    .p-progresscircle {
        position: relative;
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        vertical-align: middle;
        width: dt('progresscircle.size');
        height: dt('progresscircle.size');
        container-type: inline-size;
    }

    .p-progresscircle-sm {
        width: dt('progresscircle.sm.size');
        height: dt('progresscircle.sm.size');
    }

    .p-progresscircle-lg {
        width: dt('progresscircle.lg.size');
        height: dt('progresscircle.lg.size');
    }

    .p-progresscircle-svg {
        position: absolute;
        inset: 0;
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
    }

    .p-progresscircle-track {
        stroke: dt('progresscircle.track.color');
        stroke-opacity: 1;
    }

    .p-progresscircle-indicator {
        stroke: dt('progresscircle.indicator.color');
        transition: stroke-dasharray dt('progresscircle.transition.duration') ease-in-out;
    }

    .p-progresscircle-secondary .p-progresscircle-indicator {
        stroke: dt('progresscircle.secondary.color');
    }

    .p-progresscircle-success .p-progresscircle-indicator {
        stroke: dt('progresscircle.success.color');
    }

    .p-progresscircle-info .p-progresscircle-indicator {
        stroke: dt('progresscircle.info.color');
    }

    .p-progresscircle-warn .p-progresscircle-indicator {
        stroke: dt('progresscircle.warn.color');
    }

    .p-progresscircle-danger .p-progresscircle-indicator {
        stroke: dt('progresscircle.danger.color');
    }

    .p-progresscircle-contrast .p-progresscircle-indicator {
        stroke: dt('progresscircle.contrast.color');
    }

    .p-progresscircle-label {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        max-width: 80%;
        text-align: center;
        line-height: 1.1;
        font-variant-numeric: tabular-nums;
        color: dt('progresscircle.label.color');
        font-size: dt('progresscircle.label.font.size');
        font-weight: dt('progresscircle.label.font.weight');
    }

    .p-progresscircle-indeterminate .p-progresscircle-svg {
        animation: p-progresscircle-rotate 2s linear infinite;
    }

    .p-progresscircle-indeterminate .p-progresscircle-indicator {
        transition: none;
        stroke-dasharray: 70 200;
        animation: p-progresscircle-dash 1.5s ease-in-out infinite;
    }

    @keyframes p-progresscircle-rotate {
        100% {
            transform: rotate(360deg);
        }
    }

    @keyframes p-progresscircle-dash {
        0% {
            stroke-dasharray: 1 200;
            stroke-dashoffset: 0;
        }
        50% {
            stroke-dasharray: 70 200;
            stroke-dashoffset: -14;
        }
        100% {
            stroke-dasharray: 70 200;
            stroke-dashoffset: -99;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-progresscircle-indicator {
            transition: none;
        }

        .p-progresscircle-indeterminate .p-progresscircle-svg {
            animation-duration: 4s;
        }

        .p-progresscircle-indeterminate .p-progresscircle-indicator {
            stroke-dasharray: 30 200;
            animation: none;
        }
    }
`;
