import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MenuModule } from '@exhaustive-ui/core/menu';
import { cog, plus, search, signOut } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'menu-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, MenuModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-menu [model]="items" />
        </app-docptviewer>
    `
})
export class PTViewer {
    items = [
        {
            label: 'Documents',
            items: [
                {
                    label: 'New',
                    icon: plus
                },
                {
                    label: 'Search',
                    icon: search
                }
            ]
        },
        {
            separator: true
        },
        {
            label: 'Profile',
            items: [
                {
                    label: 'Settings',
                    icon: cog
                },
                {
                    label: 'Logout',
                    icon: signOut
                }
            ]
        }
    ];

    docs = [
        {
            data: getPTOptions('Menu'),
            key: 'Menu'
        }
    ];
}
