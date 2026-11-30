import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { ImageCropperModule } from '@exhaustive-ui/core/imagecropper';

@Component({
    selector: 'imagecropper-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, ImageCropperModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-image-cropper class="w-full" src="/demo/galleria/galleria1.jpg" aspectRatio="free" ariaLabel="Pass through crop area" />
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('ImageCropper'), key: 'ImageCropper' }];
}
