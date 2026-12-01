import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { BadgeModule } from '@exhaustive-ui/core/badge';
import { RippleModule } from '@exhaustive-ui/core/ripple';
import { TieredMenuModule } from '@exhaustive-ui/core/tieredmenu';
import { angleRight, comments, copy, file, fileEdit, folderOpen, image, phone, plus, print, search, shareAlt, times, video } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, AppDocSectionText, AppCode, TieredMenuModule, BadgeModule, CommonModule, RippleModule],
    template: `
        <app-docsectiontext>
            <p>TieredMenu offers item customization with the <i>item</i> template that receives the menuitem instance from the model as a parameter.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-tiered-menu [model]="items">
                <ng-template #item let-item let-hasSubmenu="hasSubmenu">
                    <a pRipple class="flex items-center px-4 py-3 cursor-pointer">
                        <svg pIcon [icon]="item.icon"></svg>
                        <span class="ms-2">{{ item.label }}</span>
                        <p-badge *ngIf="item.badge" class="ml-auto" [value]="item.badge" />
                        <span *ngIf="item.shortcut" class="ml-auto border border-surface rounded-sm bg-emphasis text-muted-color text-xs p-1">{{ item.shortcut }}</span>
                        <svg pIcon [icon]="angleRight" *ngIf="hasSubmenu" class="ms-auto rotate-90 lg:rotate-0"></svg>
                    </a>
                </ng-template>
            </p-tiered-menu>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc implements OnInit {
    angleRight = angleRight;

    items: MenuItem[] | undefined;

    ngOnInit() {
        this.items = [
            {
                label: 'File',
                icon: file,
                items: [
                    {
                        label: 'New',
                        icon: plus,
                        items: [
                            {
                                label: 'Docs',
                                icon: file,
                                shortcut: '⌘+N'
                            },
                            {
                                label: 'Image',
                                icon: image,
                                shortcut: '⌘+I'
                            },
                            {
                                label: 'Video',
                                icon: video,
                                shortcut: '⌘+L'
                            }
                        ]
                    },
                    {
                        label: 'Open',
                        icon: folderOpen,
                        shortcut: '⌘+O'
                    },
                    {
                        label: 'Print',
                        icon: print,
                        shortcut: '⌘+P'
                    }
                ]
            },
            {
                label: 'Edit',
                icon: fileEdit,
                items: [
                    {
                        label: 'Copy',
                        icon: copy,
                        shortcut: '⌘+C'
                    },
                    {
                        label: 'Delete',
                        icon: times,
                        shortcut: '⌘+D'
                    }
                ]
            },
            {
                label: 'Search',
                icon: search,
                shortcut: '⌘+S'
            },
            {
                separator: true
            },
            {
                label: 'Share',
                icon: shareAlt,
                items: [
                    {
                        label: 'Slack',
                        icon: comments,
                        badge: '2'
                    },
                    {
                        label: 'Whatsapp',
                        icon: phone,
                        badge: '3'
                    }
                ]
            }
        ];
    }
}
