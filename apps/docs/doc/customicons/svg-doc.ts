import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'svg-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, RouterModule],
    template: `
        <app-docsectiontext>
            <p>Inline SVGs are embedded inside the dom.</p>
            <p>
                An icon drawn on a 24×24 grid can also be given to any <i>icon</i> input or option as an object with a name and the path data, <i>&#123; n: 'chevron-down', d: 'M6 9l6 6 6-6', s: 'r' &#125;</i>, the shape of the
                <a [routerLink]="'/exhaustive-icons'" class="doc-link">Exhaustive Icons</a> constants: the component draws it as an inline svg.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
    `
})
export class SVGDoc {
    code: Code = {
        html: `<p-select>
    <ng-template #dropdownicon>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <g id="chevron-down">
                <path d="M12,15.25a.74.74,0,0,1-.53-.22l-5-5A.75.75,0,0,1,7.53,9L12,13.44,16.47,9A.75.75,0,0,1,17.53,10l-5,5A.74.74,0,0,1,12,15.25Z"/>
            </g>
        </svg>
    </ng-template>
</p-select>`
    };
}
