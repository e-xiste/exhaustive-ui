import { Component } from '@angular/core';
import { GaugeModule } from '@exhaustive-ui/core/gauge';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'arc-doc',
    standalone: true,
    imports: [GaugeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>startAngle</i> and <i>endAngle</i> shape the arc, in degrees, 0 at the top and clockwise: -90 and 90 draw the default half circle, -135 and 135 three quarters of a circle. <i>thickness</i> sets the width of the arc, in units of the
                drawing, which is about 200 units wide, and <i>reverse</i> fills it from the end. <i>color</i> takes any CSS color, design token variables included.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-8">
            <p-gauge [value]="64" label="Three quarters" [startAngle]="-135" [endAngle]="135" />
            <p-gauge [value]="38" label="Thin" [thickness]="6" color="var(--p-primary-color)" />
            <p-gauge [value]="81" label="Reverse" [reverse]="true" [thickness]="24" />
        </div>
        <app-code></app-code>
    `
})
export class ArcDoc {}
