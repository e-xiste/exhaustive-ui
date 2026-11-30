import { AccessibilityDoc } from '@/doc/imagecropper/accessibility-doc';
import { AspectRatioDoc } from '@/doc/imagecropper/aspectratio-doc';
import { BasicDoc } from '@/doc/imagecropper/basic-doc';
import { ControlsDoc } from '@/doc/imagecropper/controls-doc';
import { ImportDoc } from '@/doc/imagecropper/import-doc';
import { PreviewDoc } from '@/doc/imagecropper/preview-doc';
import { RoundDoc } from '@/doc/imagecropper/round-doc';
import { TemplateDoc } from '@/doc/imagecropper/template-doc';
import { UploadDoc } from '@/doc/imagecropper/upload-doc';
import { PTComponent } from '@/doc/imagecropper/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Image Cropper Component - ExhaustiveUI"
        header="ImageCropper"
        description="ImageCropper crops an image with a fixed crop area over an image that moves, zooms and rotates underneath, with the mouse, a finger or the keyboard, and gives the cropped image as a Blob. Free, without any dependency."
        [docs]="docs"
        [apiDocs]="['ImageCropper']"
        [ptDocs]="ptComponent"
        themeDocs="imagecropper"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class ImageCropperDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'aspectratio', label: 'Aspect Ratio', component: AspectRatioDoc },
        { id: 'round', label: 'Round Crop', component: RoundDoc },
        { id: 'controls', label: 'Zoom and Rotation', component: ControlsDoc },
        { id: 'preview', label: 'Preview', component: PreviewDoc },
        { id: 'upload', label: 'Upload Flow', component: UploadDoc },
        { id: 'template', label: 'Template', component: TemplateDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
