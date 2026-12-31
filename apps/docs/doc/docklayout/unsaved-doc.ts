import { Component, inject, signal } from '@angular/core';
import { DockLayoutBeforeCloseEvent, DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { FormsModule } from '@angular/forms';
import { ConfirmationService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ConfirmDialogModule } from '@exhaustive-ui/core/confirmdialog';
import { TextareaModule } from '@exhaustive-ui/core/textarea';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'unsaved-doc',
    standalone: true,
    imports: [DockLayoutModule, FormsModule, ButtonModule, ConfirmDialogModule, TextareaModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>unsaved</i> puts a mark on the tab, read as "Unsaved changes". <i>onBeforeClose</i> is emitted before a panel closes, from its button, the <i>Delete</i> key or the <i>close</i> method: call <i>preventDefault()</i> to keep it open,
                or <i>waitUntil(promise)</i> to ask first. The panel closes when the promise gives <i>true</i>, and stays open for anything else, a rejection included. A second request during the wait gets the same answer.
            </p>
            <p>
                A promise that never settles leaves the panel open and waiting, and it cannot be closed any more: if yours depends on the network, give it a time limit. An answer that comes after the panel is gone, or after it became impossible to
                close, does nothing. <i>reset</i> and a new value of <i>layout</i> do not ask.
            </p>
            <p>A panel with <i>[closable]="false"</i> has no close button, and nothing closes it. <i>badge</i> adds a short text to the tab, such as a count.</p>
        </app-docsectiontext>
        <div class="card">
            <p-confirm-dialog key="dock-unsaved" />
            <div style="height: 20rem">
                <p-dock-layout [layout]="layout" (onBeforeClose)="confirm($event)" ariaLabel="Letters">
                    <ng-template pDockPanel="letter" header="Letter" [unsaved]="letter() !== saved()">
                        <div class="p-4 flex flex-col items-start gap-3">
                            <label for="dock-unsaved-text">Text of the letter</label>
                            <textarea pTextarea id="dock-unsaved-text" rows="4" class="w-full" [ngModel]="letter()" (ngModelChange)="letter.set($event)"></textarea>
                            <p-button label="Save" size="small" [disabled]="letter() === saved()" (onClick)="saved.set(letter())" />
                        </div>
                    </ng-template>
                    <ng-template pDockPanel="comments" header="Comments" [badge]="2"><p class="m-0 p-4">Two comments from Nour.</p></ng-template>
                    <ng-template pDockPanel="address" header="Address" [closable]="false"><p class="m-0 p-4">3 quai du Port, Nantes</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class UnsavedDoc {
    confirmation = inject(ConfirmationService);

    saved = signal('Dear customer,');

    letter = signal('Dear customer, your order is ready.');

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.6, 0.4],
            children: [{ panels: ['letter'] }, { panels: ['comments', 'address'] }]
        }
    };

    confirm(event: DockLayoutBeforeCloseEvent) {
        if (event.panel !== 'letter' || this.letter() === this.saved()) {
            return;
        }
        event.waitUntil(
            new Promise<boolean>((resolve) =>
                this.confirmation.confirm({
                    key: 'dock-unsaved',
                    header: 'Close the letter?',
                    message: 'Your changes are not saved.',
                    acceptLabel: 'Close without saving',
                    rejectLabel: 'Keep editing',
                    accept: () => resolve(true),
                    reject: () => resolve(false)
                })
            )
        );
    }
}
