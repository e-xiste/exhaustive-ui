import { Component } from '@angular/core';
import { QRCodeModule } from '@exhaustive-ui/core/qrcode';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'colors-doc',
    standalone: true,
    imports: [QRCodeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>foreground</i> colors the dark modules and <i>background</i> the light modules and the quiet zone; both accept any CSS color, design token variables included. They default to the <i>qrcode.foreground</i> and
                <i>qrcode.background</i> design tokens.
            </p>
            <p>
                The default stays dark modules on a light background in dark mode too: a dark code on a white square. Many scanners, and the camera apps of older phones, cannot read an inverted code with light modules on a dark background. Keep a
                strong contrast between the two colors, the foreground the darker one, when you change them.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-6">
            <p-qr-code value="https://exhaustive-ui.com" foreground="var(--p-primary-700)" />
            <p-qr-code value="https://exhaustive-ui.com" foreground="#1e3a8a" background="#dbeafe" />
        </div>
        <app-code></app-code>
    `
})
export class ColorsDoc {}
