import { Component } from '@angular/core';
import { HeatmapModule } from '@exhaustive-ui/core/heatmap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'colors-doc',
    standalone: true,
    imports: [HeatmapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The levels mix two shades of the primary color, set by the <i>heatmap.scale.low.color</i> and <i>heatmap.scale.high.color</i> design tokens, so the heatmap follows the theme in the light and dark color schemes. <i>steps</i> sets the
                number of levels. <i>colors</i> replaces them with any CSS colors, from the lowest values to the highest, and sets their number too; choose colors that keep the values readable.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-8">
            <p-heatmap [data]="scores" [xLabels]="quarters" [yLabels]="teams" [steps]="3" [showValues]="true" [cellHeight]="36" ariaLabel="Scores in three levels" />
            <p-heatmap [data]="scores" [xLabels]="quarters" [yLabels]="teams" [colors]="colors" [showValues]="true" [cellHeight]="36" ariaLabel="Scores with custom colors" />
        </div>
        <app-code></app-code>
    `
})
export class ColorsDoc {
    teams = ['North', 'South', 'East', 'West'];

    quarters = ['Q1', 'Q2', 'Q3', 'Q4'];

    scores = [
        [62, 71, 78, 84],
        [55, 49, 66, 72],
        [80, 86, 91, 88],
        [40, 52, 58, 69]
    ];

    colors = ['#fef3c7', '#fcd34d', '#f59e0b', '#b45309'];
}
