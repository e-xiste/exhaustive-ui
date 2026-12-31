import { Component, viewChild } from '@angular/core';
import { DockLayout, DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'minimized-doc',
    standalone: true,
    imports: [DockLayoutModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <b>Minimize to the edge</b>, or the <i>minimize</i> method, leaves only the name of a panel on the nearest edge. Its button shows the panel over the layout, until you press Escape or go elsewhere; <b>Keep open</b> docks it where it
                was, and the cross, or <i>Delete</i> on its button, closes it. The three edges are <i>start</i>, <i>end</i> and <i>bottom</i>.
            </p>
            <p><b>Maximize</b> gives the whole layout to a group, until <b>Restore size</b> or Escape. The other panels stay as they are behind it, with their content, and nothing in them can take the focus.</p>
        </app-docsectiontext>
        <div class="card">
            <p-button label="Maximize the map" size="small" severity="secondary" (onClick)="dock().maximize('map')" class="block mb-4" />
            <div style="height: 24rem">
                <p-dock-layout #dock [layout]="layout" ariaLabel="Deliveries">
                    <ng-template pDockPanel="map" header="Map"><p class="m-0 p-4">14 deliveries around Lyon</p></ng-template>
                    <ng-template pDockPanel="drivers" header="Drivers"><p class="m-0 p-4">Ana, Karim and Lise are on the road.</p></ng-template>
                    <ng-template pDockPanel="messages" header="Messages" [badge]="3"><p class="m-0 p-4">Three messages from Karim</p></ng-template>
                    <ng-template pDockPanel="log" header="Log"><p class="m-0 p-4">11:15 parcel 1042 picked up</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class MinimizedDoc {
    dock = viewChild.required<DockLayout>('dock');

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.7, 0.3],
            children: [{ panels: ['map'] }, { panels: ['drivers'] }]
        },
        minimized: [
            { panel: 'messages', side: 'end' },
            { panel: 'log', side: 'bottom' }
        ]
    };
}
