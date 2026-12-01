import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { BadgeModule } from '@exhaustive-ui/core/badge';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { MenubarModule } from '@exhaustive-ui/core/menubar';
import { Ripple } from '@exhaustive-ui/core/ripple';
import { angleDown, angleRight, bolt, home, pencil, search, server } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, CommonModule, MenubarModule, BadgeModule, AvatarModule, InputTextModule, Ripple, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Custom content can be placed inside the menubar using the <i>start</i> and <i>end</i> templates.</p>
        </app-docsectiontext>
        <div class="card">
            <p-menubar [model]="items">
                <ng-template #start>
                    <svg width="33" height="33" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="block mx-auto" aria-hidden="true">
                        <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--p-primary-color)" />
                        <rect x="16" y="15" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                        <rect x="16" y="28.5" width="24" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                        <rect x="16" y="42" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                    </svg>
                </ng-template>
                <ng-template #item let-item let-root="root">
                    <a pRipple class="flex items-center px-4 py-3 cursor-pointer gap-2">
                        <span>{{ item.label }}</span>
                        <p-badge *ngIf="item.badge" [ngClass]="{ 'ms-auto': !root }" [value]="item.badge" />
                        <span *ngIf="item.shortcut" class="ms-auto border border-surface rounded-sm bg-emphasis text-muted-color text-xs p-1">{{ item.shortcut }}</span>
                        <svg pIcon *ngIf="item.items" [icon]="root ? angleDown : angleRight" class="ms-auto"></svg>
                    </a>
                </ng-template>
                <ng-template #end>
                    <div class="flex items-center gap-2">
                        <input type="text" pInputText placeholder="Search" class="w-36" />
                        <p-avatar image="https://exhaustive-ui.com/demo/avatar/amyelsner.png" ariaLabel="Amy Elsner" shape="circle" />
                    </div>
                </ng-template>
            </p-menubar>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc implements OnInit {
    angleDown = angleDown;
    angleRight = angleRight;
    items: MenuItem[] | undefined;

    ngOnInit() {
        this.items = [
            {
                label: 'Home',
                icon: home
            },
            {
                label: 'Projects',
                icon: search,
                badge: '3',
                items: [
                    {
                        label: 'Core',
                        icon: bolt,
                        shortcut: '⌘+S'
                    },
                    {
                        label: 'Blocks',
                        icon: server,
                        shortcut: '⌘+B'
                    },
                    {
                        separator: true
                    },
                    {
                        label: 'UI Kit',
                        icon: pencil,
                        shortcut: '⌘+U'
                    }
                ]
            }
        ];
    }
}
