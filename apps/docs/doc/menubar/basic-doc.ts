import { Component, OnInit } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { MenubarModule } from '@exhaustive-ui/core/menubar';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { bolt, envelope, home, palette, pencil, search, server, star } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [MenubarModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Menubar requires nested menuitems as its model.</p>
        </app-docsectiontext>
        <div class="card">
            <p-menubar [model]="items" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc implements OnInit {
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
}
