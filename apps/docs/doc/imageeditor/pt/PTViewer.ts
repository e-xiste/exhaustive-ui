import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { ImageEditorModule } from '@exhaustive-ui/core/imageeditor';

@Component({
    selector: 'imageeditor-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, ImageEditorModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-image-editor class="w-full" src="/demo/galleria/galleria1.jpg" tool="adjust" ariaLabel="Pass through image" />
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('ImageEditor'), key: 'ImageEditor' }];
}
