import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { createMemoryFileProvider, FileManagerModule } from '@exhaustive-ui/core/filemanager';

@Component({
    selector: 'filemanager-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, FileManagerModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-file-manager [provider]="provider" [preview]="true" class="w-full" />
        </app-docptviewer>
    `
})
export class PTViewer {
    provider = createMemoryFileProvider([
        { name: 'Documents', children: [{ name: 'report.pdf', size: 120_000 }] },
        { name: 'photo.jpg', size: 240_000, thumbnail: '/demo/galleria/galleria4s.jpg' },
        { name: 'notes.txt', content: 'Hello' }
    ]);

    docs = [{ data: getPTOptions('FileManager'), key: 'FileManager' }];
}
