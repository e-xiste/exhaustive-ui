import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { BadgeModule } from '@exhaustive-ui/core/badge';
import { ContextMenu, ContextMenuModule } from '@exhaustive-ui/core/contextmenu';
import { Ripple } from '@exhaustive-ui/core/ripple';
import { angleRight, camera, phone, shareAlt, shoppingCart, star, tag } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, CommonModule, ContextMenuModule, BadgeModule, Ripple, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>ContextMenu offers item customization with the <i>item</i> template that receives the menuitem instance from the model as a parameter.</p>
        </app-docsectiontext>
        <div class="card flex md:justify-center">
            <ul class="m-0 list-none border border-surface-200 dark:border-surface-700 rounded-sm p-4 flex flex-col gap-2 w-full md:w-120">
                <li
                    *ngFor="let product of data"
                    class="p-2 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-sm border border-transparent transition-all transition-duration-200"
                    [ngClass]="{ 'border-primary': selectedId === product.id }"
                    (contextmenu)="onContextMenu($event)"
                >
                    <div class="flex flex-wrap p-2 items-center gap-4">
                        <img class="w-16 shrink-0 rounded-sm" src="https://exhaustive-ui.com/demo/product/{{ product.image }}" [alt]="product.name" />
                        <div class="flex-1 flex flex-col gap-1">
                            <span class="font-bold">{{ product.name }}</span>
                            <div class="flex items-center gap-2">
                                <svg pIcon [icon]="tag" class="text-sm"></svg>
                                <span>{{ product.category }}</span>
                            </div>
                        </div>
                        <span class="font-bold ml-8">&#36;{{ product.price }}</span>
                    </div>
                </li>
            </ul>

            <p-context-menu #cm [model]="items" (onHide)="onHide()">
                <ng-template #item let-item>
                    <a pRipple class="flex items-center px-4 py-3 cursor-pointer">
                        <svg pIcon [icon]="item.icon"></svg>
                        <span class="ms-2">{{ item.label }}</span>
                        <p-badge *ngIf="item.badge" class="ms-auto" [value]="item.badge" />
                        <span *ngIf="item.shortcut" class="ms-auto border border-surface rounded-sm bg-emphasis text-muted-color text-xs p-1">{{ item.shortcut }}</span>
                        <svg pIcon [icon]="angleRight" *ngIf="item.items" class="ms-auto rotate-90 lg:rotate-0"></svg>
                    </a>
                </ng-template>
            </p-context-menu>
        </div>

        <app-code></app-code>
    `
})
export class TemplateDoc implements OnInit {
    tag = tag;
    angleRight = angleRight;

    items: MenuItem[] | undefined;

    @ViewChild('cm') cm: ContextMenu;

    selectedId!: string;

    data = [
        {
            id: '1000',
            code: 'f230fh0g3',
            name: 'Bamboo Watch',
            description: 'Product Description',
            image: 'bamboo-watch.jpg',
            price: 65,
            category: 'Accessories',
            quantity: 24,
            inventoryStatus: 'INSTOCK',
            rating: 5
        },
        {
            id: '1001',
            code: 'nvklal433',
            name: 'Black Watch',
            description: 'Product Description',
            image: 'black-watch.jpg',
            price: 72,
            category: 'Accessories',
            quantity: 61,
            inventoryStatus: 'INSTOCK',
            rating: 4
        },
        {
            id: '1002',
            code: 'zz21cz3c1',
            name: 'Blue Band',
            description: 'Product Description',
            image: 'blue-band.jpg',
            price: 79,
            category: 'Fitness',
            quantity: 2,
            inventoryStatus: 'LOWSTOCK',
            rating: 3
        },
        {
            id: '1003',
            code: '244wgerg2',
            name: 'Blue T-Shirt',
            description: 'Product Description',
            image: 'blue-t-shirt.jpg',
            price: 29,
            category: 'Clothing',
            quantity: 25,
            inventoryStatus: 'INSTOCK',
            rating: 5
        },
        {
            id: '1004',
            code: 'h456wer53',
            name: 'Bracelet',
            description: 'Product Description',
            image: 'bracelet.jpg',
            price: 15,
            category: 'Accessories',
            quantity: 73,
            inventoryStatus: 'INSTOCK',
            rating: 4
        }
    ];

    ngOnInit() {
        this.items = [
            {
                label: 'Favorite',
                icon: star,
                shortcut: '⌘+D'
            },
            {
                label: 'Add',
                icon: shoppingCart,
                shortcut: '⌘+A'
            },
            {
                separator: true
            },
            {
                label: 'Share',
                icon: shareAlt,
                items: [
                    {
                        label: 'Whatsapp',
                        icon: phone,
                        badge: '2'
                    },
                    {
                        label: 'Instagram',
                        icon: camera,
                        badge: '3'
                    }
                ]
            }
        ];
    }

    onContextMenu(event) {
        this.cm.show(event);
    }

    onHide() {
        this.selectedId = undefined;
    }
}
