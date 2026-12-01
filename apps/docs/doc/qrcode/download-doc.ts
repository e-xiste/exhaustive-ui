import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { QRCodeModule } from '@exhaustive-ui/core/qrcode';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { download as downloadIcon } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'download-doc',
    standalone: true,
    imports: [QRCodeModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>download(filename, type, size)</i> saves the code as a PNG or SVG file and <i>toDataURL(type, size)</i> returns it as a data URL; both return a promise. The PNG is <i>size</i> pixels wide, the size of the component by default. The
                files have the colors displayed on the page and the <i>icon</i> image when its server allows it, the same origin or CORS; the <i>icon</i> template is not exported. They are only available in the browser.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-qr-code #qrcode value="https://exhaustive-ui.com" icon="/logo-icon.svg" moduleStyle="rounded" finderStyle="rounded" />
            <div class="flex flex-wrap justify-center gap-2">
                <p-button label="PNG" [icon]="downloadIcon" (onClick)="qrcode.download('exhaustive-ui', 'png', 512)" />
                <p-button label="SVG" [icon]="downloadIcon" severity="secondary" (onClick)="qrcode.download('exhaustive-ui', 'svg')" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class DownloadDoc {
    downloadIcon = downloadIcon;
}
