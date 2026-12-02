import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { PdfViewerModule } from '@exhaustive-ui/core/pdfviewer';

@Component({
    selector: 'pdfviewer-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, PdfViewerModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-pdf-viewer src="/demo/pdf/sample.pdf" class="w-full" style="height: 28rem" />
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('PdfViewer'), key: 'PdfViewer' }];
}
