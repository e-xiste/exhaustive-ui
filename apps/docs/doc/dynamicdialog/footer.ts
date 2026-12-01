import { Component } from '@angular/core';
import { DynamicDialogRef } from '@exhaustive-ui/core/dynamicdialog';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { times } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'footer',
    standalone: true,
    imports: [ButtonModule],
    template: `
        <div class="flex w-full justify-end mt-4">
            <p-button type="button" label="Cancel" [icon]="times" (click)="closeDialog({ buttonType: 'Cancel', summary: 'No Product Selected' })"></p-button>
        </div>
    `
})
export class Footer {
    times = times;

    constructor(public ref: DynamicDialogRef) {}

    closeDialog(data) {
        this.ref.close(data);
    }
}
