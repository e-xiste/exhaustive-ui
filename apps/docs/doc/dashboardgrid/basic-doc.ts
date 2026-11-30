import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DashboardGridItem, DashboardGridModule } from '@exhaustive-ui/core/dashboardgrid';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [DashboardGridModule, ToggleSwitchModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                DashboardGrid places tiles on a grid of <i>columns</i>, 12 by default, and rows of <i>rowHeight</i> pixels, with a <i>gap</i> between them. The <i>layout</i> is an array of tiles, each with an <i>id</i>, a column <i>x</i> and a row
                <i>y</i> counted from 0, a width <i>w</i> in columns and a height <i>h</i> in rows. The grid is a CSS grid, so the layout renders on the server and before the JavaScript loads.
            </p>
            <p>
                The <i>item</i> template draws a tile: it receives the tile as the implicit variable, its <i>position</i> as displayed, and the <i>editable</i>, <i>grabbed</i>, <i>dragging</i> and <i>resizing</i> flags. Write it as
                <i>&lt;ng-template [pDashboardGridItem]="layout" let-tile&gt;</i> to type <i>tile</i> with the type of your layout, or as <i>&lt;ng-template #item let-tile&gt;</i>. With <i>editable</i>, tiles are dragged to move them and resized by
                their corner, and the grid updates <i>layout</i> with a new array, so bind it two-way with <i>[(layout)]</i>.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex items-center gap-2 mb-4">
                <p-toggle-switch [(ngModel)]="editable" inputId="dashboardgrid-basic-edit" />
                <label for="dashboardgrid-basic-edit">Edit the layout</label>
            </div>
            <p-dashboard-grid [(layout)]="layout" [editable]="editable" [rowHeight]="64" ariaLabel="Basic dashboard">
                <ng-template [pDashboardGridItem]="layout" let-tile let-position="position">
                    <span class="font-semibold">{{ tile.label }}</span>
                    <span class="text-sm text-muted-color">{{ position.w }} × {{ position.h }}</span>
                </ng-template>
            </p-dashboard-grid>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    editable = true;

    layout: DashboardGridItem[] = [
        { id: 'sales', label: 'Sales', x: 0, y: 0, w: 6, h: 2 },
        { id: 'visitors', label: 'Visitors', x: 6, y: 0, w: 3, h: 2 },
        { id: 'orders', label: 'Orders', x: 9, y: 0, w: 3, h: 2 },
        { id: 'revenue', label: 'Revenue', x: 0, y: 2, w: 4, h: 2 },
        { id: 'tickets', label: 'Tickets', x: 4, y: 2, w: 4, h: 2 },
        { id: 'uptime', label: 'Uptime', x: 8, y: 2, w: 4, h: 2 }
    ];
}
