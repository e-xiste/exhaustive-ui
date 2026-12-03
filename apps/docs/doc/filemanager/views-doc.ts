import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { createMemoryFileProvider, FileManagerMemoryNode, FileManagerModule, FileManagerView } from '@exhaustive-ui/core/filemanager';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'views-doc',
    standalone: true,
    imports: [FileManagerModule, SelectButtonModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The two-way <i>view</i> is <i>details</i>, a table with the name, size, type and modified date of each entry, sortable by clicking a header, <i>list</i>, a compact list, or <i>grid</i>, large icons with the thumbnails of the images.
                The folders always come first. The sort is the two-way <i>sortField</i> and <i>sortOrder</i>, also set from the toolbar. The two-way <i>preview</i> shows a details pane with a larger thumbnail, the size, the date and the facts given
                by <i>getDetails</i> for the selected entry.
            </p>
            <p>
                Thumbnails come from the <i>thumbnail</i> of an entry or from <i>getThumbnail</i>, called for the images shown in the grid view. When a folder has more entries than <i>virtualScrollThreshold</i>, 200 by default, the details view only
                renders the visible rows. Under the <i>breakpoint</i> width, 640px by default, the view defaults to the list and the tree of the folders opens in a drawer from the toolbar.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-select-button [options]="views" [(ngModel)]="view" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="views-label" />
            <span id="views-label" class="sr-only">View</span>
            <p-file-manager [provider]="provider" [(view)]="view" [(preview)]="preview" path="/Pictures" ariaLabel="Photos" />
        </div>
        <app-code></app-code>
    `
})
export class ViewsDoc {
    view = signal<FileManagerView | undefined>('grid');

    preview = signal(true);

    views = [
        { label: 'Details', value: 'details' },
        { label: 'List', value: 'list' },
        { label: 'Grid', value: 'grid' }
    ];

    pictures: FileManagerMemoryNode[] = Array.from({ length: 12 }, (_, index) => ({
        name: `photo-${String(index + 1).padStart(2, '0')}.jpg`,
        size: 180_000 + index * 23_000,
        modified: new Date(2026, 7, index + 1),
        thumbnail: `/demo/galleria/galleria${index + 1}s.jpg`,
        details: [
            { label: 'Camera', value: 'X-T5' },
            { label: 'Dimensions', value: '4000 × 3000' }
        ]
    }));

    provider = createMemoryFileProvider([
        { name: 'Pictures', children: [{ name: 'Holidays', children: [] }, ...this.pictures] },
        { name: 'Logs', children: Array.from({ length: 1000 }, (_, index) => ({ name: `log-${index + 1}.txt`, size: 1_000 + index, modified: new Date(2026, 0, 1 + (index % 300)) })) },
        { name: 'todo.txt', content: 'Sort the photos' }
    ]);
}
