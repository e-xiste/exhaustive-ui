import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { StampDesignerModule } from '@exhaustive-ui/core/stampdesigner';

@Component({
    selector: 'stampdesigner-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, StampDesignerModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-stamp-designer class="w-full" />
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [
        { data: getPTOptions('StampDesigner'), key: 'StampDesigner' },
        { data: getPTOptions('Stamp'), key: 'Stamp' }
    ];
}
