import { Component } from '@angular/core';
import { GaugeModule, GaugeRange } from '@exhaustive-ui/core/gauge';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'ranges-doc',
    standalone: true,
    imports: [GaugeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>ranges</i> draws colored bands on the scale, from <i>from</i> to <i>to</i>. Without <i>color</i> or <i>severity</i>, they take the success, warn and danger colors of the theme in that order; <i>severity</i> picks a theme color and
                <i>color</i> any CSS color. The value takes the color of the range it is in, unless <i>colorByRange</i> is false or <i>color</i> is set.
            </p>
            <p>The <i>label</i> of the range the value is in is displayed under the value and read by screen readers with it, so that the color is never the only information.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-8">
            <div class="flex flex-wrap justify-center gap-8">
                <p-gauge [value]="72" [ranges]="ranges" label="CPU load" [valueFormatter]="percent" />
                <p-gauge type="radial" [value]="91" [ranges]="ranges" label="Memory" [valueFormatter]="percent" />
            </div>
            <p-gauge type="linear" [value]="38" [min]="0" [max]="150" [ranges]="airQuality" label="Air quality index" />
        </div>
        <app-code></app-code>
    `
})
export class RangesDoc {
    ranges: GaugeRange[] = [
        { from: 0, to: 60, label: 'Normal' },
        { from: 60, to: 85, label: 'High' },
        { from: 85, to: 100, label: 'Critical' }
    ];

    airQuality: GaugeRange[] = [
        { from: 0, to: 50, color: '#15803d', label: 'Good' },
        { from: 50, to: 100, color: '#ca8a04', label: 'Moderate' },
        { from: 100, to: 150, severity: 'danger', label: 'Unhealthy' }
    ];

    percent = (value: number) => `${value} %`;
}
