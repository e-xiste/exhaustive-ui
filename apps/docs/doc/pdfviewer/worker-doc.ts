import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'worker-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Without configuration, pdf.js reads the documents in the main thread, from a lazy chunk of the application: it works everywhere and nothing is loaded from a CDN, but a large or complex file can make the page less responsive while it
                is opened. To read the documents in a web worker, copy the worker file of pdf.js with the assets of the application and give its URL to <i>providePdfViewer</i>, in the providers of the application or of a route. Each viewer then
                starts its own worker and stops it when it is destroyed. This documentation does so.
            </p>
            <p>
                The worker can not be found without configuration: the Angular application builder puts the code shared by its chunks in the main bundle, so a worker made from a chunk of pdf.js would start the whole application again. When the worker
                file can not start, for example with a Content Security Policy without <i>worker-src 'self'</i>, the viewer warns in the console and reads the documents in the main thread.
            </p>
        </app-docsectiontext>
        <app-code [code]="assets" [hideToggleCode]="true"></app-code>
        <app-code [code]="provider" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                <i>providePdfViewer</i> also sets the URLs of the optional data files of pdf.js, copied the same way from <i>node_modules/pdfjs-dist</i>: <i>cMapUrl</i> for the character maps of some Chinese, Japanese and Korean documents,
                <i>standardFontDataUrl</i> for the documents that use the standard fonts without embedding them (the fonts of the system are used otherwise) and <i>wasmUrl</i> for JPEG 2000 images. <i>documentOptions</i> passes other options to
                pdf.js, such as <i>withCredentials</i> or <i>httpHeaders</i>, and <i>loader</i> loads another build of pdf.js.
            </p>
        </app-docsectiontext>
    `
})
export class WorkerDoc {
    assets: Code = {
        typescript: `// angular.json, in projects > your-app > architect > build > options > assets
{ "glob": "pdf.worker.min.mjs", "input": "node_modules/pdfjs-dist/build", "output": "/assets/pdfjs" }`
    };

    provider: Code = {
        typescript: `import { ApplicationConfig } from '@angular/core';
import { providePdfViewer } from '@exhaustive-ui/core/pdfviewer';

export const appConfig: ApplicationConfig = {
    providers: [providePdfViewer({ workerSrc: '/assets/pdfjs/pdf.worker.min.mjs' })]
};`
    };
}
