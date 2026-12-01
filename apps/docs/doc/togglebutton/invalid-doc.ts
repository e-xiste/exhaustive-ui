import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToggleButtonModule } from '@exhaustive-ui/core/togglebutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { check, times } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'invalid-doc',
    standalone: true,
    imports: [FormsModule, ToggleButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The invalid state is applied using the <i>⁠invalid</i> property to indicate failed validation, which can be integrated with Angular Forms.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-toggle-button [(ngModel)]="checked" [onIcon]="check" [offIcon]="times" [invalid]="!checked" class="w-full sm:w-40" aria-label="Confirmation" />
        </div>
        <app-code></app-code>
    `
})
export class InvalidDoc {
    check = check;
    times = times;

    checked: boolean = false;
}
