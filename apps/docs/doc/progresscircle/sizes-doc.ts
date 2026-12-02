import { Component } from '@angular/core';
import { ProgressCircleModule } from '@exhaustive-ui/core/progresscircle';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'sizes-doc',
    standalone: true,
    imports: [ProgressCircleModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>size</i> set to <i>small</i> or <i>large</i> picks a preset size; any other size is set with the <i>--p-progresscircle-size</i> CSS variable, and the value in the center follows it. <i>strokeWidth</i> is the width of the ring, in
                percent of the size of the circle, 8 by default.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center items-center gap-8">
            <p-progress-circle [value]="40" size="small" ariaLabel="Small" />
            <p-progress-circle [value]="40" ariaLabel="Default size" />
            <p-progress-circle [value]="40" size="large" ariaLabel="Large" />
            <p-progress-circle [value]="40" [strokeWidth]="14" style="--p-progresscircle-size: 8rem" ariaLabel="Custom size and stroke" />
            <p-progress-circle [value]="40" [strokeWidth]="14" [showValue]="false" style="--p-progresscircle-size: 1.5rem" ariaLabel="Inline" />
        </div>
        <app-code></app-code>
    `
})
export class SizesDoc {}
