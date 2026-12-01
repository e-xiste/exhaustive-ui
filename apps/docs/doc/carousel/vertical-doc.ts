import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Product } from '@/domain/product';
import { ProductService } from '@/service/productservice';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CarouselModule } from '@exhaustive-ui/core/carousel';
import { TagModule } from '@exhaustive-ui/core/tag';
import { heart, shoppingCart } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'vertical-doc',
    standalone: true,
    imports: [CommonModule, AppDocSectionText, AppCode, CarouselModule, ButtonModule, TagModule],
    template: `
        <app-docsectiontext>
            <p>To create a vertical Carousel, <i>orientation</i> needs to be set to <i>vertical</i> along with a <i>verticalViewPortHeight</i>.</p>
        </app-docsectiontext>
        <div class="card">
            <p-carousel aria-label="Products, vertical" [value]="products()" [numVisible]="1" [numScroll]="1" orientation="vertical" verticalViewPortHeight="330px" contentClass="flex items-center">
                <ng-template let-product #item>
                    <div class="border border-surface-200 dark:border-surface-700 rounded-sm m-2 p-4">
                        <div class="mb-4">
                            <div class="relative mx-auto">
                                <img src="https://exhaustive-ui.com/demo/product/{{ product.image }}" [alt]="product.name" class="w-full rounded-sm" />
                                <p-tag [value]="product.inventoryStatus" [severity]="getSeverity(product.inventoryStatus)" class="absolute" [ngStyle]="{ 'left.px': 5, 'top.px': 5 }" />
                            </div>
                        </div>
                        <div class="mb-4 font-medium">{{ product.name }}</div>
                        <div class="flex justify-between items-center">
                            <div class="mt-0 font-semibold text-xl">{{ '$' + product.price }}</div>
                            <span>
                                <p-button [icon]="heart" ariaLabel="Add to favorites" severity="secondary" [outlined]="true" />
                                <p-button [icon]="shoppingCart" ariaLabel="Add to cart" styleClass="ml-2" />
                            </span>
                        </div>
                    </div>
                </ng-template>
            </p-carousel>
        </div>
        <app-code [extFiles]="['Product']"></app-code>
    `
})
export class VerticalDoc implements OnInit {
    heart = heart;
    shoppingCart = shoppingCart;

    private productService = inject(ProductService);

    products = signal<Product[]>([]);

    ngOnInit() {
        this.productService.getProductsSmall().then((products) => {
            this.products.set(products);
        });
    }

    getSeverity(status: string) {
        switch (status) {
            case 'INSTOCK':
                return 'success';
            case 'LOWSTOCK':
                return 'warn';
            case 'OUTOFSTOCK':
                return 'danger';
        }
    }
}
