import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';

@Component({
    selector: 'codeeditor-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, CodeEditorModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-code-editor class="w-full" [value]="code" [languages]="['json', 'text']" ariaLabel="Pass through" />
        </app-docptviewer>
    `
})
export class PTViewer {
    code = '{\n  "name": "Order webhook"\n  "enabled": true\n}';

    docs = [{ data: getPTOptions('CodeEditor'), key: 'CodeEditor' }];
}
