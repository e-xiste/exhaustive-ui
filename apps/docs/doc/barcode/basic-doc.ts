import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BarcodeModule } from '@exhaustive-ui/core/barcode';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [BarcodeModule, InputTextModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Barcode encodes its <i>value</i> into a linear barcode, drawn as an inline SVG that is crisp at any zoom and rendered on the server. The default <i>format</i> is <i>code128</i>, which encodes any ASCII text: the encoder picks the code
                sets that make the shortest symbol, two digits a bar pattern in runs of digits. The value is printed under the bars.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-barcode [value]="value" />
            <div class="flex flex-col gap-2 w-full max-w-80">
                <label for="barcode-basic-value">Value</label>
                <input id="barcode-basic-value" pInputText [(ngModel)]="value" maxlength="40" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    value = 'EXH-2026-0042';
}
