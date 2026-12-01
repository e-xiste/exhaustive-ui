import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';
import { file, folderOpen, palette } from '@exhaustive-ui/icons/round';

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
                { label: 'New File', icon: file, shortcut: 'mod+n' },
                { label: 'Open Folder', icon: folderOpen, description: 'Browse your projects' }
            ]
        },
        { label: 'Change Theme…', icon: palette, children: [{ label: 'Light' }, { label: 'Dark' }] }
    ];

    docs = [{ data: getPTOptions('CommandPalette'), key: 'CommandPalette' }];
}
