import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'css-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                Without Tailwind, set the stroke width with two inherited CSS variables, <i>--p-icon-stroke-round</i> (1.75 by default) and <i>--p-icon-stroke-sharp</i> (1.5 by default), on any element: every icon inside follows. Size and color come
                from <i>font-size</i> and <i>color</i>.
            </p>
            <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true" />
        </app-docsectiontext>
    `
})
export class CssDoc {
    code: Code = {
        scss: `/* bold icons in headings and buttons */
h1, h2, .p-button-label {
    --p-icon-stroke-round: 2.25;
    --p-icon-stroke-sharp: 2;
}

/* light icons in a dense table */
.p-datatable {
    --p-icon-stroke-round: 1.25;
    --p-icon-stroke-sharp: 1.25;
}

/* a larger, colored icon */
.status p-icon {
    font-size: 1.5rem;
    color: var(--p-green-600);
}`
    };
}
