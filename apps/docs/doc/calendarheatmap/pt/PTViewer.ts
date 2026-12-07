import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { CalendarHeatmapDatum, CalendarHeatmapModule } from '@exhaustive-ui/core/calendarheatmap';

@Component({
    selector: 'calendarheatmap-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, CalendarHeatmapModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-calendar-heatmap [data]="data" start="2026-04-01" end="2026-05-31" ariaLabel="Activity in April and May 2026" />
        </app-docptviewer>
    `
})
export class PTViewer {
    data: CalendarHeatmapDatum[] = Array.from({ length: 61 }, (_, i) => ({ date: new Date(2026, 3, 1 + i), value: (i * 5) % 9 }));

    docs = [{ data: getPTOptions('CalendarHeatmap'), key: 'CalendarHeatmap' }];
}
