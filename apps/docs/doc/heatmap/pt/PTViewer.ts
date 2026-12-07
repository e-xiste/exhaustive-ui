import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { HeatmapModule } from '@exhaustive-ui/core/heatmap';

@Component({
    selector: 'heatmap-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, HeatmapModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-heatmap class="w-full max-w-md" [data]="data" [xLabels]="['Q1', 'Q2', 'Q3', 'Q4']" [yLabels]="['North', 'South', 'East']" [showValues]="true" ariaLabel="Sales by region and quarter" />
        </app-docptviewer>
    `
})
export class PTViewer {
    data = [
        [12, 18, 25, 31],
        [8, null, 14, 22],
        [27, 33, 29, 40]
    ];

    docs = [{ data: getPTOptions('Heatmap'), key: 'Heatmap' }];
}
