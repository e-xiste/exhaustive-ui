import { Component, signal } from '@angular/core';
import { DataViewModule } from '@exhaustive-ui/core/dataview';
import { InfiniteScroll } from '@exhaustive-ui/core/infinitescroll';
import { TableModule } from '@exhaustive-ui/core/table';
import { TagModule } from '@exhaustive-ui/core/tag';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Item {
    id: number;
    name: string;
    category: string;
    price: number;
    inStock: boolean;
}

const CATEGORIES = ['Accessories', 'Clothing', 'Electronics', 'Fitness'];

@Component({
    selector: 'dataview-doc',
    standalone: true,
    imports: [InfiniteScroll, DataViewModule, TableModule, TagModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Components that render all their rows, like DataView, Listbox or a Table without virtual scrolling, work the same way: put the directive on an element around them that scrolls, or name their own scroll container with
                <i>scrollContainer</i>, and append the new page to their value. Leave their paginator out. Below, a DataView in a scrolling container, then a scrollable Table whose body scrolls inside <i>.p-datatable-table-container</i>, made
                focusable through <i>pt</i> so that it scrolls with the keyboard.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-8">
            <div
                pInfiniteScroll
                itemSelector="[data-product]"
                [loading]="loading()"
                [hasMore]="products().length < 60"
                (scrolled)="load()"
                tabindex="0"
                aria-label="Products"
                role="region"
                class="h-96 overflow-auto border border-surface rounded-border"
            >
                <p-data-view [value]="products()">
                    <ng-template #list let-items>
                        @for (item of items; track item.id; let first = $first) {
                            <div data-product class="flex items-center justify-between gap-4 p-4" [class.border-t]="!first" [class.border-surface]="!first">
                                <div>
                                    <span class="text-sm text-muted-color">{{ item.category }}</span>
                                    <div class="font-medium">{{ item.name }}</div>
                                </div>
                                <div class="flex items-center gap-4">
                                    <p-tag [value]="item.inStock ? 'In stock' : 'Sold out'" [severity]="item.inStock ? 'success' : 'danger'" />
                                    <span class="font-semibold">{{ '$' + item.price }}</span>
                                </div>
                            </div>
                        }
                    </ng-template>
                </p-data-view>
                @if (loading()) {
                    <p class="text-center text-muted-color p-4 m-0">Loading more products...</p>
                }
            </div>

            <div pInfiniteScroll scrollContainer=".p-datatable-table-container" itemSelector="tbody tr" [loading]="tableLoading()" [hasMore]="rows().length < 60" (scrolled)="loadRows()">
                <p-table [value]="rows()" [scrollable]="true" scrollHeight="20rem" [pt]="tablePt" [tableStyle]="{ 'min-width': '30rem' }">
                    <ng-template #header>
                        <tr>
                            <th>Code</th>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Price</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-row>
                        <tr>
                            <td>{{ 'P-' + row.id }}</td>
                            <td>{{ row.name }}</td>
                            <td>{{ row.category }}</td>
                            <td>{{ '$' + row.price }}</td>
                        </tr>
                    </ng-template>
                </p-table>
                @if (tableLoading()) {
                    <p class="text-center text-muted-color p-2 m-0">Loading more rows...</p>
                }
            </div>
        </div>
        <app-code></app-code>
    `
})
export class DataViewDoc {
    products = signal<Item[]>([]);

    loading = signal(false);

    rows = signal<Item[]>([]);

    // the scrolling body takes the focus, so that it scrolls with the keyboard
    tablePt = { tableContainer: { tabindex: '0', role: 'region', 'aria-label': 'Products table' } };

    tableLoading = signal(false);

    load() {
        this.loading.set(true);
        setTimeout(() => {
            this.products.update((products) => [...products, ...this.page(products.length, 10)]);
            this.loading.set(false);
        }, 500);
    }

    loadRows() {
        this.tableLoading.set(true);
        setTimeout(() => {
            this.rows.update((rows) => [...rows, ...this.page(rows.length, 15)]);
            this.tableLoading.set(false);
        }, 500);
    }

    page(start: number, size: number): Item[] {
        return Array.from({ length: size }, (_, i) => {
            const id = start + i + 1;
            return { id, name: `Product ${id}`, category: CATEGORIES[id % CATEGORIES.length], price: 10 + ((id * 37) % 90), inStock: id % 5 !== 0 };
        });
    }
}
