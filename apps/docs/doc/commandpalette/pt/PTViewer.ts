import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';

@Component({
    selector: 'commandpalette-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, CommandPaletteModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-command-palette inline [items]="items" [shortcut]="false" scrollHeight="12rem" class="w-full" />
        </app-docptviewer>
    `
})
export class PTViewer {
    items: CommandPaletteItem[] = [
        {
            label: 'Files',
            items: [
                { label: 'New File', icon: 'pi pi-file', shortcut: 'mod+n' },
                { label: 'Open Folder', icon: 'pi pi-folder-open', description: 'Browse your projects' }
            ]
        },
        { label: 'Change Theme…', icon: 'pi pi-palette', children: [{ label: 'Light' }, { label: 'Dark' }] }
    ];

    docs = [{ data: getPTOptions('CommandPalette'), key: 'CommandPalette' }];
}
