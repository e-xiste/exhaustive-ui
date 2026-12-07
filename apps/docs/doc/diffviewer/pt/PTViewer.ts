import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';

@Component({
    selector: 'diffviewer-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, DiffViewerModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-diff-viewer class="w-full" [oldValue]="before" [newValue]="after" review [contextLines]="1" />
        </app-docptviewer>
    `
})
export class PTViewer {
    before = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'].join('\n');

    after = ['one', 'TWO', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'].join('\n');

    docs = [{ data: getPTOptions('DiffViewer'), key: 'DiffViewer' }];
}
