import { Component } from '@angular/core';
import { QRCodeModule } from '@exhaustive-ui/core/qrcode';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'styles-doc',
    standalone: true,
    imports: [QRCodeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>moduleStyle</i> shapes the data modules: <i>square</i>, the default, <i>rounded</i>, which rounds the corners that touch no other module, or <i>dots</i>. <i>finderStyle</i> set to <i>rounded</i> rounds the three finder patterns in
                the corners. Square modules are drawn with crisp edges.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-6">
            <p-qr-code value="https://exhaustive-ui.com" moduleStyle="rounded" finderStyle="rounded" ariaLabel="QR code with rounded modules" />
            <p-qr-code value="https://exhaustive-ui.com" moduleStyle="dots" finderStyle="rounded" ariaLabel="QR code with dots" />
            <p-qr-code value="https://exhaustive-ui.com" moduleStyle="dots" type="canvas" ariaLabel="QR code drawn on a canvas" />
        </div>
        <app-code></app-code>
    `
})
export class StylesDoc {}
