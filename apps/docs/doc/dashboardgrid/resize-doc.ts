import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DashboardGridCompact, DashboardGridItem, DashboardGridModule, DashboardGridResizeHandle } from '@exhaustive-ui/core/dashboardgrid';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'resize-doc',
    standalone: true,
    imports: [DashboardGridModule, SelectButtonModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>resizeHandles</i> lists the sides and corners that resize a tile: <i>n</i>, <i>s</i>, <i>e</i>, <i>w</i>, <i>ne</i>, <i>nw</i>, <i>se</i> and <i>sw</i>, with <i>se</i> alone by default. <i>e</i> is the inline end, the right side in
                left-to-right pages and the left side in right-to-left ones. A tile stays within its <i>minW</i>, <i>maxW</i>, <i>minH</i> and <i>maxH</i>, in cells, and within the columns; <i>resizable: false</i> or <i>draggable: false</i> turn off
                one of the two for a tile.
            </p>
            <p>While a tile grows, the tiles in its way are pushed down. With <i>compact</i> set to <i>vertical</i>, the default, the tiles then move up to fill the gaps; with <i>none</i> they stay where they are dropped, and empty rows are kept.</p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex items-center gap-3 mb-4">
                <span id="dashboardgrid-compact-label">Compaction</span>
                <p-select-button [options]="compactOptions" [(ngModel)]="compact" [allowEmpty]="false" ariaLabelledBy="dashboardgrid-compact-label" />
            </div>
            <p-dashboard-grid [(layout)]="layout" editable [compact]="compact" [resizeHandles]="handles" [rowHeight]="56" ariaLabel="Resizable tiles">
                <ng-template [pDashboardGridItem]="layout" let-tile let-position="position">
                    <span class="font-semibold">{{ tile.label }}</span>
                    <span class="text-sm text-muted-color">{{ position.w }} × {{ position.h }}</span>
                    <span class="text-sm text-muted-color mt-auto">{{ tile.data?.limits }}</span>
                </ng-template>
            </p-dashboard-grid>
        </div>
        <app-code></app-code>
    `
})
export class ResizeDoc {
    compact: DashboardGridCompact = 'vertical';

    compactOptions = [
        { label: 'Vertical', value: 'vertical' },
        { label: 'None', value: 'none' }
    ];

    handles: DashboardGridResizeHandle[] = ['n', 'e', 's', 'w', 'ne', 'nw', 'se', 'sw'];

    layout: DashboardGridItem<{ limits: string }>[] = [
        { id: 'free', label: 'Free', x: 0, y: 0, w: 4, h: 2, data: { limits: 'Any size' } },
        { id: 'wide', label: 'Wide', x: 4, y: 0, w: 6, h: 2, minW: 4, maxW: 8, data: { limits: '4 to 8 columns' } },
        { id: 'tall', label: 'Tall', x: 10, y: 0, w: 2, h: 3, minH: 3, maxH: 5, data: { limits: '3 to 5 rows' } },
        { id: 'fixed', label: 'Fixed size', x: 0, y: 2, w: 3, h: 2, resizable: false, data: { limits: 'Moves, does not resize' } },
        { id: 'pinned', label: 'Pinned', x: 3, y: 2, w: 3, h: 2, draggable: false, data: { limits: 'Resizes, does not move' } }
    ];
}
