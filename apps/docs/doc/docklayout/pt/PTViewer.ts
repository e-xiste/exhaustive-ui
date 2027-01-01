import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';

@Component({
    selector: 'docklayout-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, DockLayoutModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="w-full" style="height: 20rem">
                <p-dock-layout [layout]="layout" stackBelow="0" ariaLabel="Pass through">
                    <ng-template pDockPanel="orders" header="Orders" [badge]="2" unsaved><p class="m-0 p-4">Two orders</p></ng-template>
                    <ng-template pDockPanel="customer" header="Customer"><p class="m-0 p-4">Atelier Nord</p></ng-template>
                    <ng-template pDockPanel="notes" header="Notes"><p class="m-0 p-4">Call before noon</p></ng-template>
                    <ng-template pDockPanel="log" header="Log"><p class="m-0 p-4">11:15 picked up</p></ng-template>
                </p-dock-layout>
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.5, 0.5],
            children: [{ panels: ['orders'] }, { panels: ['customer'] }]
        },
        floating: [{ panels: ['notes'], x: 90, y: 70, width: 240, height: 140 }],
        minimized: [{ panel: 'log', side: 'bottom' }]
    };

    docs = [{ data: getPTOptions('DockLayout'), key: 'DockLayout' }];
}
