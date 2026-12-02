import { Component } from '@angular/core';
import { BarcodeModule } from '@exhaustive-ui/core/barcode';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { download as downloadIcon } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'download-doc',
    standalone: true,
    imports: [BarcodeModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>download(filename, type, scale)</i> saves the barcode as a PNG or SVG file and <i>toDataURL(type, scale)</i> returns it as a data URL; both return a promise and are only available in the browser. The PNG is <i>scale</i> times the
                size displayed, 1 by default: a whole number keeps every module the same width. <i>toSVG()</i> returns the SVG markup as a string, to print a label or to send to a server. The exports have the colors and the font displayed.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-barcode #barcode value="1540014128876" format="itf14" />
            <div class="flex flex-wrap justify-center gap-2">
                <p-button label="PNG" [icon]="downloadIcon" (onClick)="barcode.download('carton', 'png', 3)" />
                <p-button label="SVG" [icon]="downloadIcon" severity="secondary" (onClick)="barcode.download('carton', 'svg')" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class DownloadDoc {
    downloadIcon = downloadIcon;
}
