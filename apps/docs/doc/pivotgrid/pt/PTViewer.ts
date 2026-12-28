import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { PivotGridModule, PivotLayout } from '@exhaustive-ui/core/pivotgrid';

@Component({
    selector: 'pivotgrid-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, PivotGridModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-pivot-grid class="w-full" [data]="data" [layout]="layout" scrollHeight="14rem" ariaLabel="Pass through" />
        </app-docptviewer>
    `
})
export class PTViewer {
    data = [
        { region: 'Europe', channel: 'Online', revenue: 1200 },
        { region: 'Europe', channel: 'Partners', revenue: 800 },
        { region: 'Americas', channel: 'Online', revenue: 1500 },
        { region: 'Americas', channel: 'Partners', revenue: 600 }
    ];

    layout: PivotLayout = { rows: ['region'], columns: ['channel'], values: [{ field: 'revenue' }] };

    docs = [{ data: getPTOptions('PivotGrid'), key: 'PivotGrid' }];
}
