import { Component, OnInit } from '@angular/core';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { MenuModule } from '@exhaustive-ui/core/menu';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { cog, plus, search, signOut } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'group-doc',
    standalone: true,
    imports: [MenuModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Menu supports one level of nesting by defining children with <i>items</i> property.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-menu [model]="items" />
        </div>
        <app-code></app-code>
    `,
    providers: [MessageService]
})
export class GroupDoc implements OnInit {
    items: MenuItem[] | undefined;

    constructor(private messageService: MessageService) {}

    ngOnInit() {
        this.items = [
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
    }
}
