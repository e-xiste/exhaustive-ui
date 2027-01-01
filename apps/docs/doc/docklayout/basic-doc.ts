import { Component, signal } from '@angular/core';
import { DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { TextareaModule } from '@exhaustive-ui/core/textarea';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [DockLayoutModule, TextareaModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Each panel is an <i>ng-template</i> with <i>pDockPanel</i>, its identifier, and a <i>header</i>. <i>layout</i> says where the panels are: a <i>row</i> or a <i>column</i> of <i>children</i> with their <i>sizes</i>, down to groups of
                <i>panels</i>. It is plain JSON, and with <i>[(layout)]</i> it follows what the user does. DockLayout fills the height of its container, so give the container one.
            </p>
            <p>
                Drag a tab to a side of a group to split it, to its middle or to its tabs to join it, or to an edge of the whole layout. Drag a separator to resize, or double-click it to share the room equally. The menu of each group does the same
                without dragging.
            </p>
            <p>The content of a panel is created when it is first shown, then kept wherever the panel goes: the text in its fields, its scroll position and an <i>iframe</i> are still there after a move.</p>
        </app-docsectiontext>
        <div class="card">
            <div style="height: 26rem">
                <p-dock-layout [(layout)]="layout" ariaLabel="Orders">
                    <ng-template pDockPanel="orders" header="Orders">
                        <ul class="list-none m-0 p-4 flex flex-col gap-3">
                            @for (order of orders; track order.id) {
                                <li class="flex justify-between gap-4">
                                    <span>{{ order.customer }}</span
                                    ><span class="text-muted-color">{{ order.status }}</span>
                                </li>
                            }
                        </ul>
                    </ng-template>
                    <ng-template pDockPanel="notes" header="Notes">
                        <div class="p-4">
                            <label for="dock-basic-note" class="block mb-2">Note for the driver</label>
                            <textarea pTextarea id="dock-basic-note" rows="4" class="w-full" placeholder="Move this panel: your text stays"></textarea>
                        </div>
                    </ng-template>
                    <ng-template pDockPanel="customer" header="Customer"><p class="m-0 p-4">Atelier Nord, 12 orders since March.</p></ng-template>
                    <ng-template pDockPanel="history" header="History"><p class="m-0 p-4">Packed at 9:40, picked up at 11:15.</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    layout = signal<DockLayoutState | undefined>({
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.4, 0.6],
            children: [
                { panels: ['orders'] },
                {
                    direction: 'column',
                    sizes: [0.6, 0.4],
                    children: [{ panels: ['notes', 'customer'] }, { panels: ['history'] }]
                }
            ]
        }
    });

    orders = [
        { id: 1042, customer: 'Atelier Nord', status: 'On its way' },
        { id: 1043, customer: 'Café Lumen', status: 'Packed' },
        { id: 1044, customer: 'Studio Pavot', status: 'Waiting' }
    ];
}
