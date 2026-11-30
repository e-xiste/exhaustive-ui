import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { QRCodeErrorCorrectionLevel, QRCodeModule } from '@exhaustive-ui/core/qrcode';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'error-correction-doc',
    standalone: true,
    imports: [QRCodeModule, SelectButtonModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>errorCorrectionLevel</i> is the share of the code that can be damaged, dirty or hidden and still be read: <i>L</i> about 7%, <i>M</i> 15%, the default, <i>Q</i> 25% and <i>H</i> 30%. A higher level makes a denser code with smaller
                modules. When the data leaves room in the same version, the encoder raises the level for free.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <div class="flex flex-col items-center gap-2">
                <span id="qrcode-errorcorrection-label" class="font-medium">Error correction level</span>
                <p-select-button [options]="levels" [(ngModel)]="level" [allowEmpty]="false" ariaLabelledBy="qrcode-errorcorrection-label" />
            </div>
            <p-qr-code value="https://exhaustive-ui.com/qrcode/" [errorCorrectionLevel]="level" />
        </div>
        <app-code></app-code>
    `
})
export class ErrorCorrectionDoc {
    level: QRCodeErrorCorrectionLevel = 'M';

    levels: QRCodeErrorCorrectionLevel[] = ['L', 'M', 'Q', 'H'];
}
