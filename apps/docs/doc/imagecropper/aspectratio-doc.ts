import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ImageCropperModule } from '@exhaustive-ui/core/imagecropper';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'aspect-ratio-doc',
    standalone: true,
    imports: [FormsModule, ImageCropperModule, SelectButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>aspectRatio</i> is the width of the crop area divided by its height, <i>4 / 3</i> by default. With <i>'free'</i>, the crop area has handles on its sides and corners, and Alt with the arrow keys resizes it; it stays centered, so it
                grows on both sides. <i>minCropSize</i> and <i>maxCropSize</i> limit the cropped area in pixels of the source image, and so the zoom.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-select-button [options]="ratios" [(ngModel)]="ratio" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="aspect-ratio-label" />
            <span id="aspect-ratio-label" class="sr-only">Aspect ratio</span>
            <p-image-cropper src="/demo/galleria/galleria1.jpg" [aspectRatio]="ratio" [minCropSize]="{ width: 100, height: 100 }" ariaLabel="Crop with an aspect ratio" />
        </div>
        <app-code></app-code>
    `
})
export class AspectRatioDoc {
    ratio: number | 'free' = 16 / 9;

    ratios = [
        { label: '16:9', value: 16 / 9 },
        { label: '4:3', value: 4 / 3 },
        { label: '1:1', value: 1 },
        { label: 'Free', value: 'free' }
    ];
}
