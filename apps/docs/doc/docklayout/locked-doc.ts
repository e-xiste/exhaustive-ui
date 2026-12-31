import { Component, signal } from '@angular/core';
import { DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { FormsModule } from '@angular/forms';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'locked-doc',
    standalone: true,
    imports: [DockLayoutModule, FormsModule, ToggleSwitchModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>locked</i> fixes the arrangement: nothing can be moved, floated, minimized or resized, with the pointer, the keyboard or the methods. Tabs, closing and maximizing keep working, but a minimized panel cannot be closed. Add
                <i>resizable</i> to let the separators move, as here.
            </p>
            <p>
                For a single panel, <i>[movable]="false"</i> keeps it in its group and <i>[closable]="false"</i> keeps it open. <i>[floatable]="false"</i>, <i>[minimizable]="false"</i> and <i>[maximizable]="false"</i> remove these actions from the
                whole layout.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex items-center gap-2 mb-4">
                <p-toggle-switch inputId="dock-locked" [ngModel]="locked()" (ngModelChange)="locked.set($event)" />
                <label for="dock-locked">Locked</label>
            </div>
            <div style="height: 18rem">
                <p-dock-layout [layout]="layout" [locked]="locked()" resizable ariaLabel="Checkout desk">
                    <ng-template pDockPanel="basket" header="Basket" [closable]="false"><p class="m-0 p-4">3 articles, 48.20 €</p></ng-template>
                    <ng-template pDockPanel="payment" header="Payment" [closable]="false"><p class="m-0 p-4">Card or cash</p></ng-template>
                    <ng-template pDockPanel="receipt" header="Receipt"><p class="m-0 p-4">Printed after the payment</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class LockedDoc {
    locked = signal(true);

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.5, 0.5],
            children: [{ panels: ['basket'] }, { panels: ['payment', 'receipt'] }]
        }
    };
}
