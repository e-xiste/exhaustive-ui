import { Component } from '@angular/core';
import { DashboardGridBreakpoint, DashboardGridBreakpointChangeEvent, DashboardGridItem, DashboardGridItemPosition, DashboardGridModule } from '@exhaustive-ui/core/dashboardgrid';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'responsive-doc',
    standalone: true,
    imports: [DashboardGridModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The grid follows its own width, not the width of the window. <i>breakpoints</i> gives the number of <i>columns</i> at or below a <i>maxWidth</i> in pixels, and the smallest matching breakpoint applies. A breakpoint without a layout
                gets the base layout scaled to its columns; <i>layouts</i> holds a layout per breakpoint name, with the <i>id</i>, <i>x</i>, <i>y</i>, <i>w</i> and <i>h</i> of the tiles. A tile missing from it goes to the first free space, and the
                edits made at a breakpoint are saved in <i>layouts</i>, so bind it two-way with <i>[(layouts)]</i>.
            </p>
            <p>
                Below <i>stackBelow</i> pixels, 576 by default, the tiles are stacked in a single column in reading order, each with its height, and can not be edited. <i>onBreakpointChange</i> tells the breakpoint, the columns and whether the tiles
                are stacked. Resize the window to see the layout change.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p class="mt-0 mb-4 text-sm text-muted-color" aria-live="polite">{{ status }}</p>
            <p-dashboard-grid [(layout)]="layout" [(layouts)]="layouts" editable [breakpoints]="breakpoints" [stackBelow]="480" [rowHeight]="56" (onBreakpointChange)="onBreakpointChange($event)" ariaLabel="Responsive dashboard">
                <ng-template [pDashboardGridItem]="layout" let-tile let-position="position">
                    <span class="font-semibold">{{ tile.label }}</span>
                    <span class="text-sm text-muted-color">Column {{ position.x + 1 }}, row {{ position.y + 1 }}</span>
                </ng-template>
            </p-dashboard-grid>
        </div>
        <app-code></app-code>
    `
})
export class ResponsiveDoc {
    status = '12 columns';

    breakpoints: DashboardGridBreakpoint[] = [
        { name: 'md', maxWidth: 960, columns: 6 },
        { name: 'sm', maxWidth: 720, columns: 4 }
    ];

    layout: DashboardGridItem[] = [
        { id: 'sales', label: 'Sales', x: 0, y: 0, w: 8, h: 2 },
        { id: 'goal', label: 'Goal', x: 8, y: 0, w: 4, h: 2 },
        { id: 'visitors', label: 'Visitors', x: 0, y: 2, w: 4, h: 2 },
        { id: 'orders', label: 'Orders', x: 4, y: 2, w: 4, h: 2 },
        { id: 'storage', label: 'Storage', x: 8, y: 2, w: 4, h: 2 }
    ];

    layouts: Record<string, DashboardGridItemPosition[]> = {
        sm: [
            { id: 'sales', x: 0, y: 0, w: 4, h: 2 },
            { id: 'goal', x: 0, y: 2, w: 2, h: 2 },
            { id: 'visitors', x: 2, y: 2, w: 2, h: 2 },
            { id: 'orders', x: 0, y: 4, w: 2, h: 2 },
            { id: 'storage', x: 2, y: 4, w: 2, h: 2 }
        ]
    };

    onBreakpointChange(event: DashboardGridBreakpointChangeEvent) {
        this.status = event.stacked ? 'Stacked in a single column' : `${event.breakpoint ? event.breakpoint + ' breakpoint, ' : ''}${event.columns} columns`;
    }
}
