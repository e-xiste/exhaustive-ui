import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { check, times } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, CommonModule, FormsModule, ToggleSwitchModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The <i>handle</i> template is available to display custom content.</p>
        </app-docsectiontext>
        <div class="card flex justify-center gap-4">
            <p-toggle-switch [(ngModel)]="checked" ariaLabel="Notifications">
                <ng-template #handle let-checked="checked">
                    <svg pIcon [icon]="checked ? check : times" class="text-xs!"></svg>
                </ng-template>
            </p-toggle-switch>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    check = check;
    times = times;
    checked: boolean = false;
}
