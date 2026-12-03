import { Component } from '@angular/core';
import { createMemoryFileProvider, FileManagerModule, FileManagerUploadEvent, FileManagerBeforeEvent } from '@exhaustive-ui/core/filemanager';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';

@Component({
    selector: 'upload-doc',
    standalone: true,
    imports: [FileManagerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With an <i>upload</i> method, the Upload button opens the file dialog of the browser, filtered by <i>accept</i>, and files dropped from the desktop onto the content or onto a folder are uploaded there. Each file is uploaded in its own
                call with an <i>AbortSignal</i>, aborted by the cancel button of the status bar, and reports its progress with the <i>onProgress</i> callback; the status bar shows a progress bar per file and a screen reader hears the start, every
                quarter and the end. <i>onBeforeUpload</i> can refuse files, such as too large ones.
            </p>
            <p>The memory provider of the demo takes two seconds per file, and refuses files over 5 MB.</p>
        </app-docsectiontext>
        <div class="card">
            <p-file-manager [provider]="provider" accept="image/*,.pdf,.txt,.md" (onBeforeUpload)="checkSize($event)" view="list" [showTree]="false" ariaLabel="Uploads" />
        </div>
        <app-code></app-code>
        <app-docsectiontext>
            <p>The upload method can also return an Observable of the progress that completes when the file is stored, such as the events of <i>HttpClient</i>.</p>
        </app-docsectiontext>
        <app-code [code]="observableCode" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class UploadDoc {
    provider = createMemoryFileProvider(
        [
            { name: 'Uploads', children: [] },
            { name: 'existing.pdf', size: 120_000 }
        ],
        { latency: 2000 }
    );

    checkSize(event: FileManagerUploadEvent & FileManagerBeforeEvent) {
        if (event.files.some((file) => file.size > 5 * 1024 * 1024)) event.preventDefault();
    }

    observableCode: Code = {
        typescript: `upload(file: File, targetPath: string, { signal }: FileManagerUploadOptions) {
    const body = new FormData();
    body.append('file', file);
    return this.http
        .post('/api/files/upload', body, { params: { path: targetPath }, reportProgress: true, observe: 'events' })
        .pipe(
            filter((event) => event.type === HttpEventType.UploadProgress),
            map((event) => ({ loaded: event.loaded, total: event.total ?? file.size }))
        );
    // Unsubscribing, which FileManager does when the user cancels, aborts the request.
}`
    };
}
