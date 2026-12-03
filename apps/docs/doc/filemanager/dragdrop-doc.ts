import { Component } from '@angular/core';
import { createMemoryFileProvider, FileManagerModule } from '@exhaustive-ui/core/filemanager';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'dragdrop-doc',
    standalone: true,
    imports: [FileManagerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Selected entries can be dragged onto a folder of the content or of the tree to move them, with <i>move</i>, or to copy them while holding Ctrl, Alt or ⌘, with <i>copy</i>. The target folder is highlighted, and a folder cannot go into
                itself or one of its sub-folders. Files dragged from the desktop are uploaded to the folder they are dropped on, or to the folder shown.
            </p>
            <p>
                Every drop has a keyboard alternative: Ctrl+X or Ctrl+C puts the selection in the clipboard of the component, then Ctrl+V pastes it in the folder shown, also from the toolbar and the context menu, where Paste on a folder puts the
                entries into it. Escape empties the clipboard. Moves and copies are announced to screen readers, such as <i>3 items moved to Projects</i>.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-file-manager [provider]="provider" view="grid" ariaLabel="Projects" />
        </div>
        <app-code></app-code>
    `
})
export class DragDropDoc {
    provider = createMemoryFileProvider([
        { name: 'Inbox', children: [] },
        { name: 'Projects', children: [{ name: 'Website', children: [] }] },
        { name: 'Archive', children: [] },
        { name: 'brief.pdf', size: 240_000 },
        { name: 'mockup.png', size: 812_000, thumbnail: '/demo/galleria/galleria3s.jpg' },
        { name: 'quote.xlsx', size: 31_000 },
        { name: 'notes.md', content: '# Notes' }
    ]);
}
