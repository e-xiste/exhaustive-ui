import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { JsonViewerModule } from '@exhaustive-ui/core/jsonviewer';

@Component({
    selector: 'jsonviewer-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, JsonViewerModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-json-viewer [value]="value" filterValue="ada" filter toolbar class="w-full" />
        </app-docptviewer>
    `
})
export class PTViewer {
    value = {
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        born: 1815,
        verified: true,
        manager: null,
        roles: ['admin', 'editor']
    };

    docs = [{ data: getPTOptions('JsonViewer'), key: 'JsonViewer' }];
}
