import { Component, signal, viewChild } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { Stamp, StampConfig, StampDesignerModule, stampToSVG } from '@exhaustive-ui/core/stampdesigner';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'export-doc',
    standalone: true,
    imports: [ButtonModule, StampDesignerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The download buttons of the designer save a PNG with a transparent background and an SVG, <i>exportSize</i> pixels wide (512 by default) and drawn at <i>exportScale</i> times the pixel density (2 by default) for sharp prints;
                <i>filename</i> names the files and <i>onExport</i> gives the data URL. The same methods exist on <i>p-stamp</i> and <i>p-stamp-designer</i>: <i>toSVG()</i> returns the SVG document, also on the server,
                <i>toDataURL(type, options)</i> and <i>toBlob(type, options)</i> give a PNG or an SVG to upload, and <i>download(...)</i> saves a file. <i>stampToSVG()</i>, <i>stampToDataURL()</i> and <i>stampToBlob()</i> do it without a component,
                from a <i>StampConfig</i>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-stamp #exportStamp [value]="stamp" style="width: 11rem" />
            <div class="flex flex-wrap justify-center gap-2">
                <p-button label="Download PNG" severity="secondary" outlined (onClick)="downloadPng()" />
                <p-button label="Download SVG" severity="secondary" outlined (onClick)="downloadSvg()" />
                <p-button label="Upload as PNG" severity="secondary" outlined (onClick)="upload()" />
            </div>
            @if (message(); as text) {
                <p class="m-0 text-sm text-muted-color" aria-live="polite">{{ text }}</p>
            }
        </div>
        <app-code></app-code>
    `
})
export class ExportDoc {
    stampRef = viewChild.required<Stamp>('exportStamp');

    message = signal<string | null>(null);

    stamp: StampConfig = { shape: 'oval', topText: 'APPROVED', bottomText: 'ACME SAS', date: '2026-12-02', color: 'green', rotation: 3 };

    downloadPng() {
        this.stampRef().download('approved', 'png', { size: 512, scale: 2 });
    }

    downloadSvg() {
        this.stampRef().download('approved', 'svg');
    }

    async upload() {
        const blob = await this.stampRef().toBlob('png', { size: 512 });
        // const body = new FormData();
        // body.append('stamp', blob, 'stamp.png');
        // await fetch('/api/stamps', { method: 'POST', body });
        this.message.set(`Ready to upload: a PNG of ${Math.round(blob.size / 1024)} KB. The SVG is ${stampToSVG(this.stamp).length} characters long.`);
    }
}
