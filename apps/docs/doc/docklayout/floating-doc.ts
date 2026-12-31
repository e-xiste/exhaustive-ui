import { Component, viewChild } from '@angular/core';
import { DockLayout, DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'floating-doc',
    standalone: true,
    imports: [DockLayoutModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <b>Open in a floating window</b> in the menu of a group takes a panel out of the layout, and so does the <i>float</i> method, with a position and a size in pixels. Drag its header to move the window, its corner to resize it, and a tab
                to dock it somewhere. <b>Dock the window</b> puts its panels back where they were. <b>Move to the next group</b> goes through the windows too, after the docked groups.
            </p>
            <p>A window stays inside the layout and within reach when the layout shrinks. The one that is used last is in front. <i>minSize</i> sets the smallest size of a panel, docked or floating.</p>
        </app-docsectiontext>
        <div class="card">
            <p-button label="Float the palette" size="small" severity="secondary" (onClick)="dock().float('palette', { x: 60, y: 70, width: 260, height: 180 })" class="block mb-4" />
            <div style="height: 24rem">
                <p-dock-layout #dock [layout]="layout" ariaLabel="Drawing">
                    <ng-template pDockPanel="canvas" header="Drawing" [closable]="false"><p class="m-0 p-4">Poster, A2, 300 dpi</p></ng-template>
                    <ng-template pDockPanel="palette" header="Palette" [minSize]="{ width: 200, height: 120 }"><p class="m-0 p-4">Twelve colors from the brand</p></ng-template>
                    <ng-template pDockPanel="layers" header="Layers"><p class="m-0 p-4">Title, photo, background</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class FloatingDoc {
    dock = viewChild.required<DockLayout>('dock');

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.7, 0.3],
            children: [{ panels: ['canvas'] }, { panels: ['palette'] }]
        },
        floating: [{ panels: ['layers'], x: 120, y: 90, width: 280, height: 170 }]
    };
}
