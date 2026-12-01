import { Component } from '@angular/core';
import { DialogModule } from '@exhaustive-ui/core/dialog';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { arrowDown, arrowDownLeft, arrowDownRight, arrowLeft, arrowRight, arrowUp, arrowUpLeft, arrowUpRight } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'position-doc',
    standalone: true,
    imports: [DialogModule, ButtonModule, InputTextModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The <i>position</i> property is used to display a Dialog at all edges and corners of the screen.</p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex flex-wrap justify-center gap-2 mb-2">
                <p-button (click)="showDialog('left')" [icon]="arrowRight" label="Left" severity="secondary" styleClass="min-w-40" />
                <p-button (click)="showDialog('right')" [icon]="arrowLeft" label="Right" severity="secondary" styleClass="min-w-40" />
            </div>
            <div class="flex flex-wrap justify-center gap-2 mb-2">
                <p-button (click)="showDialog('topleft')" [icon]="arrowDownRight" label="TopLeft" severity="secondary" styleClass="min-w-40" />
                <p-button (click)="showDialog('top')" [icon]="arrowDown" label="Top" severity="secondary" styleClass="min-w-40" />
                <p-button (click)="showDialog('topright')" [icon]="arrowDownLeft" label="TopRight" severity="secondary" styleClass="min-w-40" />
            </div>
            <div class="flex flex-wrap justify-center gap-2">
                <p-button (click)="showDialog('bottomleft')" [icon]="arrowUpRight" label="BottomLeft" severity="secondary" styleClass="min-w-40" />
                <p-button (click)="showDialog('bottom')" [icon]="arrowUp" label="Bottom" severity="secondary" styleClass="min-w-40" />
                <p-button (click)="showDialog('bottomright')" [icon]="arrowUpLeft" label="BottomRight" severity="secondary" styleClass="min-w-40" />
            </div>
            <p-dialog header="Edit Profile" [modal]="true" [(visible)]="visible" [position]="position" [style]="{ width: '25rem' }">
                <span class="text-surface-500 dark:text-surface-400 block mb-8">Update your information.</span>
                <div class="flex items-center gap-4 mb-4">
                    <label for="username" class="font-semibold w-24">Username</label>
                    <input pInputText id="username" class="flex-auto" autocomplete="off" />
                </div>
                <div class="flex items-center gap-4 mb-8">
                    <label for="email" class="font-semibold w-24">Email</label>
                    <input pInputText id="email" class="flex-auto" autocomplete="off" />
                </div>
                <div class="flex justify-end gap-2">
                    <p-button label="Cancel" severity="secondary" (click)="visible = false" />
                    <p-button label="Save" (click)="visible = false" />
                </div>
            </p-dialog>
        </div>
        <app-code></app-code>
    `
})
export class PositionDoc {
    arrowRight = arrowRight;
    arrowLeft = arrowLeft;
    arrowDownRight = arrowDownRight;
    arrowDown = arrowDown;
    arrowDownLeft = arrowDownLeft;
    arrowUpRight = arrowUpRight;
    arrowUp = arrowUp;
    arrowUpLeft = arrowUpLeft;

    visible: boolean = false;

    position: 'left' | 'right' | 'top' | 'bottom' | 'center' | 'topleft' | 'topright' | 'bottomleft' | 'bottomright' = 'center';

    showDialog(position: 'left' | 'right' | 'top' | 'bottom' | 'center' | 'topleft' | 'topright' | 'bottomleft' | 'bottomright') {
        this.position = position;
        this.visible = true;
    }
}
