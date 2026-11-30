import { Component } from '@angular/core';
import { ImageCropperModule } from '@exhaustive-ui/core/imagecropper';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'round-doc',
    standalone: true,
    imports: [ImageCropperModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>cropShape="round"</i> shows a round crop area, for an avatar. With an <i>aspectRatio</i> other than 1 it is an ellipse. The cropped image is cut to the same shape, with transparent corners: keep a type with transparency, such as
                PNG or WebP, or pass <i>round: false</i> to <i>getCroppedImage</i> to keep the corners. <i>showGrid</i> hides the rule of thirds grid.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-image-cropper src="/demo/galleria/galleria5.jpg" [aspectRatio]="1" cropShape="round" [showGrid]="false" ariaLabel="Crop the avatar" />
        </div>
        <app-code></app-code>
    `
})
export class RoundDoc {}
