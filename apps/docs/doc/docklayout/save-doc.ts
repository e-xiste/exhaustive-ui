import { Component, viewChild } from '@angular/core';
import { DockLayout, DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'save-doc',
    standalone: true,
    imports: [DockLayoutModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>stateKey</i>, the layout is kept in the session storage of the browser, or in the local storage with <i>stateStorage="local"</i>, and restored with the page: sizes, active tabs, floating windows, minimized and closed panels.
                Move something here, then reload.
            </p>
            <p>
                To save it elsewhere, store the value of <i>layout</i> and give it back later. <i>onLayoutChange</i> is emitted once per action, at the end of a drag, with the <i>layout</i> and the <i>action</i>: <i>activate</i>, a tab that comes in
                front, is one you may want to skip. <i>reset</i> goes back to the first layout the application gave.
            </p>
            <p>
                A saved layout can be older than the application. A panel it does not mention opens in the largest group, so a new panel is never hidden; a panel that no longer exists is left out, and its place kept in case it comes back. Duplicates,
                sizes that are not positive numbers and anything that is not a layout are ignored without an error.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-button label="Reset the layout" size="small" severity="secondary" (onClick)="dock().reset()" class="block mb-4" />
            <div style="height: 20rem">
                <p-dock-layout #dock [layout]="layout" stateKey="dock-layout-demo" stateStorage="local" ariaLabel="Saved workspace">
                    <ng-template pDockPanel="inbox" header="Inbox"><p class="m-0 p-4">Four new messages</p></ng-template>
                    <ng-template pDockPanel="message" header="Message"><p class="m-0 p-4">The parcel arrived this morning, thank you.</p></ng-template>
                    <ng-template pDockPanel="contact" header="Contact"><p class="m-0 p-4">Nour Haddad, Café Lumen</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class SaveDoc {
    dock = viewChild.required<DockLayout>('dock');

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.25, 0.5, 0.25],
            children: [{ panels: ['inbox'] }, { panels: ['message'] }, { panels: ['contact'] }]
        }
    };
}
