import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { Product } from '@/domain/product';
import { ProductService } from '@/service/productservice';
import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CarouselModule } from '@exhaustive-ui/core/carousel';
import { TagModule } from '@exhaustive-ui/core/tag';
import { heart, shoppingCart } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'carousel-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, CarouselModule, TagModule, ButtonModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-carousel aria-label="Products" [value]="products()" [numVisible]="1" [numScroll]="1" class="w-3/4! p-2!">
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
                                <p-button [icon]="heart" severity="secondary" [outlined]="true" />
                                <p-button [icon]="shoppingCart" styleClass="ml-2" />
                            </span>
                        </div>
                    </div>
                </ng-template>
            </p-carousel>
        </app-docptviewer>
    `,
    providers: [ProductService]
})
export class PTViewer {
    heart = heart;
    shoppingCart = shoppingCart;

    products = signal<Product[]>([]);

    responsiveOptions: any[] | undefined;

    constructor(private productService: ProductService) {}

    ngOnInit() {
        this.productService.getProductsSmall().then((data) => {
            this.products.set(data.slice(0, 9));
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

    docs = [
        {
            data: getPTOptions('Carousel'),
            key: 'Carousel'
        }
    ];
}
