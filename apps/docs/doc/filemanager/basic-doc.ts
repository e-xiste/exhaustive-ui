import { Component, signal } from '@angular/core';
import { createMemoryFileProvider, FileManagerModule } from '@exhaustive-ui/core/filemanager';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [FileManagerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                FileManager shows the files of a <i>provider</i>, an object with the methods of your backend. <i>createMemoryFileProvider</i> builds one from a tree of files and folders kept in memory, for demos, prototypes and tests: every change is
                lost on reload. The folder shown is the two-way <i>path</i>, <i>/</i> for the root.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-3">
            <p-file-manager [provider]="provider" [(path)]="path" ariaLabel="My files" />
            <span class="text-sm text-surface-600 dark:text-surface-400">Path: {{ path() }}</span>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    path = signal('/');

    provider = createMemoryFileProvider([
        {
            name: 'Documents',
            children: [
                { name: 'Invoices', children: [{ name: 'invoice-2026-11.pdf', size: 84_210, modified: '2026-11-30' }] },
                { name: 'report.pdf', size: 1_254_000, modified: '2026-10-14' },
                { name: 'budget.xlsx', size: 42_800, modified: '2026-09-02' },
                { name: 'notes.txt', content: 'Call the printer on Monday.', modified: '2026-11-21' }
            ]
        },
        {
            name: 'Pictures',
            children: [
                { name: 'mountain.jpg', size: 320_400, thumbnail: '/demo/galleria/galleria1s.jpg', modified: '2026-08-12' },
                { name: 'lake.jpg', size: 298_000, thumbnail: '/demo/galleria/galleria2s.jpg', modified: '2026-08-13' }
            ]
        },
        { name: 'Music', children: [] },
        { name: 'readme.md', content: '# Welcome', modified: '2026-12-01' },
        { name: 'archive.zip', size: 12_800_000, modified: '2026-06-30' }
    ]);
}
