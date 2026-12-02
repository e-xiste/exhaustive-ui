import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'import-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                PdfViewer reads the documents with <a href="https://mozilla.github.io/pdf.js/" target="_blank" rel="noopener noreferrer" class="doc-link">pdf.js</a>, the PDF reader of Firefox, published by Mozilla as <i>pdfjs-dist</i> under the
                Apache-2.0 license. It is an optional peer dependency of ExhaustiveUI, so only the applications that show PDF files install it. There is no account, key or paid service: install the package, and nothing else is needed.
            </p>
        </app-docsectiontext>
        <app-code [code]="install" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                pdf.js is loaded in the browser only, when a viewer is shown: the pages without a viewer do not download it, and during server-side rendering the viewer renders its frame and a placeholder. The documents are read in the main thread by
                default, or in a web worker with two lines of configuration, described in Worker and Assets.
            </p>
        </app-docsectiontext>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { PdfViewer } from '@exhaustive-ui/core/pdfviewer';`
    };

    install: Code = {
        command: `npm install pdfjs-dist`
    };
}
