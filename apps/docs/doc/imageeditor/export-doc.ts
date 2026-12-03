import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ImageEditorExportOptions, ImageEditorModule, ImageEditorSaveEvent } from '@exhaustive-ui/core/imageeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'export-doc',
    standalone: true,
    imports: [DecimalPipe, ImageEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The edits are drawn again at full resolution for the export: <i>toBlob(type, quality, size)</i> gives a <i>Blob</i>, <i>toDataURL()</i> a data URL, <i>toCanvas()</i> a canvas and <i>download(filename, type)</i> saves a file. The size
                takes a <i>width</i>, a <i>height</i>, a <i>scale</i>, a <i>maxWidth</i> or a <i>maxHeight</i>; a JPEG gets a white background where the image is transparent.
            </p>
            <p>The save button of the toolbar exports with <i>exportOptions</i> and emits <i>onSave</i> with the Blob, its size and the state, ready for a <i>FormData</i>. Here the result is a JPEG at most 1200 pixels wide.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-image-editor
                src="/demo/galleria/galleria7.jpg"
                alt="A river"
                [exportOptions]="exportOptions"
                filename="edited-photo"
                [toolbar]="['crop', 'transform', 'filters', 'separator', 'undo', 'redo', 'separator', 'download', 'save']"
                (onSave)="onSave($event)"
            />
            @if (result(); as saved) {
                <div class="flex flex-wrap items-start gap-4">
                    <img [src]="saved.url" alt="The saved image" class="max-w-full rounded-border" style="width: 12rem" />
                    <span class="text-sm">{{ saved.width }} × {{ saved.height }} JPEG, {{ saved.size / 1024 | number: '1.0-1' }} KB</span>
                </div>
            }
        </div>
        <app-code></app-code>
    `
})
export class ExportDoc {
    exportOptions: ImageEditorExportOptions = { type: 'image/jpeg', quality: 0.9, maxWidth: 1200 };

    result = signal<{ url: string; size: number; width: number; height: number } | null>(null);

    constructor() {
        inject(DestroyRef).onDestroy(() => this.revoke());
    }

    onSave(event: ImageEditorSaveEvent) {
        this.revoke();
        this.result.set({ url: URL.createObjectURL(event.blob), size: event.blob.size, width: event.width, height: event.height });
        // const body = new FormData();
        // body.append('photo', event.blob, 'photo.jpg');
        // body.append('edits', JSON.stringify(event.state));
    }

    private revoke() {
        const current = this.result();
        if (current) URL.revokeObjectURL(current.url);
    }
}
