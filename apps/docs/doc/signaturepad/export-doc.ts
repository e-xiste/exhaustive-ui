import { Component, signal, viewChild } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { SignaturePad, SignaturePadData, SignaturePadModule } from '@exhaustive-ui/core/signaturepad';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { download as downloadIcon, replay, save as saveIcon } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'export-doc',
    standalone: true,
    imports: [ButtonModule, SignaturePadModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>toDataURL</i> gives the signature as an image data URL, <i>toBlob</i> as a Blob to upload or download, and <i>toSVG</i> as an SVG document whose strokes keep their varying width. The images have the size of the pad the signature
                was drawn on, at the pixel density of the screen or the given <i>scale</i>. <i>toPoints</i> gives the strokes with the time and the pressure of every point: store them, and give them back to <i>fromPoints</i> to draw the signature
                again, still editable.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-signature-pad #pad ariaLabel="Signature to export" (onChange)="saved.set(null)" />
            <div class="flex flex-wrap gap-2">
                <p-button [icon]="downloadIcon" label="Download PNG" severity="secondary" outlined [disabled]="pad.isEmpty()" (onClick)="downloadPng()" />
                <p-button [icon]="downloadIcon" label="Download SVG" severity="secondary" outlined [disabled]="pad.isEmpty()" (onClick)="downloadSvg()" />
                <p-button [icon]="saveIcon" label="Save points" severity="secondary" outlined [disabled]="pad.isEmpty()" (onClick)="save()" />
                <p-button [icon]="replay" label="Restore points" severity="secondary" outlined [disabled]="!points" (onClick)="restore()" />
            </div>
            @if (saved(); as text) {
                <p class="m-0 text-sm text-muted-color">{{ text }}</p>
            }
        </div>
        <app-code></app-code>
    `
})
export class ExportDoc {
    downloadIcon = downloadIcon;
    saveIcon = saveIcon;
    replay = replay;

    pad = viewChild.required<SignaturePad>('pad');

    points: SignaturePadData | null = null;

    saved = signal<string | null>(null);

    async downloadPng() {
        const blob = await this.pad().toBlob('image/png', { scale: 2 });
        if (blob) {
            this.download(URL.createObjectURL(blob), 'signature.png');
        }
    }

    downloadSvg() {
        const svg = this.pad().toSVG();
        if (svg) {
            this.download(URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), 'signature.svg');
        }
    }

    save() {
        this.points = this.pad().toPoints();
        if (this.points?.typed) {
            this.saved.set(`Saved the typed signature "${this.points.typed}". Clear the pad, then restore it.`);
            return;
        }
        const count = this.points?.strokes.reduce((sum, stroke) => sum + stroke.points.length, 0) ?? 0;
        this.saved.set(`Saved ${this.points?.strokes.length ?? 0} strokes and ${count} points. Clear the pad, then restore them.`);
    }

    restore() {
        this.pad().fromPoints(this.points);
        this.saved.set('Restored, and still editable: draw more strokes, or undo to go back.');
    }

    private download(url: string, name: string) {
        const link = document.createElement('a');
        link.href = url;
        link.download = name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url));
    }
}
