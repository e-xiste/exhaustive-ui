import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { DashboardGridItem, DashboardGridModule } from '@exhaustive-ui/core/dashboardgrid';

@Component({
    selector: 'dashboardgrid-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, DashboardGridModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-dashboard-grid class="w-full" [(layout)]="layout" editable [rowHeight]="48" ariaLabel="Pass through dashboard" />
        </app-docptviewer>
    `
})
export class PTViewer {
    layout: DashboardGridItem[] = [
        { id: 'a', label: 'Sales', x: 0, y: 0, w: 6, h: 2 },
        { id: 'b', label: 'Traffic', x: 6, y: 0, w: 6, h: 2 }
    ];

    docs = [{ data: getPTOptions('DashboardGrid'), key: 'DashboardGrid' }];
}
