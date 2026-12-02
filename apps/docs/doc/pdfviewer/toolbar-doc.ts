import { Component } from '@angular/core';
import { PdfViewerModule, PdfViewerToolbarItem } from '@exhaustive-ui/core/pdfviewer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'toolbar-doc',
    standalone: true,
    imports: [PdfViewerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>toolbarItems</i> chooses the controls of the toolbar among <i>pages</i>, <i>zoom</i>, <i>rotate</i>, <i>search</i>, <i>download</i> and <i>fullscreen</i>, and <i>toolbar</i> set to false hides it. The <i>toolbarstart</i> and
                <i>toolbarend</i> templates add content at both ends of the toolbar, and the <i>toolbar</i> template replaces its content. They receive the viewer, to call its methods such as <i>goToPage()</i>, <i>zoomIn()</i>, <i>download()</i> or
                <i>openSearch()</i>, and the current <i>page</i>, <i>numPages</i> and <i>scale</i>. Their buttons join the arrow key navigation of the toolbar.
            </p>
            <p>
                There is no print button: printing from the page needs either the PDF reader of the browser in a hidden frame, which several browsers block, or replacing the whole page while printing. The download button hands the file to the PDF
                reader of the user, which prints it.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-pdf-viewer src="/demo/pdf/sample.pdf" [toolbarItems]="items" fileName="paper-boats.pdf" style="height: 32rem">
                <ng-template #toolbarend let-viewer let-page="page" let-numPages="numPages">
                    <button type="button" class="p-pdfviewer-toolbar-button w-auto px-3 text-sm font-medium" [attr.aria-disabled]="page === numPages || null" (click)="viewer.goToPage(numPages)">Go to the end</button>
                </ng-template>
            </p-pdf-viewer>
        </div>
        <app-code></app-code>
    `
})
export class ToolbarDoc {
    items: PdfViewerToolbarItem[] = ['pages', 'zoom', 'download'];
}
