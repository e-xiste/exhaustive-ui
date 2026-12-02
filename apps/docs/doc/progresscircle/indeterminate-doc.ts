import { Component } from '@angular/core';
import { ProgressCircleModule } from '@exhaustive-ui/core/progresscircle';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'indeterminate-doc',
    standalone: true,
    imports: [ProgressCircleModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>mode</i> set to <i>indeterminate</i> turns an arc around the ring while the duration of the task is unknown; switch back to <i>determinate</i> once the progress is known. The value is hidden and <i>aria-valuenow</i> removed, but
                the <i>content</i> template is still shown. With reduced motion, the arc turns slowly without stretching.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center items-center gap-8">
            <p-progress-circle mode="indeterminate" ariaLabel="Connecting" />
            <p-progress-circle mode="indeterminate" size="small" severity="secondary" ariaLabel="Syncing" />
        </div>
        <app-code></app-code>
    `
})
export class IndeterminateDoc {}
