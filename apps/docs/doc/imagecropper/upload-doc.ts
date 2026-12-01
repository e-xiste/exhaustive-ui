import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { FileInputModule } from '@exhaustive-ui/core/fileinput';
import { ImageCropper, ImageCropperModule } from '@exhaustive-ui/core/imagecropper';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { check } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'upload-doc',
    standalone: true,
    imports: [DecimalPipe, FormsModule, ButtonModule, FileInputModule, ImageCropperModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A <i>File</i> picked with FileInput, or FileUpload, goes straight into <i>src</i>: the component creates its object URL and revokes it when the file changes. <i>getCroppedImage</i> gives the result as a <i>Blob</i>, here a JPEG at
                most 1024 pixels wide, ready to be sent in a <i>FormData</i>.
            </p>
            <p>
                ImageCropper is not a form control: its value would be the crop rectangle, while a form wants the cropped file, which only exists once <i>getCroppedImage</i> resolves. Set your form control with that Blob, or keep the
                <i>[(crop)]</i> rectangle and crop on the server.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-file-input [(ngModel)]="file" (ngModelChange)="clear()" accept="image/*" [multiple]="false" />
            @if (file) {
                <p-image-cropper [src]="file" [aspectRatio]="16 / 9" ariaLabel="Crop the selected image" />
                <div class="flex flex-wrap items-center gap-4">
                    <p-button [icon]="check" label="Crop" (onClick)="cropImage()" />
                    @if (result(); as cropped) {
                        <span class="text-sm">{{ cropped.width }} × {{ cropped.height }} JPEG, {{ cropped.size / 1024 | number: '1.0-1' }} KB</span>
                    }
                </div>
                @if (result(); as cropped) {
                    <img [src]="cropped.url" alt="Cropped image" class="max-w-full rounded-border" [style.width.px]="cropped.width / 2" />
                }
            }
        </div>
        <app-code></app-code>
    `
})
export class UploadDoc {
    check = check;

    cropper = viewChild(ImageCropper);

    file: File | null = null;

    result = signal<{ url: string; size: number; width: number; height: number } | null>(null);

    constructor() {
        inject(DestroyRef).onDestroy(() => this.revoke());
    }

    async cropImage() {
        const cropper = this.cropper();
        if (!cropper) return;
        const blob = await cropper.getCroppedImage({ type: 'image/jpeg', quality: 0.9, maxWidth: 1024 });
        const bitmap = await createImageBitmap(blob);
        this.revoke();
        this.result.set({ url: URL.createObjectURL(blob), size: blob.size, width: bitmap.width, height: bitmap.height });
        bitmap.close();
        // const body = new FormData();
        // body.append('avatar', blob, 'avatar.jpg');
    }

    clear() {
        this.revoke();
        this.result.set(null);
    }

    private revoke() {
        const current = this.result();
        if (current) URL.revokeObjectURL(current.url);
    }
}
