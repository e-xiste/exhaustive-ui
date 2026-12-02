import { Component } from '@angular/core';
import { SparklineModule } from '@exhaustive-ui/core/sparkline';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'markers-doc',
    standalone: true,
    imports: [SparklineModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>showMarkers</i> puts a dot on some points of a line or an area: <i>last</i>, <i>minmax</i> for the lowest and the highest values, in their own colors, or <i>all</i>. The dots keep their size and stay round whatever the width and
                the height of the chart.
            </p>
            <p>
                <i>referenceLine</i> draws a dashed line at a value, a goal for example, or at a statistic of the data: <i>average</i>, <i>median</i>, <i>min</i> or <i>max</i>. The scale includes it, so it stays in view. In a bullet chart it is the
                target.
            </p>
        </app-docsectiontext>
        <div class="card">
            <ul class="list-none m-0 p-0 grid gap-4" style="grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr))">
                <li class="flex items-center justify-between gap-4">
                    <span>Last value</span>
                    <p-sparkline [data]="data" showMarkers="last" width="9rem" height="2rem" ariaLabel="Last value" />
                </li>
                <li class="flex items-center justify-between gap-4">
                    <span>Lowest and highest</span>
                    <p-sparkline [data]="data" showMarkers="minmax" width="9rem" height="2rem" ariaLabel="Lowest and highest" />
                </li>
                <li class="flex items-center justify-between gap-4">
                    <span>All points</span>
                    <p-sparkline [data]="data" showMarkers="all" width="9rem" height="2rem" ariaLabel="All points" />
                </li>
                <li class="flex items-center justify-between gap-4">
                    <span>Average</span>
                    <p-sparkline [data]="data" referenceLine="average" width="9rem" height="2rem" ariaLabel="Average" />
                </li>
                <li class="flex items-center justify-between gap-4">
                    <span>Goal of 20</span>
                    <p-sparkline [data]="data" type="bar" [referenceLine]="20" width="9rem" height="2rem" ariaLabel="Goal of 20" />
                </li>
            </ul>
        </div>
        <app-code></app-code>
    `
})
export class MarkersDoc {
    data = [8, 12, 9, 15, 6, 11, 14, 17, 13, 16];
}
