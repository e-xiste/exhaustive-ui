import { Component } from '@angular/core';
import { GaugeModule } from '@exhaustive-ui/core/gauge';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [GaugeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Gauge displays its <i>value</i> on a scale from <i>min</i> to <i>max</i>, 0 to 100 by default. The default <i>arc</i> type fills a half circle up to the value and writes the value in its center, formatted by <i>valueFormatter</i>. It
                is a read-only indicator, not an input: use Knob or Slider to let the user change a value. The <i>label</i> is a visible caption that also names the gauge for screen readers.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-gauge [value]="72" label="Storage used" [valueFormatter]="percent" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    percent = (value: number) => `${value} %`;
}
