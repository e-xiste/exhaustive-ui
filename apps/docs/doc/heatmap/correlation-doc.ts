import { Component } from '@angular/core';
import { HeatmapModule } from '@exhaustive-ui/core/heatmap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'correlation-doc',
    standalone: true,
    imports: [HeatmapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A <i>diverging</i> scale has two colors on each side of a neutral <i>center</i>, 0 by default, for values that go below and above it. Here, a correlation matrix: <i>min</i> and <i>max</i> fix the scale from -1 to 1, the darkest cells
                are the strongest correlations in either direction. It has seven levels by default; <i>steps</i> changes their number.
            </p>
            <p>With <i>showValues</i>, each cell shows its value, so the color is never the only cue; the text takes a contrasting color on the darker levels.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-heatmap class="w-full max-w-2xl" [data]="matrix" [xLabels]="variables" [yLabels]="variables" scale="diverging" [min]="-1" [max]="1" [showValues]="true" [valueFormatter]="format" [cellHeight]="44" ariaLabel="Correlation matrix" />
        </div>
        <app-code></app-code>
    `
})
export class CorrelationDoc {
    variables = ['Price', 'Rating', 'Reviews', 'Returns', 'Delivery', 'Discount'];

    matrix = [
        [1, 0.42, 0.18, -0.36, 0.08, -0.71],
        [0.42, 1, 0.64, -0.58, -0.22, -0.12],
        [0.18, 0.64, 1, -0.27, -0.05, 0.31],
        [-0.36, -0.58, -0.27, 1, 0.47, 0.15],
        [0.08, -0.22, -0.05, 0.47, 1, 0.02],
        [-0.71, -0.12, 0.31, 0.15, 0.02, 1]
    ];

    format = (value: number) => value.toFixed(2);
}
