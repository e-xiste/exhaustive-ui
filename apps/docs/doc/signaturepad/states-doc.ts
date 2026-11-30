import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SignaturePadData, SignaturePadModule } from '@exhaustive-ui/core/signaturepad';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'states-doc',
    standalone: true,
    imports: [FormsModule, SignaturePadModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A <i>readonly</i> pad shows the signature, drawn or typed, without the tabs and the toolbar. When <i>disabled</i> is present, nothing can be drawn, typed or switched. The invalid state is applied with the <i>invalid</i>
                property to indicate failed validation.
            </p>
        </app-docsectiontext>
        <div class="card grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="flex flex-col gap-2">
                <span id="readonly-label" class="text-sm font-medium">Readonly</span>
                <p-signature-pad [ngModel]="signature" valueFormat="points" readonly fluid size="small" ariaLabelledBy="readonly-label" />
            </div>
            <div class="flex flex-col gap-2">
                <span id="disabled-label" class="text-sm font-medium">Disabled</span>
                <p-signature-pad disabled fluid size="small" ariaLabelledBy="disabled-label" />
            </div>
            <div class="flex flex-col gap-2">
                <span id="invalid-label" class="text-sm font-medium">Invalid</span>
                <p-signature-pad invalid fluid size="small" ariaLabelledBy="invalid-label" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class StatesDoc {
    signature: SignaturePadData = { width: 300, height: 128, strokes: [], typed: 'Ada Lovelace' };
}
