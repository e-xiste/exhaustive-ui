import { Component, signal } from '@angular/core';
import { createMemoryFileProvider, FileManagerBeforeEvent, FileManagerDeleteEvent, FileManagerErrorEvent, FileManagerModule, FileManagerTransferEvent } from '@exhaustive-ui/core/filemanager';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'operations-doc',
    standalone: true,
    imports: [FileManagerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Each operation emits an event once the provider has done it: <i>onCreateFolder</i>, <i>onRename</i>, <i>onDelete</i>, <i>onMove</i>, <i>onCopy</i>, <i>onUpload</i> and <i>onDownload</i>, and <i>onError</i> when the provider fails.
                Before it, a cancelable event (<i>onBeforeCreateFolder</i>, <i>onBeforeRename</i>, <i>onBeforeDelete</i>, <i>onBeforeMove</i>, <i>onBeforeCopy</i>, <i>onBeforeUpload</i>, <i>onBeforeDownload</i>) lets you refuse it with
                <i>preventDefault()</i>, or replace it with your own dialog and call the methods of the component later, such as <i>deleteNow(items)</i>.
            </p>
            <p>A deletion asks for a confirmation in a ConfirmDialog, unless <i>confirmDelete</i> is false. In the demo below, the <i>System</i> folder cannot be deleted or moved; try it with the Delete key or by dragging it into another folder.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-3">
            <p-file-manager
                [provider]="provider"
                ariaLabel="Workspace"
                (onBeforeDelete)="protect($event)"
                (onBeforeMove)="protect($event)"
                (onDelete)="log('Deleted ' + names($event))"
                (onMove)="log('Moved ' + names($event) + ' to ' + $event.targetPath)"
                (onCopy)="log('Copied ' + names($event) + ' to ' + $event.targetPath)"
                (onRename)="log('Renamed ' + $event.item.name + ' to ' + $event.newName)"
                (onCreateFolder)="log('Created ' + $event.name)"
                (onError)="error($event)"
            />
            <ol class="m-0 ps-6 text-sm flex flex-col gap-1" aria-label="Events">
                @for (entry of events(); track $index) {
                    <li>{{ entry }}</li>
                }
            </ol>
        </div>
        <app-code></app-code>
    `
})
export class OperationsDoc {
    events = signal<string[]>([]);

    provider = createMemoryFileProvider([
        { name: 'System', children: [{ name: 'config.json', content: '{}' }] },
        { name: 'Projects', children: [{ name: 'Website', children: [] }] },
        { name: 'Shared', children: [] },
        { name: 'plan.md', content: '# Plan' },
        { name: 'photo.jpg', size: 412_000 }
    ]);

    protect(event: (FileManagerDeleteEvent | FileManagerTransferEvent) & FileManagerBeforeEvent) {
        if (event.items.some((item) => item.path === '/System')) {
            event.preventDefault();
            this.log('The System folder is protected');
        }
    }

    names(event: { items: { name: string }[] }) {
        return event.items.map((item) => item.name).join(', ');
    }

    error(event: FileManagerErrorEvent) {
        this.log(`${event.operation} failed: ${(event.error as Error)?.message ?? event.error}`);
    }

    log(text: string) {
        this.events.update((events) => [text, ...events].slice(0, 6));
    }
}
