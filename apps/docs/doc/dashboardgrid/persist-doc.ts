import { isPlatformBrowser } from '@angular/common';
import { Component, inject, PLATFORM_ID } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { DashboardGridItem, DashboardGridItemPosition, DashboardGridLayoutChangeEvent, DashboardGridModule } from '@exhaustive-ui/core/dashboardgrid';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { refresh } from '@exhaustive-ui/icons/round';

const STORAGE_KEY = 'exhaustive-ui-dashboardgrid-demo';

const defaultLayout = (): DashboardGridItem[] => [
    { id: 'sales', label: 'Sales', x: 0, y: 0, w: 6, h: 2 },
    { id: 'visitors', label: 'Visitors', x: 6, y: 0, w: 6, h: 2 },
    { id: 'orders', label: 'Orders', x: 0, y: 2, w: 4, h: 2 },
    { id: 'refunds', label: 'Refunds', x: 4, y: 2, w: 8, h: 2 }
];

@Component({
    selector: 'persist-doc',
    standalone: true,
    imports: [DashboardGridModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>onLayoutChange</i> is emitted once a tile is dropped, resized, added or removed, after <i>layout</i> or <i>layouts</i> is updated, with the <i>layout</i> as displayed, the <i>breakpoint</i> that was edited, the <i>columns</i>, the
                <i>action</i> and the <i>item</i>. A keyboard move only emits when the tile is dropped, and Escape emits nothing. Save the positions from there: this demo keeps them in the local storage of the browser, so the layout is the same after
                a reload.
            </p>
            <p>Save only the <i>id</i>, <i>x</i>, <i>y</i>, <i>w</i> and <i>h</i> of the tiles and merge them with the tiles of the application when loading, so that new tiles and new settings are not lost.</p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex flex-wrap items-center gap-3 mb-4">
                <p-button label="Reset the layout" [icon]="refresh" severity="secondary" size="small" (onClick)="reset()" />
                <span class="text-sm text-muted-color" aria-live="polite">{{ status }}</span>
            </div>
            <p-dashboard-grid [(layout)]="layout" editable [rowHeight]="56" (onLayoutChange)="save($event)" ariaLabel="Saved dashboard">
                <ng-template [pDashboardGridItem]="layout" let-tile let-position="position">
                    <span class="font-semibold">{{ tile.label }}</span>
                    <span class="text-sm text-muted-color">Column {{ position.x + 1 }}, row {{ position.y + 1 }}</span>
                </ng-template>
            </p-dashboard-grid>
        </div>
        <app-code></app-code>
    `
})
export class PersistDoc {
    refresh = refresh;

    platformId = inject(PLATFORM_ID);

    layout = this.load();

    status = '';

    save(event: DashboardGridLayoutChangeEvent) {
        const positions: DashboardGridItemPosition[] = this.layout.map(({ id, x, y, w, h }) => ({ id, x, y, w, h }));
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
            this.status = `Saved after the ${event.action} of ${event.item.label}`;
        } catch {
            this.status = 'The browser does not allow saving';
        }
    }

    reset() {
        this.layout = defaultLayout();
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch {
            // nothing saved
        }
        this.status = 'Layout reset';
    }

    private load(): DashboardGridItem[] {
        const tiles = defaultLayout();
        if (!isPlatformBrowser(this.platformId)) {
            return tiles;
        }
        try {
            const saved: DashboardGridItemPosition[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
            return tiles.map((tile) => {
                const position = saved.find((other) => other.id === tile.id);
                return position ? { ...tile, x: position.x, y: position.y, w: position.w, h: position.h } : tile;
            });
        } catch {
            return tiles;
        }
    }
}
