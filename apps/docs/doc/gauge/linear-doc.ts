import { Component } from '@angular/core';
import { GaugeModule } from '@exhaustive-ui/core/gauge';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'linear-doc',
    standalone: true,
    imports: [GaugeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>linear</i> type is a bar with a pointer and a scale. It is horizontal by default and takes the full width; it starts on the right in a right-to-left page. With <i>orientation</i> set to <i>vertical</i> the minimum is at the
                bottom and <i>size</i> is the height.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-8">
            <p-gauge type="linear" [value]="42" label="Upload progress" [valueFormatter]="percent" />
            <div class="flex flex-wrap justify-center gap-12">
                <p-gauge type="linear" orientation="vertical" [value]="21" [min]="-10" [max]="40" label="Temperature" [valueFormatter]="celsius" />
                <p-gauge type="linear" orientation="vertical" [value]="7.5" [min]="0" [max]="10" size="14rem" label="Water level" [valueFormatter]="meters" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class LinearDoc {
    percent = (value: number) => `${value} %`;

    celsius = (value: number) => `${value} °C`;

    meters = (value: number) => `${value} m`;
}
