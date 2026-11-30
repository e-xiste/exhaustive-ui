import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { QRCodeModule } from '@exhaustive-ui/core/qrcode';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [QRCodeModule, InputTextModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                QRCode encodes its <i>value</i>, a text or an URL, into a QR code. The encoder picks the most compact mode, numeric, alphanumeric or UTF-8 bytes, and the smallest version that fits. The code is an inline SVG by default, crisp at any
                zoom and rendered on the server; <i>type</i> set to <i>canvas</i> draws it on a canvas in the browser instead. <i>size</i> is the width in pixels and <i>margin</i> the quiet zone around the code, in modules.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-qr-code [value]="value || '-'" />
            <div class="flex flex-col gap-2 w-full max-w-80">
                <label for="qrcode-basic-value">Value</label>
                <input id="qrcode-basic-value" pInputText [(ngModel)]="value" maxlength="200" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    value = 'https://exhaustive-ui.com';
}
