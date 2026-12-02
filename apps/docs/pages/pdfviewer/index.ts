import { AccessibilityDoc } from '@/doc/pdfviewer/accessibility-doc';
import { BasicDoc } from '@/doc/pdfviewer/basic-doc';
import { BindingDoc } from '@/doc/pdfviewer/binding-doc';
import { ImportDoc } from '@/doc/pdfviewer/import-doc';
import { PasswordDoc } from '@/doc/pdfviewer/password-doc';
import { SearchDoc } from '@/doc/pdfviewer/search-doc';
import { SourceDoc } from '@/doc/pdfviewer/source-doc';
import { ToolbarDoc } from '@/doc/pdfviewer/toolbar-doc';
import { WorkerDoc } from '@/doc/pdfviewer/worker-doc';
import { PTComponent } from '@/doc/pdfviewer/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular PdfViewer Component - ExhaustiveUI"
        header="PdfViewer"
        description="PdfViewer shows PDF documents in the page with pdf.js: pages drawn on demand, selectable and searchable text read by screen readers, links, zoom, rotation, search with highlighted matches, protected files, download and full screen, with an accessible toolbar. pdfjs-dist, an Apache-2.0 optional dependency, is loaded only where a viewer is shown, with nothing loaded from a CDN."
        [docs]="docs"
        [apiDocs]="['PdfViewer']"
        [ptDocs]="ptComponent"
        themeDocs="pdfviewer"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class PdfViewerDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'source', label: 'Source', component: SourceDoc },
        { id: 'binding', label: 'Page and Zoom', component: BindingDoc },
        { id: 'toolbar', label: 'Toolbar', component: ToolbarDoc },
        { id: 'search', label: 'Search', component: SearchDoc },
        { id: 'password', label: 'Password', component: PasswordDoc },
        { id: 'worker', label: 'Worker and Assets', component: WorkerDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
