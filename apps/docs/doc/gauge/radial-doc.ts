import { Component } from '@angular/core';
import { GaugeModule } from '@exhaustive-ui/core/gauge';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'radial-doc',
    standalone: true,
    imports: [GaugeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>radial</i> type is a dial: a scale with major and minor ticks and labels, and a needle that points to the value, with the value under the needle. It goes from -135 to 135 degrees by default; <i>startAngle</i> and
                <i>endAngle</i> make a half dial or any other shape.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-8">
            <p-gauge type="radial" [value]="88" [min]="0" [max]="220" label="Speed" [valueFormatter]="speed" />
            <p-gauge type="radial" [value]="3.2" [min]="0" [max]="8" [startAngle]="-90" [endAngle]="90" label="Engine speed" [valueFormatter]="rpm" />
        </div>
        <app-code></app-code>
    `
})
export class RadialDoc {
    speed = (value: number) => `${value} km/h`;

    rpm = (value: number) => `${value}k rpm`;
}
