import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputNumberModule } from '@exhaustive-ui/core/inputnumber';
import { FluidModule } from '@exhaustive-ui/core/fluid';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { minus, plus } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'buttons-doc',
    standalone: true,
    imports: [SvgIcon, FormsModule, InputNumberModule, FluidModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Spinner buttons are enabled using the <i>showButtons</i> options and layout is defined with the <i>buttonLayout</i>. Default value is "stacked" whereas "horizontal" and "stacked" are alternatives. Note that even there are no buttons,
                up and down arrow keys can be used to spin the values with keyboard.
            </p>
        </app-docsectiontext>
        <p-fluid class="card flex flex-wrap gap-4">
            <div class="flex-auto">
                <label class="mb-2 block font-bold" for="stacked">Stacked</label>
                <p-input-number [(ngModel)]="value1" [showButtons]="true" inputId="stacked" mode="currency" currency="USD" />
            </div>
            <div class="flex-auto">
                <label class="mb-2 block font-bold" for="minmax-buttons">Min-Max Boundaries</label>
                <p-input-number [(ngModel)]="value2" mode="decimal" [showButtons]="true" inputId="minmax-buttons" [min]="0" [max]="100" />
            </div>
            <div class="flex-auto">
                <label class="mb-2 block font-bold" for="horizontal">Horizontal with Step</label>
                <p-input-number [(ngModel)]="value3" [showButtons]="true" buttonLayout="horizontal" inputId="horizontal" [step]="0.25" mode="currency" currency="EUR">
                    <ng-template #incrementbuttonicon>
                        <svg pIcon [icon]="plus"></svg>
                    </ng-template>
                    <ng-template #decrementbuttonicon>
                        <svg pIcon [icon]="minus"></svg>
                    </ng-template>
                </p-input-number>
            </div>
        </p-fluid>
        <app-code></app-code>
    `
})
export class ButtonsDoc {
    plus = plus;
    minus = minus;

    value1: number = 20;

    value2: number = 10.5;

    value3: number = 25;
}
