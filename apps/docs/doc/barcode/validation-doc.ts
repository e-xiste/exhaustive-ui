import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BarcodeErrorEvent, BarcodeModule } from '@exhaustive-ui/core/barcode';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'validation-doc',
    standalone: true,
    imports: [BarcodeModule, InputTextModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                EAN, UPC and ITF-14 take the digits with or without their check digit: when it is missing it is computed, when it is given it is validated. <i>checksum</i> adds the optional check character of Code 39 (modulo 43) and of Interleaved 2
                of 5 (modulo 10); Code 128 always has its own.
            </p>
            <p>
                A value the format cannot encode draws no bars: a wrong check digit, a character the format does not have or a wrong length. The component displays an error state instead, announced to screen readers, and emits
                <i>onError</i> with a <i>reason</i>, <i>invalid-character</i>, <i>invalid-length</i>, <i>invalid-check-digit</i> or <i>invalid-format</i>, and an English <i>message</i> that tells what is wrong, for example the expected check digit.
                The <i>error</i> template replaces the error state, and its texts can be translated through <i>labels</i>. An empty value draws nothing and is not an error.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <div class="flex flex-col gap-2 w-full max-w-80">
                <label for="barcode-validation-value">EAN-13, try 4006381333932</label>
                <input id="barcode-validation-value" pInputText [(ngModel)]="value" (ngModelChange)="lastError = null" maxlength="20" inputmode="numeric" />
                <small class="text-muted-color">{{ lastError ? lastError.message : 'Valid EAN-13' }}</small>
            </div>
            <p-barcode [value]="value" format="ean13" (onError)="lastError = $event" />
            <p-barcode value="code 39" format="code39">
                <ng-template #error let-error>
                    <span class="text-sm">Code 39 has no lower case letter: {{ error.value }}</span>
                </ng-template>
            </p-barcode>
        </div>
        <app-code></app-code>
    `
})
export class ValidationDoc {
    value = '400638133393';

    lastError: BarcodeErrorEvent | null = null;
}
