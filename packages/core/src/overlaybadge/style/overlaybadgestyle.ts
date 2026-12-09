import { Injectable } from '@angular/core';
import { BaseStyle } from '@exhaustive-ui/core/base';

const style = /*css*/ `
.p-overlaybadge {
    position: relative;
}

.p-overlaybadge .p-badge {
    position: absolute;
    top: 0;
    inset-inline-end: 0;
    transform: translate(50%, -50%);
    transform-origin: 100% 0;
    margin: 0;
    outline-width: dt('overlaybadge.outline.width');
    outline-style: solid;
    outline-color: dt('overlaybadge.outline.color');
}

.p-overlaybadge .p-badge:dir(rtl) {
    transform: translate(-50%, -50%);
    transform-origin: 0 0;
}
`;

const classes = {
    root: 'p-overlaybadge'
};

@Injectable()
export class OverlayBadgeStyle extends BaseStyle {
    name = 'overlaybadge';

    style = style;

    classes = classes;
}
