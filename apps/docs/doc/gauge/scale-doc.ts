import { Component } from '@angular/core';
import { GaugeModule, GaugeScale } from '@exhaustive-ui/core/gauge';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'scale-doc',
    standalone: true,
    imports: [GaugeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>scale</i> configures the ticks and their labels. Radial and linear gauges have a scale by default, arc gauges when <i>scale</i> is set. <i>step</i> is the interval between two major ticks, a round step by default;
                <i>ticks</i> lists the values of the major ticks instead; <i>minorTicks</i> is the number of intervals between two major ticks, drawn with minor ticks; <i>labels</i> hides the labels when false, and <i>labelFormatter</i> formats them.
                <i>false</i> removes the scale.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-8">
            <div class="flex flex-wrap justify-center gap-8">
                <p-gauge [value]="1.8" [min]="0" [max]="5" [scale]="arcScale" label="Bandwidth" [valueFormatter]="gbps" />
                <p-gauge type="radial" [value]="65" [scale]="fuelScale" label="Fuel" [valueFormatter]="percent" />
            </div>
            <p-gauge type="linear" [value]="1450" [min]="0" [max]="2000" [scale]="budgetScale" label="Monthly budget" [valueFormatter]="euros" />
        </div>
        <app-code></app-code>
    `
})
export class ScaleDoc {
    arcScale: GaugeScale = { step: 1, minorTicks: 4 };

    fuelScale: GaugeScale = { ticks: [0, 25, 50, 75, 100], minorTicks: 1, labelFormatter: (value: number) => ({ 0: 'E', 25: '¼', 50: '½', 75: '¾', 100: 'F' })[value] ?? `${value}` };

    budgetScale: GaugeScale = { step: 500, minorTicks: 5, labelFormatter: (value: number) => `${value / 1000}k` };

    gbps = (value: number) => `${value} Gb/s`;

    percent = (value: number) => `${value} %`;

    euros = (value: number) => `${value} €`;
}
