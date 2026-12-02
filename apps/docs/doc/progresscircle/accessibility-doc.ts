import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: ` <div>
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                ProgressCircle has the <i>progressbar</i> role with <i>aria-valuemin</i>, <i>aria-valuemax</i> and <i>aria-valuenow</i>, set from <i>min</i>, <i>max</i> and the clamped <i>value</i>. <i>aria-valuetext</i> is the displayed value, such
                as "60%" or "420 MB"; <i>ariaValueText</i> replaces it with a sentence, such as "Step 3 of 5", which matters with a <i>content</i> template or with segments. Name every progress circle with <i>ariaLabel</i> or with
                <i>ariaLabelledBy</i> pointing to a visible label. The SVG ring is hidden from assistive technologies.
            </p>
            <p>
                In indeterminate mode, <i>aria-valuenow</i> and <i>aria-valuetext</i> are removed, as the WAI-ARIA progressbar role asks. A progress bar is not announced when its value changes: announce the start and the end of a long task with a
                polite live region, as in the upload example.
            </p>
            <p>
                The indicator of each severity keeps a contrast of 3:1 or more with the background in light and dark mode. Do not rely on the color alone: pair a success or danger color with an icon or a text. The transition of the value and the
                stretching of the indeterminate arc are disabled when the user prefers reduced motion.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>Not applicable, the component is not interactive and is not in the tab order.</p>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<span id="upload-label">Uploading report.pdf</span>
<p-progress-circle ariaLabelledBy="upload-label" [value]="40" />

<p-progress-circle ariaLabel="Checkout" [value]="3" [max]="5" [segments]="5" ariaValueText="Step 3 of 5" />`
    };
}
