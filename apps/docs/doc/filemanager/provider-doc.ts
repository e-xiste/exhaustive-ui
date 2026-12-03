import { Component } from '@angular/core';
import { createMemoryFileProvider, FileManagerModule, FileManagerProvider } from '@exhaustive-ui/core/filemanager';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';

@Component({
    selector: 'provider-doc',
    standalone: true,
    imports: [FileManagerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                FileManager has no backend of its own: it calls the methods of a <i>FileManagerProvider</i>, which you write for your API, cloud storage or file system. Paths start with <i>/</i>, and each method returns a promise. Only
                <i>list(path)</i> is required; each other method enables a feature, and when it is missing, its buttons, menu items, shortcuts and drops are hidden.
            </p>
            <div class="doc-tablewrapper" tabindex="0">
                <table class="doc-table">
                    <thead>
                        <tr>
                            <th>Method</th>
                            <th>Enables</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><i>list(path)</i></td>
                            <td>The content of a folder and the tree of the folders. Required.</td>
                        </tr>
                        <tr>
                            <td><i>createFolder(parentPath, name)</i></td>
                            <td>The New folder button and menu item.</td>
                        </tr>
                        <tr>
                            <td><i>rename(item, newName)</i></td>
                            <td>Inline rename with F2, the Rename button and menu item.</td>
                        </tr>
                        <tr>
                            <td><i>delete(items)</i></td>
                            <td>The Delete key, button and menu item.</td>
                        </tr>
                        <tr>
                            <td><i>move(items, targetPath)</i> / <i>copy(items, targetPath)</i></td>
                            <td>Cut, copy and paste, and drag and drop onto folders.</td>
                        </tr>
                        <tr>
                            <td>
                                <i>upload(file, targetPath, {{ '{' }} signal, onProgress {{ '}' }})</i>
                            </td>
                            <td>The Upload button and files dropped from the desktop, with their progress. It returns a promise, or an Observable of the progress.</td>
                        </tr>
                        <tr>
                            <td><i>download(item)</i></td>
                            <td>The Download button and menu item; it gives a URL or a Blob.</td>
                        </tr>
                        <tr>
                            <td><i>getThumbnail(item)</i>, <i>search(query, path)</i>, <i>getDetails(item)</i></td>
                            <td>Image thumbnails, the search field and additional facts in the details pane.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </app-docsectiontext>
        <app-docsectiontext>
            <p>
                Here is a provider for a REST API with <i>fetch</i>, using an <i>XMLHttpRequest</i> for the progress of the uploads. Adapt the endpoints to yours, or call <i>HttpClient</i> instead. Give it with the <i>provider</i> input, or to every
                FileManager below an injector with <i>provideFileManagerProvider()</i>, whose factory can <i>inject()</i> services.
            </p>
        </app-docsectiontext>
        <app-code [code]="restCode" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
        <app-docsectiontext>
            <p>The demo below uses a provider that only lists and downloads files: the actions that change files are hidden. The <i>readonly</i> input gives the same result with a provider that implements everything.</p>
        </app-docsectiontext>
        <div class="card">
            <p-file-manager [provider]="readOnlyProvider" [showTree]="false" ariaLabel="Shared documents" />
        </div>
        <app-code></app-code>
    `
})
export class ProviderDoc {
    private memory = createMemoryFileProvider([
        { name: 'Contracts', children: [{ name: 'lease.pdf', size: 210_000, modified: '2026-03-01' }] },
        { name: 'handbook.pdf', size: 2_400_000, modified: '2026-01-15' },
        { name: 'holidays.ics', content: 'BEGIN:VCALENDAR', modified: '2026-11-02' }
    ]);

    readOnlyProvider: FileManagerProvider = {
        list: (path) => this.memory.list(path),
        download: (item) => this.memory.download!(item)
    };

    restCode: Code = {
        typescript: `import { FileManagerItem, FileManagerProvider, FileManagerUploadOptions } from '@exhaustive-ui/core/filemanager';

/** GET    /api/files?path=/Documents         -> FileManagerItem[]
 *  POST   /api/folders  { parentPath, name }  -> FileManagerItem
 *  PATCH  /api/files    { path, newName }     -> FileManagerItem
 *  POST   /api/files/delete { paths }
 *  POST   /api/files/move   { paths, targetPath }
 *  POST   /api/files/copy   { paths, targetPath }
 *  POST   /api/files/upload?path=/Documents  (multipart, field "file")
 *  GET    /api/files/content?path=/Documents/report.pdf
 *  GET    /api/files/search?path=/&q=report  -> FileManagerItem[] */
export class RestFileProvider implements FileManagerProvider {
    constructor(private baseUrl = '/api') {}

    private async request<T>(url: string, init?: RequestInit): Promise<T> {
        const response = await fetch(this.baseUrl + url, { headers: { 'Content-Type': 'application/json' }, ...init });
        if (!response.ok) throw new Error(\`\${response.status} \${response.statusText}\`);
        return response.status === 204 ? (undefined as T) : response.json();
    }

    private post<T>(url: string, body: unknown) {
        return this.request<T>(url, { method: 'POST', body: JSON.stringify(body) });
    }

    list(path: string) {
        return this.request<FileManagerItem[]>(\`/files?path=\${encodeURIComponent(path)}\`);
    }

    createFolder(parentPath: string, name: string) {
        return this.post<FileManagerItem>('/folders', { parentPath, name });
    }

    rename(item: FileManagerItem, newName: string) {
        return this.request<FileManagerItem>('/files', { method: 'PATCH', body: JSON.stringify({ path: item.path, newName }) });
    }

    delete(items: FileManagerItem[]) {
        return this.post<void>('/files/delete', { paths: items.map((item) => item.path) });
    }

    move(items: FileManagerItem[], targetPath: string) {
        return this.post<void>('/files/move', { paths: items.map((item) => item.path), targetPath });
    }

    copy(items: FileManagerItem[], targetPath: string) {
        return this.post<void>('/files/copy', { paths: items.map((item) => item.path), targetPath });
    }

    upload(file: File, targetPath: string, { signal, onProgress }: FileManagerUploadOptions) {
        return new Promise<FileManagerItem>((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            const body = new FormData();
            body.append('file', file);
            xhr.open('POST', \`\${this.baseUrl}/files/upload?path=\${encodeURIComponent(targetPath)}\`);
            xhr.upload.onprogress = (event) => onProgress({ loaded: event.loaded, total: event.total || file.size });
            xhr.onload = () => (xhr.status < 300 ? resolve(JSON.parse(xhr.responseText)) : reject(new Error(xhr.statusText)));
            xhr.onerror = () => reject(new Error('Network error'));
            xhr.onabort = () => reject(new DOMException('Upload canceled', 'AbortError'));
            signal.addEventListener('abort', () => xhr.abort());
            xhr.send(body);
        });
    }

    async download(item: FileManagerItem) {
        // A URL is enough when the browser can fetch it with its cookies; return a Blob for a token in a header.
        return \`\${this.baseUrl}/files/content?path=\${encodeURIComponent(item.path)}\`;
    }

    search(query: string, path: string) {
        return this.request<FileManagerItem[]>(\`/files/search?path=\${encodeURIComponent(path)}&q=\${encodeURIComponent(query)}\`);
    }
}

// In a component
provider = new RestFileProvider();

// Or for every FileManager of a route or of the application
providers: [provideFileManagerProvider(() => new RestFileProvider(inject(API_URL)))]`
    };
}
