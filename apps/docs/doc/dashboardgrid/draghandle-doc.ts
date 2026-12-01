import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { DashboardGridItem, DashboardGridModule } from '@exhaustive-ui/core/dashboardgrid';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { bars } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'draghandle-doc',
    standalone: true,
    imports: [SvgIcon, DashboardGridModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Without a drag handle, a tile drags from anywhere but its buttons, links and form fields. <i>dragHandle</i> takes a CSS selector, such as <i>.drag-handle</i>, and only the matching element of a tile starts a drag: the rest of the tile
                stays free for selecting text, scrolling and clicking, and on touch screens the page still scrolls when a finger moves over a tile. The grid gives the handle the grab cursor. The keyboard still moves the whole tile.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-dashboard-grid [(layout)]="layout" editable dragHandle=".drag-handle" [rowHeight]="72" ariaLabel="Dashboard with drag handles">
                <ng-template [pDashboardGridItem]="layout" let-tile>
                    <div class="flex items-center gap-2 mb-2">
                        <span class="drag-handle flex items-center justify-center w-6 h-6 rounded-border text-muted-color hover:bg-emphasis" aria-hidden="true">
                            <svg pIcon [icon]="bars"></svg>
                        </span>
                        <span class="font-semibold">{{ tile.label }}</span>
                    </div>
                    <p class="m-0 text-sm text-muted-color">{{ tile.data?.text }}</p>
                    <p-button class="mt-auto self-start" [label]="'Open ' + tile.label" size="small" text (onClick)="opened = tile.label" />
                </ng-template>
            </p-dashboard-grid>
            <p class="mt-4 mb-0 text-sm text-muted-color" aria-live="polite">{{ opened ? 'Opened ' + opened : 'The buttons of the tiles still work.' }}</p>
        </div>
        <app-code></app-code>
    `
})
export class DragHandleDoc {
    bars = bars;

    opened = '';

    layout: DashboardGridItem<{ text: string }>[] = [
        { id: 'inbox', label: 'Inbox', x: 0, y: 0, w: 4, h: 2, data: { text: '12 unread messages, 3 flagged.' } },
        { id: 'calendar', label: 'Calendar', x: 4, y: 0, w: 4, h: 2, data: { text: 'Design review at 2:30 PM.' } },
        { id: 'tasks', label: 'Tasks', x: 8, y: 0, w: 4, h: 2, data: { text: '5 tasks due this week.' } }
    ];
}
