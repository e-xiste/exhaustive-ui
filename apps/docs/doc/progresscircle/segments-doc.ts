import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ProgressCircleModule } from '@exhaustive-ui/core/progresscircle';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'segments-doc',
    standalone: true,
    imports: [ProgressCircleModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>segments</i> splits the ring into chunks, for steps such as 3 of 5: set <i>max</i> to the same number so that each step fills one segment, and give <i>ariaValueText</i> a sentence such as "Step 3 of 5". The value can also fill the
                segments in part. <i>segmentGap</i> is the gap between two segments, in degrees.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-6">
            <div class="flex flex-wrap justify-center items-center gap-8">
                <p-progress-circle [value]="step()" [max]="5" [segments]="5" size="large" ariaLabel="Checkout" [ariaValueText]="'Step ' + step() + ' of 5'">
                    <ng-template #content let-value let-max="max">
                        <span>{{ value }}/{{ max }}</span>
                    </ng-template>
                </p-progress-circle>
                <p-progress-circle [value]="62" [segments]="10" [segmentGap]="10" severity="success" ariaLabel="Weekly goal" />
            </div>
            <div class="flex gap-2">
                <p-button label="Previous" severity="secondary" [outlined]="true" [disabled]="step() === 0" (onClick)="step.set(step() - 1)" />
                <p-button label="Next" [disabled]="step() === 5" (onClick)="step.set(step() + 1)" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class SegmentsDoc {
    step = signal(3);
}
