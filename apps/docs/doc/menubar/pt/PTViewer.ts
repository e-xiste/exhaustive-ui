import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { MenubarModule } from '@exhaustive-ui/core/menubar';
import { bolt, envelope, home, palette, pencil, search, server, star } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'menubar-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, MenubarModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-menubar [model]="items" />
        </app-docptviewer>
    `
})
export class PTViewer implements OnInit {
    items: MenuItem[] | undefined;

    ngOnInit() {
        this.items = [
            {
                label: 'Home',
                icon: home
            },
            {
                label: 'Features',
                icon: star
            },
            {
                label: 'Projects',
                icon: search,
                items: [
                    {
                        label: 'Components',
                        icon: bolt
                    },
                    {
                        label: 'Blocks',
                        icon: server
                    },
                    {
                        label: 'UI Kit',
                        icon: pencil
                    },
                    {
                        label: 'Templates',
                        icon: palette,
                        items: [
                            {
                                label: 'Apollo',
                                icon: palette
                            },
                            {
                                label: 'Ultima',
                                icon: palette
                            }
                        ]
                    }
                ]
            },
            {
                label: 'Contact',
                icon: envelope
            }
        ];
    }

    docs = [{ data: getPTOptions('Menubar'), key: 'Menubar' }];
}
