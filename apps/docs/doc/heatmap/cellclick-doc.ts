import { Component, signal } from '@angular/core';
import { HeatmapCellClickEvent, HeatmapDatum, HeatmapModule } from '@exhaustive-ui/core/heatmap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'cellclick-doc',
    standalone: true,
    imports: [HeatmapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>data</i> also takes a list of <i>{{ '{' }} x, y, value {{ '}' }}</i> objects, whose <i>x</i> and <i>y</i> are labels or indexes; categories that are not in <i>xLabels</i> or <i>yLabels</i> are added after them. A cell without value
                is empty: it has a dashed border and its accessible name says "no data".
            </p>
            <p><i>cellClick</i> emits the cell that is clicked, or activated with <i>Enter</i> or <i>Space</i>, with its labels, value and level.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-heatmap [data]="tests" [xLabels]="browsers" [yLabels]="suites" [showValues]="true" [valueFormatter]="percent" [cellHeight]="36" ariaLabel="Test pass rate by suite and browser" (cellClick)="onCellClick($event)" />
            <p class="m-0" aria-live="polite">{{ selected() }}</p>
        </div>
        <app-code></app-code>
    `
})
export class CellClickDoc {
    browsers = ['Chrome', 'Firefox', 'Safari', 'Edge'];

    suites = ['Forms', 'Tables', 'Overlays', 'Charts'];

    tests: HeatmapDatum[] = [
        { x: 'Chrome', y: 'Forms', value: 98 },
        { x: 'Firefox', y: 'Forms', value: 96 },
        { x: 'Safari', y: 'Forms', value: 91 },
        { x: 'Edge', y: 'Forms', value: 97 },
        { x: 'Chrome', y: 'Tables', value: 94 },
        { x: 'Firefox', y: 'Tables', value: 89 },
        { x: 'Edge', y: 'Tables', value: 93 },
        { x: 'Chrome', y: 'Overlays', value: 88 },
        { x: 'Firefox', y: 'Overlays', value: 84 },
        { x: 'Safari', y: 'Overlays', value: 72 },
        { x: 'Edge', y: 'Overlays', value: 87 },
        { x: 'Chrome', y: 'Charts', value: 99 },
        { x: 'Safari', y: 'Charts', value: 95 },
        { x: 'Edge', y: 'Charts', value: 98 }
    ];

    selected = signal('Click a cell, or press Enter on it.');

    percent = (value: number) => `${value}%`;

    onCellClick(event: HeatmapCellClickEvent) {
        const { yLabel, xLabel, value, formattedValue } = event.cell;

        this.selected.set(value === null ? `${yLabel} on ${xLabel}: not run yet.` : `${yLabel} on ${xLabel}: ${formattedValue} of the tests pass.`);
    }
}
