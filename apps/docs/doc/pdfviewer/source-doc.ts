import { Component, signal } from '@angular/core';
import { PdfViewerLoadEvent, PdfViewerModule, PdfViewerSource } from '@exhaustive-ui/core/pdfviewer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'source-doc',
    standalone: true,
    imports: [PdfViewerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>src</i> is the URL of a file, its bytes as an <i>Uint8Array</i> or an <i>ArrayBuffer</i>, or a <i>Blob</i>, such as the <i>File</i> of a file input: the file picked below never leaves the browser. A URL is downloaded by parts
                when the server accepts range requests, and the first page shows before the end of the download. <i>onLoad</i> gives the number of pages and the information of the document, <i>onError</i> the cause of a failure.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-3">
                <label for="pdf-file" class="font-medium">Open a PDF file from your device</label>
                <input id="pdf-file" type="file" accept="application/pdf,.pdf" (change)="onFile($event)" />
            </div>
            <p class="m-0 text-sm text-muted-color" aria-live="polite">{{ details() }}</p>
            <p-pdf-viewer [src]="source()" (onLoad)="onLoad($event)" style="height: 32rem" />
        </div>
        <app-code></app-code>
    `
})
export class SourceDoc {
    source = signal<PdfViewerSource>('/demo/pdf/sample.pdf');

    details = signal('');

    onFile(event: Event) {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (file) {
            this.source.set(file);
        }
    }

    onLoad(event: PdfViewerLoadEvent) {
        this.details.set(`${event.info.title ?? 'Untitled document'}: ${event.numPages} pages`);
    }
}
