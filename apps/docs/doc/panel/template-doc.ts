import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component, OnInit } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MenuModule } from '@exhaustive-ui/core/menu';
import { PanelModule } from '@exhaustive-ui/core/panel';
import { type IconData, bookmark, cog, refresh, search, times, user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [PanelModule, AvatarModule, ButtonModule, MenuModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Header and Footers sections can be customized using <i>header</i> and <i>footer</i> templates.</p>
        </app-docsectiontext>
        <div class="card">
            <p-panel [toggleable]="true">
                <ng-template #header>
                    <div class="flex items-center gap-2">
                        <p-avatar image="https://exhaustive-ui.com/demo/avatar/amyelsner.png" ariaLabel="Amy Elsner" shape="circle" />
                        <span class="font-bold">Amy Elsner</span>
                    </div>
                </ng-template>
                <ng-template #footer>
                    <div class="flex flex-wrap items-center justify-between gap-4">
                        <div class="flex items-center gap-2">
                            <p-button [icon]="user" ariaLabel="View profile" rounded text></p-button>
                            <p-button [icon]="bookmark" ariaLabel="Bookmark" severity="secondary" rounded text></p-button>
                        </div>
                        <span class="text-surface-500 dark:text-surface-400">Updated 2 hours ago</span>
                    </div>
                </ng-template>
                <ng-template #icons>
                    <p-button [icon]="cog" ariaLabel="Settings" severity="secondary" rounded text (click)="menu.toggle($event)" />
                    <p-menu #menu id="config_menu" [model]="items" [popup]="true" />
                </ng-template>
                <p class="m-0">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                    consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
                </p>
            </p-panel>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc implements OnInit {
    user = user;
    bookmark = bookmark;
    cog = cog;

    items: { label?: string; icon?: IconData; separator?: boolean }[] = [];

    ngOnInit() {
        this.items = [
            {
                label: 'Refresh',
                icon: refresh
            },
            {
                label: 'Search',
                icon: search
            },
            {
                separator: true
            },
            {
                label: 'Delete',
                icon: times
            }
        ];
    }
}
