import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { SparklineModule } from '@exhaustive-ui/core/sparkline';

@Component({
    selector: 'sparkline-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, SparklineModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="flex flex-wrap items-center justify-center gap-6">
                <p-sparkline [data]="data" type="area" showMarkers="minmax" referenceLine="average" width="10rem" height="3rem" ariaLabel="Visitors" />
                <p-sparkline [data]="mixed" type="bar" width="10rem" height="3rem" ariaLabel="Balance" />
                <p-sparkline [data]="[68]" type="bullet" [referenceLine]="80" [ranges]="[50, 75, 100]" width="10rem" height="1.5rem" ariaLabel="Score" />
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    data = [12, 15, 9, 14, 18, 13, 21, 19, 24];

    mixed = [4, -2, 6, 3, -5, 7, 2, -1];

    docs = [{ data: getPTOptions('Sparkline'), key: 'Sparkline' }];
}
