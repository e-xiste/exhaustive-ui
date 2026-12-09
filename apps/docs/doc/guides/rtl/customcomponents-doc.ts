import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'customcomponents-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                Custom components can use the helpers of the library, from <i>&#64;exhaustive-ui/core/utils</i>. <i>isRtl(element)</i> tells whether an element is laid out right-to-left, and <i>logicalArrowKey(key, element)</i> returns the
                left-to-right arrow key that has the same meaning: in a right-to-left context, ArrowLeft comes back as ArrowRight, the key that means "next".
            </p>
            <app-code [code]="keyCode" [hideToggleCode]="true"></app-code>
            <p>In your own styles, prefer the logical properties (<i>margin-inline-start</i>, <i>padding-inline-end</i>, <i>inset-inline-start</i>, <i>text-align: start</i>) to <i>left</i> and <i>right</i>.</p>
        </app-docsectiontext>
    `
})
export class CustomComponentsDoc {
    keyCode: Code = {
        typescript: `import { logicalArrowKey } from '@exhaustive-ui/core/utils';

onKeyDown(event: KeyboardEvent) {
    switch (logicalArrowKey(event.code, event.target as Element)) {
        case 'ArrowRight':
            this.next();
            break;
        case 'ArrowLeft':
            this.previous();
            break;
    }
}`
    };
}
