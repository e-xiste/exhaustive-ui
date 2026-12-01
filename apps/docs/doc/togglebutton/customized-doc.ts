import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToggleButtonModule } from '@exhaustive-ui/core/togglebutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { check, lock, lockOpen, times } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'customized-doc',
    standalone: true,
    imports: [FormsModule, ToggleButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Icons and Labels can be customized using <i>onLabel</i>, <i>offLabel</i>, <i>onIcon</i> and <i>offIcon</i> properties.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-toggle-button [(ngModel)]="checked" onLabel="Locked" offLabel="Unlocked" [onIcon]="check" [offIcon]="times" [onIcon]="lock" [offIcon]="lockOpen" class="w-36" ariaLabel="Do you confirm" />
        </div>
        <app-code></app-code>
    `
})
export class CustomizedDoc {
    check = check;
    times = times;
    lock = lock;
    lockOpen = lockOpen;

    checked: boolean = false;
}
