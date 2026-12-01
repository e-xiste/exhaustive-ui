import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                An icon is decorative by default: the svg has <i>aria-hidden="true"</i> and <i>focusable="false"</i>, and the text next to it conveys the meaning. When an icon carries meaning on its own, set <i>label</i>: the svg gets
                <i>role="img"</i> and the label as <i>aria-label</i>, and is no longer hidden. An icon-only button is labelled by the button itself (<i>aria-label</i> on the button), not by the icon.
            </p>
            <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true" />
            <h3>Contrast and motion</h3>
            <p>Icons use the current text color, so they meet the contrast of the text. The light weight is meant for large sizes; keep regular or bold below 20px. <i>spin</i> stops when the user prefers reduced motion.</p>
        </app-docsectiontext>
    `
})
export class AccessibilityDoc {
    code: Code = {
        typescript: `<!-- decorative: hidden from assistive technologies -->
<span><p-icon [icon]="check" /> Saved</span>

<!-- meaningful on its own -->
<p-icon [icon]="exclamationTriangle" label="Warning" />

<!-- icon-only button: label the button -->
<button type="button" aria-label="Delete"><p-icon [icon]="trash" /></button>`
    };
}
