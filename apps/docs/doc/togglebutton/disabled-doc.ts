import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToggleButtonModule } from '@exhaustive-ui/core/togglebutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { check, times } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'disabled-doc',
    standalone: true,
    imports: [FormsModule, ToggleButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>When <i>disabled</i> is present, the element cannot be edited and focused.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-toggle-button disabled="true" [onIcon]="check" [offIcon]="times" [(ngModel)]="checked" onLabel="Yes" offLabel="No" class="w-full sm:w-40" ariaLabel="Confirmation" />
        </div>
        <app-code></app-code>
    `
})
export class DisabledDoc {
    check = check;
    times = times;

    checked: boolean = false;
}
