import { Component } from '@angular/core';
import { createMemoryFileProvider, FileManagerModule } from '@exhaustive-ui/core/filemanager';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { folder, inbox } from '@exhaustive-ui/icons/round';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, FileManagerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>itemicon</i> template replaces the icon of the entries, with the entry, the <i>view</i> and its <i>thumbnail</i>; the <i>empty</i> template replaces the message of an empty folder or of a search without results; the
                <i>preview</i> template replaces the content of the details pane. The icon is decorative: the name of the entry is shown next to it.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-file-manager [provider]="provider" view="list" [showTree]="false" ariaLabel="Code files">
                <ng-template #itemicon let-item let-view="view">
                    @if (item.type === 'folder') {
                        <svg pIcon [icon]="folder" class="text-yellow-600 dark:text-yellow-400" [class.text-4xl]="view === 'grid'"></svg>
                    } @else {
                        <span class="inline-flex items-center justify-center rounded px-1 text-[0.625rem] font-bold uppercase bg-primary text-primary-contrast" style="min-width: 2.25rem">{{ extension(item.name) }}</span>
                    }
                </ng-template>
                <ng-template #empty let-path let-query="query">
                    <div class="flex flex-col items-center gap-2">
                        <svg pIcon [icon]="inbox" class="text-3xl"></svg>
                        <span>{{ query ? 'Nothing found for ' + query : 'Nothing in ' + path + ' yet. Drop files here.' }}</span>
                    </div>
                </ng-template>
            </p-file-manager>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    folder = folder;
    inbox = inbox;

    provider = createMemoryFileProvider([
        { name: 'Empty folder', children: [] },
        { name: 'design.fig', size: 2_400_000 },
        { name: 'logo.svg', size: 4_200 },
        { name: 'style.css', size: 18_000 },
        { name: 'data.json', size: 920 }
    ]);

    extension(name: string) {
        return name.includes('.') ? name.split('.').pop() : 'file';
    }
}
