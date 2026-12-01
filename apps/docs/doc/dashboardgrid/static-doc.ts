import { Component } from '@angular/core';
import { DashboardGridItem, DashboardGridModule } from '@exhaustive-ui/core/dashboardgrid';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { lock } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'static-doc',
    standalone: true,
    imports: [SvgIcon, DashboardGridModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A <i>static</i> tile never moves: it can not be dragged or resized, a dragged tile can not be dropped over it, and the tiles pushed or compacted go around it. It is not focusable in edit mode, since nothing can be done to it. Use it
                for a header, a notice or a tile the user must keep in view.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-dashboard-grid [(layout)]="layout" editable [rowHeight]="56" ariaLabel="Dashboard with static tiles">
                <ng-template [pDashboardGridItem]="layout" let-tile>
                    <div class="flex items-center gap-2">
                        @if (tile.static) {
                            <svg pIcon [icon]="lock" class="text-muted-color" aria-hidden="true"></svg>
                        }
                        <span class="font-semibold">{{ tile.label }}</span>
                    </div>
                    <span class="text-sm text-muted-color">{{ tile.static ? 'Static' : 'Movable' }}</span>
                </ng-template>
            </p-dashboard-grid>
        </div>
        <app-code></app-code>
    `
})
export class StaticDoc {
    lock = lock;

    layout: DashboardGridItem[] = [
        { id: 'header', label: 'Quarterly overview', x: 0, y: 0, w: 12, h: 1, static: true },
        { id: 'sales', label: 'Sales', x: 0, y: 1, w: 4, h: 2 },
        { id: 'notice', label: 'Maintenance notice', x: 4, y: 1, w: 4, h: 2, static: true },
        { id: 'traffic', label: 'Traffic', x: 8, y: 1, w: 4, h: 2 },
        { id: 'orders', label: 'Orders', x: 0, y: 3, w: 6, h: 2 },
        { id: 'refunds', label: 'Refunds', x: 6, y: 3, w: 6, h: 2 }
    ];
}
