import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputNumberModule } from '@exhaustive-ui/core/inputnumber';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { minus, plus } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'vertical-doc',
    standalone: true,
    imports: [SvgIcon, FormsModule, InputNumberModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Buttons can also placed vertically by setting <i>buttonLayout</i> as <i>vertical</i>.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-input-number [(ngModel)]="value1" [showButtons]="true" buttonLayout="vertical" inputId="vertical" ariaLabel="Quantity" [inputStyle]="{ width: '3rem' }">
                <ng-template #incrementbuttonicon>
                    <svg pIcon [icon]="plus"></svg>
                </ng-template>
                <ng-template #decrementbuttonicon>
                    <svg pIcon [icon]="minus"></svg>
                </ng-template>
            </p-input-number>
        </div>
        <app-code></app-code>
    `
})
export class VerticalDoc {
    plus = plus;
    minus = minus;

    value1: number = 50;
}
