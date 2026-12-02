import { Component } from '@angular/core';
import { PdfViewerModule } from '@exhaustive-ui/core/pdfviewer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [PdfViewerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                PdfViewer shows the document of its <i>src</i>. The pages are drawn on demand as they come near the visible area, at the pixel density of the screen, with a placeholder of their exact size until then, so the scroll bar does not jump.
                The text of the pages can be selected and copied, and their links followed. The toolbar moves between pages, zooms, rotates, searches, downloads the file and shows it in full screen.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-pdf-viewer src="/demo/pdf/sample.pdf" style="height: 36rem" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {}
