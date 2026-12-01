import { Injectable } from '@angular/core';
import { BaseStyle } from '@exhaustive-ui/core/base';

// The svg of an icon of @exhaustive-ui/icons (icon input) sits at the top of the 1em line box, where a font glyph sits with line-height 1.
const style = /*css*/ `
    .p-inputicon > svg[data-pi] {
        vertical-align: top;
    }
`;

const classes = {
    root: 'p-inputicon'
};

@Injectable()
export class InputIconStyle extends BaseStyle {
    name = 'inputicon';

    style = style;

    classes = classes;
}
