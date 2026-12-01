import { Product } from '@/domain/product';
import { ProductService } from '@/service/productservice';
import { Component, OnInit, signal } from '@angular/core';
import { DialogService, DynamicDialogRef } from '@exhaustive-ui/core/dynamicdialog';
import { InfoDemo } from './infodemo';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { TableModule } from '@exhaustive-ui/core/table';
import { externalLink, plus } from '@exhaustive-ui/icons/round';

@Component({
    standalone: true,
    imports: [ButtonModule, TableModule],
    template: ` <div class="flex justify-end mt-1 mb-4">
            <p-button [icon]="externalLink" label="Nested Dialog" [outlined]="true" severity="success" (click)="showInfo()" />
        </div>
        <p-table [value]="products()" [rows]="5">
            <ng-template #header>
                <tr>
                    <th pSortableColumn="code">Code</th>
                    <th pSortableColumn="name">Name</th>
                    <th pSortableColumn="year">Image</th>
                    <th pSortableColumn="price">Category</th>
                    <th pSortableColumn="inventoryStatus">Quantity</th>
                    <th style="width:4em"></th>
                </tr>
            </ng-template>
            <ng-template #body let-product>
                <tr>
                    <td>{{ product.code }}</td>
                    <td>{{ product.name }}</td>
                    <td>
                        <img src="https://exhaustive-ui.com/demo/product/{{ product.image }}" [alt]="product.image" class="w-16" />
                    </td>
                    <td>{{ product.category }}</td>
                    <td>
                        {{ product.quantity }}
                    </td>
                    <td>
                        <p-button type="button" [text]="true" [rounded]="true" [icon]="plus" (click)="selectProduct(product)"></p-button>
                    </td>
                </tr>
            </ng-template>
        </p-table>`
})
export class ProductListDemo implements OnInit {
    externalLink = externalLink;
    plus = plus;

    products = signal(<Product[] | null>[]);

    constructor(
        private productService: ProductService,
        private dialogService: DialogService,
        private ref: DynamicDialogRef
    ) {}

    ngOnInit() {
        this.productService.getProductsSmall().then((products) => this.products.set(products.slice(0, 5)));
    }

    selectProduct(product: Product) {
        this.ref.close(product);
    }

    showInfo() {
        this.dialogService.open(InfoDemo, {
            header: 'Information',
            modal: true,
            dismissableMask: true,
            data: {
                totalProducts: this.products ? this.products.length : 0
            }
        });
    }

    getSeverity(status: string) {
        switch (status) {
            case 'INSTOCK':
                return 'success';
            case 'LOWSTOCK':
                return 'warning';
            case 'OUTOFSTOCK':
                return 'danger';
        }
    }
}
