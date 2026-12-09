import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'contributing-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                The component styles use logical properties (<i>inset-inline-start</i>, <i>margin-inline-end</i>, <i>padding-inline-start</i>, <i>border-inline-end</i>, <i>border-start-start-radius</i>, <i>text-align: start</i>...).
                <i>pnpm rtl:check</i>, run by the CI, fails on a physical declaration (<i>left</i>, <i>margin-right</i>, <i>text-align: left</i>, a four-value <i>padding</i> whose left and right differ...) in <i>packages/styles/src</i> and the
                component style folders, unless the side is really physical and the line says why with an allow comment. It also fails on logical properties inside <i>:dir(rtl)</i> rules, which would flip twice.
            </p>
            <app-code [code]="allowCode" [hideToggleCode]="true"></app-code>
            <p>
                On the docs dev server, add <i>?dir=rtl</i> to the address of a page to render it right-to-left, and <i>pnpm rtl:screenshots</i> captures a set of pages in that mode. <i>packages/core/src/utils/rtl.test.ts</i> renders the components
                in <i>dir="rtl"</i> and checks the swapped keys, the mirrored positions, the flipped icons and the isolation.
            </p>
        </app-docsectiontext>
    `
})
export class ContributingDoc {
    allowCode: Code = {
        scss: `.p-dock-left {
    left: 0; /* rtl-physical: position="left" is a physical side */
}`
    };
}
