import { Component } from '@angular/core';
import { ImageCropperCrop, ImageCropperModule } from '@exhaustive-ui/core/imagecropper';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [ImageCropperModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                ImageCropper takes an image in <i>src</i>: an URL, a <i>File</i> or a <i>Blob</i>. The crop area stays fixed in the middle and the image moves and zooms underneath: drag it with the mouse or a finger, zoom with the wheel, the touchpad
                or a pinch. The image always covers the crop area. <i>[(crop)]</i> gives the cropped area in pixels of the source image, with its percentages, on every change.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-image-cropper src="/demo/galleria/galleria1.jpg" [(crop)]="crop" ariaLabel="Crop the landscape" />
            @if (crop) {
                <p class="mt-4 mb-0 text-sm text-muted-color">x: {{ crop.x }}, y: {{ crop.y }}, width: {{ crop.width }}, height: {{ crop.height }}</p>
            }
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    crop: ImageCropperCrop | null = null;
}
