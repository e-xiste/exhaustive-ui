import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { ProgressCircleModule } from '@exhaustive-ui/core/progresscircle';

@Component({
    selector: 'progresscircle-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, ProgressCircleModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-progress-circle [value]="60" size="large" ariaLabel="Progress" />
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('ProgressCircle'), key: 'ProgressCircle' }];
}
