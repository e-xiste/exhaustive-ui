import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { BadgeModule } from '@exhaustive-ui/core/badge';
import { PanelMenu } from '@exhaustive-ui/core/panelmenu';
import { Ripple } from '@exhaustive-ui/core/ripple';
import { chartBar, chartLine, cog, envelope, fileEdit, inbox, list, send, shield, trash, user } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, CommonModule, PanelMenu, BadgeModule, Ripple, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>PanelMenu requires a collection of menuitems as its <i>model</i>.</p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center">
            <p-panel-menu [model]="items" class="w-full md:w-80">
                <ng-template #item let-item>
                    <a pRipple class="flex items-center px-4 py-2 cursor-pointer group">
                        <svg pIcon [icon]="item.icon" class="text-primary group-hover:text-inherit"></svg>
                        <span class="ms-2">{{ item.label }}</span>
                        <p-badge *ngIf="item.badge" class="ms-auto" [value]="item.badge" />
                        <span *ngIf="item.shortcut" class="ms-auto border border-surface rounded-sm bg-emphasis text-muted-color text-xs p-1">{{ item.shortcut }}</span>
                    </a>
                </ng-template>
            </p-panel-menu>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc implements OnInit {
    items: MenuItem[];

    ngOnInit() {
        this.items = [
            {
                label: 'Mail',
                icon: envelope,
                badge: '5',
                items: [
                    {
                        label: 'Compose',
                        icon: fileEdit,
                        shortcut: '⌘+N'
                    },
                    {
                        label: 'Inbox',
                        icon: inbox,
                        badge: '5'
                    },
                    {
                        label: 'Sent',
                        icon: send,
                        shortcut: '⌘+S'
                    },
                    {
                        label: 'Trash',
                        icon: trash,
                        shortcut: '⌘+T'
                    }
                ]
            },
            {
                label: 'Reports',
                icon: chartBar,
                shortcut: '⌘+R',
                items: [
                    {
                        label: 'Sales',
                        icon: chartLine,
                        badge: '3'
                    },
                    {
                        label: 'Products',
                        icon: list,
                        badge: '6'
                    }
                ]
            },
            {
                label: 'Profile',
                icon: user,
                shortcut: '⌘+W',
                items: [
                    {
                        label: 'Settings',
                        icon: cog,
                        shortcut: '⌘+O'
                    },
                    {
                        label: 'Privacy',
                        icon: shield,
                        shortcut: '⌘+P'
                    }
                ]
            }
        ];
    }

    toggleAll() {
        const expanded = !this.areAllItemsExpanded();
        this.items = this.toggleAllRecursive(this.items, expanded);
    }

    private toggleAllRecursive(items: MenuItem[], expanded: boolean): MenuItem[] {
        return items.map((menuItem) => {
            menuItem.expanded = expanded;
            if (menuItem.items) {
                menuItem.items = this.toggleAllRecursive(menuItem.items, expanded);
            }
            return menuItem;
        });
    }

    private areAllItemsExpanded(): boolean {
        return this.items.every((menuItem) => menuItem.expanded);
    }
}
