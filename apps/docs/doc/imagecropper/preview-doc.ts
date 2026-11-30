import { Component, signal, viewChild } from '@angular/core';
import { ImageCropper, ImageCropperModule } from '@exhaustive-ui/core/imagecropper';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'preview-doc',
    standalone: true,
    imports: [ImageCropperModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>getCroppedDataUrl</i> draws the cropped area, with its rotation and flip, and gives it as a data URL, here at most 160 pixels wide for a live thumbnail updated on every <i>cropChange</i>. <i>onCropComplete</i> is emitted once an
                interaction ends, when the pointer is released or the wheel and the keys stop: the place for heavier work.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col md:flex-row gap-6 items-start">
            <p-image-cropper class="flex-1" src="/demo/galleria/galleria1.jpg" [aspectRatio]="1" cropShape="round" (cropChange)="updatePreview()" (onCropComplete)="completed.set(completed() + 1)" ariaLabel="Crop with a preview" />
            <div class="flex flex-col items-center gap-2">
                @if (preview()) {
                    <img [src]="preview()" alt="Preview of the cropped image" class="w-40 h-40 rounded-full border border-surface" />
                }
                <span class="text-sm text-muted-color">Interactions completed: {{ completed() }}</span>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class PreviewDoc {
    cropper = viewChild.required(ImageCropper);

    preview = signal<string | null>(null);

    completed = signal(0);

    private pending = false;

    updatePreview() {
        // one thumbnail per frame, however often the crop changes
        if (this.pending) return;
        this.pending = true;
        requestAnimationFrame(async () => {
            this.pending = false;
            try {
                this.preview.set(await this.cropper().getCroppedDataUrl({ maxWidth: 160 }));
            } catch {
                this.preview.set(null);
            }
        });
    }
}
