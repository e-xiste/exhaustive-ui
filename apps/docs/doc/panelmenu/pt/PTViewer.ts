import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { PanelMenuModule } from '@exhaustive-ui/core/panelmenu';
import { cog, file, inbox, plus, search, signOut, user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'panelmenu-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, PanelMenuModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-panel-menu [model]="items" class="w-full md:w-80" />
        </app-docptviewer>
    `
})
export class PTViewer {
    items = [
        {
            label: 'Documents',
            icon: file,
            items: [
                {
                    label: 'New',
                    icon: plus,
                    shortcut: '⌘+N'
                },
                {
                    label: 'Search',
                    icon: search,
                    shortcut: '⌘+S'
                }
            ]
        },
        {
            label: 'Profile',
            icon: user,
            items: [
                {
                    label: 'Settings',
                    icon: cog,
                    shortcut: '⌘+O'
                },
                {
                    label: 'Messages',
                    icon: inbox,
                    badge: '2'
                },
                {
                    label: 'Logout',
                    icon: signOut,
                    shortcut: '⌘+Q'
                }
            ]
        }
    ];

    docs = [
        {
            data: getPTOptions('PanelMenu'),
            key: 'PanelMenu'
        }
    ];
}
