import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { ButtonGroupModule } from '@exhaustive-ui/core/buttongroup';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { check, times, trash } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'buttongroup-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, ButtonGroupModule, ButtonModule],
    template: `
        <app-docsectiontext>
            <p>Multiple buttons are grouped when wrapped inside an element with <i>ButtonGroup</i> component.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-button-group>
                <p-button label="Save" [icon]="check" />
                <p-button label="Delete" [icon]="trash" />
                <p-button label="Cancel" [icon]="times" />
            </p-button-group>
        </div>
        <app-code></app-code>
    `
})
export class ButtonGroupDoc {
    check = check;
    trash = trash;
    times = times;
}
