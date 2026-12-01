import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MegaMenuItem } from '@exhaustive-ui/core/api';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MegaMenuModule } from '@exhaustive-ui/core/megamenu';
import { RippleModule } from '@exhaustive-ui/core/ripple';
import { comments, file, globe, list, question, search, shield, star, users } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, CommonModule, MegaMenuModule, ButtonModule, AvatarModule, RippleModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Custom content can be placed between p-mega-menu tags. Megamenu should be <i>horizontal</i> for custom content.</p>
        </app-docsectiontext>
        <div class="card">
            <p-mega-menu [model]="items" [style]="{ 'border-radius': '3rem', display: 'flex' }" class="p-4 bg-surface-0 dark:bg-surface-900">
                <ng-template #start>
                    <svg width="33" height="33" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--p-primary-color)" />
                        <rect x="16" y="15" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                        <rect x="16" y="28.5" width="24" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                        <rect x="16" y="42" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                    </svg>
                </ng-template>
                <ng-template #item let-item>
                    <a *ngIf="item.root" pRipple class="flex items-center cursor-pointer px-4 py-2 overflow-hidden relative font-semibold text-lg uppercase" style="border-radius: 2rem">
                        <svg pIcon [icon]="item.icon"></svg>
                        <span class="ml-2">{{ item.label }}</span>
                    </a>
                    <a *ngIf="!item.root && !item.image" class="flex items-center p-4 cursor-pointer mb-2 gap-2">
                        <span class="inline-flex items-center justify-center rounded-full bg-primary text-primary-contrast w-12 h-12">
                            <svg pIcon [icon]="item.icon" class="text-lg"></svg>
                        </span>
                        <span class="inline-flex flex-col gap-1">
                            <span class="font-medium text-lg text-surface-900 dark:text-surface-0">{{ item.label }}</span>
                            <span class="whitespace-nowrap">{{ item.subtext }}</span>
                        </span>
                    </a>
                    <div *ngIf="item.image" class="flex flex-col items-start gap-4">
                        <img [src]="item.image" alt="megamenu-demo" class="w-full" />
                        <span>{{ item.subtext }}</span>
                        <p-button [label]="item.label" [outlined]="true"></p-button>
                    </div>
                </ng-template>
                <ng-template #end>
                    <p-avatar image="https://exhaustive-ui.com/demo/avatar/amyelsner.png" ariaLabel="Amy Elsner" shape="circle" />
                </ng-template>
            </p-mega-menu>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc implements OnInit {
    items: MegaMenuItem[] | undefined;

    ngOnInit() {
        this.items = [
            {
                label: 'Company',
                root: true,
                items: [
                    [
                        {
                            items: [
                                { label: 'Features', icon: list, subtext: 'Subtext of item' },
                                { label: 'Customers', icon: users, subtext: 'Subtext of item' },
                                { label: 'Case Studies', icon: file, subtext: 'Subtext of item' }
                            ]
                        }
                    ],
                    [
                        {
                            items: [
                                { label: 'Solutions', icon: shield, subtext: 'Subtext of item' },
                                { label: 'Faq', icon: question, subtext: 'Subtext of item' },
                                { label: 'Library', icon: search, subtext: 'Subtext of item' }
                            ]
                        }
                    ],
                    [
                        {
                            items: [
                                { label: 'Community', icon: comments, subtext: 'Subtext of item' },
                                { label: 'Rewards', icon: star, subtext: 'Subtext of item' },
                                { label: 'Investors', icon: globe, subtext: 'Subtext of item' }
                            ]
                        }
                    ]
                ]
            },
            {
                label: 'Resources',
                root: true
            },
            {
                label: 'Contact',
                root: true
            }
        ];
    }
}
