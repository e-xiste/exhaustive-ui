import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { CopyButtonModule } from '@exhaustive-ui/core/copybutton';

@Component({
    selector: 'copybutton-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, CopyButtonModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="flex flex-wrap justify-center gap-4">
                <p-copy-button value="Pass through" />
                <p-copy-button value="Pass through" [iconOnly]="true" [tooltip]="true" variant="outlined" />
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('CopyButton'), key: 'CopyButton' }];
}
