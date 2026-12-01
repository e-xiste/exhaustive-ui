import { Component } from '@angular/core';
import { InplaceModule } from '@exhaustive-ui/core/inplace';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AutoFocusModule } from '@exhaustive-ui/core/autofocus';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { times } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'input-doc',
    standalone: true,
    imports: [SvgIcon, AppDocSectionText, AppCodeModule, InplaceModule, InputTextModule, AutoFocusModule, ButtonModule],
    template: `
        <app-docsectiontext>
            <p>The <i>closeCallback</i> switches the state back to display mode when called from an event.</p>
        </app-docsectiontext>
        <div class="card">
            <p-inplace>
                <ng-template #display>
                    <span>Click to Edit</span>
                </ng-template>
                <ng-template #content let-closeCallback="closeCallback">
                    <span class="inline-flex gap-2">
                        <input type="text" pInputText [pAutoFocus]="true" />
                        <button type="button" pButton (click)="closeCallback($event)" text severity="danger">
                            <svg pIcon [icon]="times" pButtonIcon></svg>
                        </button>
                    </span>
                </ng-template>
            </p-inplace>
        </div>
        <app-code></app-code>
    `
})
export class InputDoc {
    times = times;
}
