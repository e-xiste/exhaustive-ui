import { Component } from '@angular/core';
import { ProgressCircleModule } from '@exhaustive-ui/core/progresscircle';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [ProgressCircleModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                ProgressCircle draws the progress of a task as a ring that fills up clockwise from the top, with the value in its center. <i>value</i> goes from <i>min</i> to <i>max</i>, 0 and 100 by default; values outside the range are clamped. The
                ring is a pure SVG, rendered on the server, with no dependency.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center items-center gap-8">
            <p-progress-circle [value]="25" ariaLabel="Profile completion" />
            <p-progress-circle [value]="60" ariaLabel="Course progress" />
            <p-progress-circle [value]="100" ariaLabel="Backup" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {}
