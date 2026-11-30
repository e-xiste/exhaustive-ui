import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { SignaturePadModule } from '@exhaustive-ui/core/signaturepad';

@Component({
    selector: 'signaturepad-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, SignaturePadModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-signature-pad class="w-full" />
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('SignaturePad'), key: 'SignaturePad' }];
}
