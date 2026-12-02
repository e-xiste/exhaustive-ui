import { Component } from '@angular/core';
import { GaugeModule, GaugeRange } from '@exhaustive-ui/core/gauge';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [GaugeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A <i>center</i> template replaces the value text of an arc or radial gauge. It receives the value as implicit variable, its <i>percent</i> on the scale, the <i>formattedValue</i> and the <i>range</i> the value is in. It is HTML,
                placed above the center of a half circle and on the center of a larger arc.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-8">
            <p-gauge [value]="72" label="Sales goal">
                <ng-template #center let-percent="percent">
                    <span class="text-4xl font-bold">{{ percent }} %</span>
                    <span class="text-sm text-muted-color">of 100 sales</span>
                </ng-template>
            </p-gauge>
            <p-gauge [value]="7840" [min]="0" [max]="10000" [startAngle]="-135" [endAngle]="135" [ranges]="ranges" label="Daily steps">
                <ng-template #center let-formatted="formattedValue" let-range="range">
                    <span class="text-3xl font-bold">{{ formatted }}</span>
                    <span class="text-sm text-muted-color">{{ range?.label }}</span>
                </ng-template>
            </p-gauge>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    ranges: GaugeRange[] = [
        { from: 0, to: 5000, severity: 'secondary', label: 'Keep going' },
        { from: 5000, to: 10000, severity: 'success', label: 'Almost there' }
    ];
}
