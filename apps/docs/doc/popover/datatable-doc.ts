import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Product } from '@/domain/product';
import { ProductService } from '@/service/productservice';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { Popover, PopoverModule } from '@exhaustive-ui/core/popover';
import { TableModule } from '@exhaustive-ui/core/table';
import { TagModule } from '@exhaustive-ui/core/tag';
import { heart, search, shoppingCart, starSolid } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'datatable-doc',
    standalone: true,
    imports: [SvgIcon, CommonModule, PopoverModule, TableModule, ButtonModule, TagModule, AppCode, AppDocSectionText],
    providers: [MessageService, ProductService],
    template: `
        <app-docsectiontext>
            <p>Place the Popover outside of the data iteration components to avoid rendering it multiple times.</p>
        </app-docsectiontext>
        <div class="card">
            <p-table [value]="products()" [tableStyle]="{ 'min-width': '50rem' }" [paginator]="true" [rows]="5">
                <ng-template #header>
                    <tr>
                        <th class="w-1/6">Id</th>
                        <th class="w-1/6">Code</th>
                        <th class="w-1/6">Name</th>
                        <th class="w-1/6">Price</th>
                        <th class="w-1/6">Image</th>
                        <th class="w-1/6">Details</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.id }}</td>
                        <td>{{ product.code }}</td>
                        <td>{{ product.name }}</td>
                        <td>$ {{ product.price }}</td>
                        <td>
                            <img [src]="'https://exhaustive-ui.com/demo/product/' + product.image" [alt]="product.image" class="w-16 shadow-xs" />
                        </td>
                        <td>
                            <p-button (onClick)="displayProduct($event, product)" [icon]="search" [ariaLabel]="'View ' + product.name" severity="secondary" rounded />
                        </td>
                    </tr>
                </ng-template>
            </p-table>
            <p-popover #op (onHide)="selectedProduct.set(null)">
                <ng-template #content>
                    <div *ngIf="selectedProduct()" class="rounded-sm flex flex-col">
                        <div class="flex justify-center rounded-sm">
                            <div class="relative mx-auto">
                                <img class="rounded-sm w-44 sm:w-64" [src]="'https://exhaustive-ui.com/demo/product/' + selectedProduct().image" [alt]="selectedProduct().name" />
                                <p-tag [value]="selectedProduct().inventoryStatus" [severity]="getSeverity(selectedProduct())" class="absolute" [style.left.px]="4" [style.top.px]="4" />
                            </div>
                        </div>
                        <div class="pt-4">
                            <div class="flex flex-row justify-between items-start gap-2 mb-4">
                                <div>
                                    <span class="font-medium text-surface-500 dark:text-surface-400 text-sm">{{ selectedProduct().category }}</span>
                                    <div class="text-lg font-medium mt-1">{{ selectedProduct().name }}</div>
                                </div>
                                <div class="bg-surface-100 p-1" style="border-radius: 30px">
                                    <div class="bg-surface-0 flex items-center gap-2 justify-center py-1 px-2" style="border-radius: 30px; box-shadow: 0px 1px 2px 0px rgba(0, 0, 0, 0.04), 0px 1px 2px 0px rgba(0, 0, 0, 0.06)">
                                        <span class="text-surface-900 font-medium text-sm">{{ selectedProduct().rating }}</span>
                                        <svg pIcon [icon]="starSolid" class="text-yellow-500"></svg>
                                    </div>
                                </div>
                            </div>
                            <div class="flex gap-2">
                                <p-button
                                    [icon]="shoppingCart"
                                    [label]="'Buy Now | $' + selectedProduct().price"
                                    [disabled]="selectedProduct().inventoryStatus === 'OUTOFSTOCK'"
                                    class="flex-auto"
                                    styleClass="w-full whitespace-nowrap"
                                    (onClick)="hidePopover()"
                                />
                                <p-button [icon]="heart" ariaLabel="Add to favorites" outlined (onClick)="hidePopover()" />
                            </div>
                        </div>
                    </div>
                </ng-template>
            </p-popover>
        </div>
        <app-code [extFiles]="['Product']"></app-code>
    `
})
export class DataTableDoc implements OnInit {
    search = search;
    starSolid = starSolid;
    shoppingCart = shoppingCart;
    heart = heart;

    private productService = inject(ProductService);

    @ViewChild('op') op!: Popover;

    products = signal<Product[]>([]);

    selectedProduct = signal<Product | null>(null);

    ngOnInit() {
        this.productService.getProductsSmall().then((products) => {
            this.products.set(products);
        });
    }

    displayProduct(event, product) {
        if (this.selectedProduct()?.id === product.id) {
            this.op.hide();
            this.selectedProduct.set(null);
        } else {
            this.selectedProduct.set(product);
            this.op.show(event);

            if (this.op.container) {
                this.op.align();
            }
        }
    }

    hidePopover() {
        this.op.hide();
    }

    getSeverity(product) {
        switch (product.inventoryStatus) {
            case 'INSTOCK':
                return 'success';

            case 'LOWSTOCK':
                return 'warn';

            case 'OUTOFSTOCK':
                return 'danger';

            default:
                return null;
        }
    }
}
