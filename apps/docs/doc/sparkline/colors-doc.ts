import { Component } from '@angular/core';
import { SparklineModule } from '@exhaustive-ui/core/sparkline';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'colors-doc',
    standalone: true,
    imports: [SparklineModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The chart follows the theme: the line, the area and the positive bars use the <i>sparkline.color</i> design token, the primary color by default, and the negative bars and the losses <i>sparkline.negative.color</i>. <i>color</i> and
                <i>negativeColor</i> override them on one chart with any CSS color, design token variables included. <i>strokeWidth</i> sets the width of the line in pixels.
            </p>
        </app-docsectiontext>
        <div class="card">
            <ul class="list-none m-0 p-0 grid gap-4" style="grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr))">
                <li class="flex items-center justify-between gap-4">
                    <span>Theme colors</span>
                    <p-sparkline [data]="profit" type="bar" width="9rem" height="2rem" ariaLabel="Theme colors" />
                </li>
                <li class="flex items-center justify-between gap-4">
                    <span>Custom colors</span>
                    <p-sparkline [data]="profit" type="bar" color="var(--p-sky-600)" negativeColor="var(--p-orange-600)" width="9rem" height="2rem" ariaLabel="Custom colors" />
                </li>
                <li class="flex items-center justify-between gap-4">
                    <span>Thick green line</span>
                    <p-sparkline [data]="data" type="area" color="var(--p-green-600)" [strokeWidth]="2.5" width="9rem" height="2rem" ariaLabel="Thick green line" />
                </li>
            </ul>
        </div>
        <app-code></app-code>
    `
})
export class ColorsDoc {
    data = [8, 12, 9, 15, 6, 11, 14, 17, 13, 16];

    profit = [4, -2, 6, 3, -5, 7, 2, -1, 5, 8];
}
