export const style = /*css*/ `
    .p-animatednumber {
        position: relative;
        display: inline-block;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
        transition: color dt('animatednumber.transition.duration');
    }

    .p-animatednumber-colored.p-animatednumber-up {
        color: dt('animatednumber.up.color');
    }

    .p-animatednumber-colored.p-animatednumber-down {
        color: dt('animatednumber.down.color');
    }

    .p-animatednumber-number {
        unicode-bidi: isolate;
        direction: ltr;
    }

    .p-animatednumber-symbol {
        white-space: pre;
    }

    .p-animatednumber-digit-rolling {
        mask-image: linear-gradient(to bottom, transparent 0, #000 dt('animatednumber.digit.mask.size'), #000 calc(100% - dt('animatednumber.digit.mask.size')), transparent 100%);
    }

    @media (prefers-reduced-motion: reduce) {
        .p-animatednumber {
            transition: none;
        }
    }
`;
