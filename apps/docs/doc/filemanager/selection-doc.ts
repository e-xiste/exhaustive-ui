import { Component, computed, signal } from '@angular/core';
import { createMemoryFileProvider, FileManagerFileOpenEvent, FileManagerItem, FileManagerModule } from '@exhaustive-ui/core/filemanager';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'selection-doc',
    standalone: true,
    imports: [FileManagerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The selected entries are the two-way <i>selection</i>. A click selects an entry, Ctrl or ⌘ and a click adds or removes one, Shift and a click selects a range, and Ctrl+A selects everything; with the keyboard, the arrow keys move the
                selection, Shift extends it and Ctrl moves without selecting, then Space selects. <i>selectionMode="single"</i> keeps one selected entry. A double click or Enter opens a folder, and emits <i>onFileOpen</i> for a file, to show it in a
                viewer or a new tab.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-3">
            <p-file-manager [provider]="provider" [(selection)]="selection" (onFileOpen)="open($event)" view="list" [showTree]="false" ariaLabel="Meeting files" />
            <p class="m-0 text-sm text-surface-600 dark:text-surface-400">Selected: {{ names() || 'nothing' }}</p>
            <p class="m-0 text-sm text-surface-600 dark:text-surface-400">Last opened: {{ opened() || 'none' }}</p>
        </div>
        <app-code></app-code>
    `
})
export class SelectionDoc {
    selection = signal<FileManagerItem[]>([]);

    opened = signal('');

    names = computed(() =>
        this.selection()
            .map((item) => item.name)
            .join(', ')
    );

    provider = createMemoryFileProvider([
        { name: 'Drafts', children: [{ name: 'letter.docx', size: 24_000 }] },
        { name: 'agenda.pdf', size: 88_000, modified: '2026-11-28' },
        { name: 'minutes.pdf', size: 64_000, modified: '2026-11-21' },
        { name: 'slides.pptx', size: 3_400_000, modified: '2026-11-18' },
        { name: 'speakers.csv', size: 2_100, modified: '2026-11-15' }
    ]);

    open(event: FileManagerFileOpenEvent) {
        this.opened.set(event.item.path);
    }
}
