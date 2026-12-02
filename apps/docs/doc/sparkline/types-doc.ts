import { Component } from '@angular/core';
import { SparklineModule } from '@exhaustive-ui/core/sparkline';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'types-doc',
    standalone: true,
    imports: [SparklineModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>type</i> picks the chart. <i>line</i> is the default and <i>area</i> fills below the line, down to zero when the values cross it. <i>bar</i> draws a bar per value from the zero line, the negative values below it in their own color.
                <i>winloss</i> only shows the sign of each value, a bar up for a win and down for a loss, whatever its size. <i>bullet</i> compares the last value, the bar, to a target given by <i>referenceLine</i>, on qualitative bands set by
                <i>ranges</i>.
            </p>
            <p>
                The scale runs from the smallest to the largest value, from 0 for bars and bullet charts; <i>min</i> and <i>max</i> fix it, for example to compare the rows of a table on the same scale. <i>curve</i> set to <i>smooth</i> draws a
                monotone curve, that never goes above or below the values. A <i>null</i> value leaves a gap in the line.
            </p>
        </app-docsectiontext>
        <div class="card">
            <ul class="list-none m-0 p-0 grid gap-4" style="grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr))">
                <li class="flex items-center justify-between gap-4">
                    <span>Line</span>
                    <p-sparkline [data]="data" width="8rem" height="2rem" ariaLabel="Line" />
                </li>
                <li class="flex items-center justify-between gap-4">
                    <span>Smooth line with a gap</span>
                    <p-sparkline [data]="gaps" curve="smooth" width="8rem" height="2rem" ariaLabel="Smooth line with a gap" />
                </li>
                <li class="flex items-center justify-between gap-4">
                    <span>Area</span>
                    <p-sparkline [data]="data" type="area" width="8rem" height="2rem" ariaLabel="Area" />
                </li>
                <li class="flex items-center justify-between gap-4">
                    <span>Bar</span>
                    <p-sparkline [data]="profit" type="bar" width="8rem" height="2rem" ariaLabel="Bar" />
                </li>
                <li class="flex items-center justify-between gap-4">
                    <span>Win-loss</span>
                    <p-sparkline [data]="results" type="winloss" width="8rem" height="2rem" ariaLabel="Win-loss" />
                </li>
                <li class="flex items-center justify-between gap-4">
                    <span>Bullet</span>
                    <p-sparkline [data]="[68]" type="bullet" [referenceLine]="80" [ranges]="[50, 75, 100]" width="8rem" height="1.25rem" ariaLabel="Bullet" />
                </li>
            </ul>
        </div>
        <app-code></app-code>
    `
})
export class TypesDoc {
    data = [5, 9, 7, 12, 10, 14, 11, 16, 13, 18];

    gaps = [5, 9, 7, 12, null, null, 11, 16, 13, 18];

    profit = [4, -2, 6, 3, -5, 7, 2, -1, 5, 8];

    results = [1, 1, -1, 1, -1, -1, 1, 1, 1, -1, 1, 1];
}
