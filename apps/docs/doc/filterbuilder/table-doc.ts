import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilterBuilderExpression, FilterBuilderField, FilterBuilderModule, filterBuilderToPredicate } from '@exhaustive-ui/core/filterbuilder';
import { TableModule } from '@exhaustive-ui/core/table';
import { TagModule } from '@exhaustive-ui/core/tag';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Item {
    name: string;
    category: string;
    price: number;
    stock: number;
    released: string;
    tags: string[];
}

@Component({
    selector: 'table-doc',
    standalone: true,
    imports: [FormsModule, FilterBuilderModule, TableModule, TagModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>filterBuilderToPredicate(expression, fields)</i> turns the value into a function for <i>Array.filter</i>, to filter data in memory, here the rows of a Table. The incomplete rules and the empty groups are ignored, so an empty filter
                keeps every row; texts are compared without case and accents, dates by calendar day, and the <i>between</i> bounds are included. A dotted field name such as <i>supplier.country</i> reads a nested property, and the
                <i>resolve</i> option reads the fields in any other way.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-filter-builder [ngModel]="filter()" (ngModelChange)="filter.set($event)" [fields]="fields" ariaLabel="Filter of the products" />
            <p class="m-0 text-sm" aria-live="polite">{{ rows().length }} of {{ items.length }} products</p>
            <p-table [value]="rows()" [tableStyle]="{ 'min-width': '40rem' }" size="small">
                <ng-template #header>
                    <tr>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Released</th>
                        <th>Tags</th>
                    </tr>
                </ng-template>
                <ng-template #body let-item>
                    <tr>
                        <td>{{ item.name }}</td>
                        <td>{{ item.category }}</td>
                        <td>{{ item.price }}</td>
                        <td>{{ item.stock }}</td>
                        <td>{{ item.released }}</td>
                        <td>
                            <span class="flex gap-1 flex-wrap">
                                @for (tag of item.tags; track tag) {
                                    <p-tag [value]="tag" severity="secondary" />
                                }
                            </span>
                        </td>
                    </tr>
                </ng-template>
                <ng-template #emptymessage>
                    <tr>
                        <td colspan="6">No product matches the filter.</td>
                    </tr>
                </ng-template>
            </p-table>
        </div>
        <app-code></app-code>
    `
})
export class TableDoc {
    fields: FilterBuilderField[] = [
        { name: 'name', label: 'Name', type: 'text' },
        { name: 'category', label: 'Category', type: 'select', options: ['Accessories', 'Clothing', 'Electronics', 'Fitness'] },
        { name: 'price', label: 'Price', type: 'number' },
        { name: 'stock', label: 'Stock', type: 'number' },
        { name: 'released', label: 'Released', type: 'date' },
        { name: 'tags', label: 'Tags', type: 'multiselect', options: ['new', 'sale', 'eco'] }
    ];

    items: Item[] = [
        { name: 'Bamboo Watch', category: 'Accessories', price: 65, stock: 24, released: '2026-03-12', tags: ['eco'] },
        { name: 'Black Watch', category: 'Accessories', price: 72, stock: 61, released: '2025-11-02', tags: [] },
        { name: 'Blue Band', category: 'Fitness', price: 79, stock: 2, released: '2026-05-20', tags: ['new'] },
        { name: 'Blue T-Shirt', category: 'Clothing', price: 29, stock: 25, released: '2025-08-14', tags: ['sale'] },
        { name: 'Bracelet', category: 'Accessories', price: 15, stock: 73, released: '2024-12-01', tags: ['sale', 'eco'] },
        { name: 'Brown Purse', category: 'Accessories', price: 120, stock: 0, released: '2026-01-30', tags: [] },
        { name: 'Chakra Bracelet', category: 'Accessories', price: 32, stock: 5, released: '2026-06-08', tags: ['new', 'eco'] },
        { name: 'Galaxy Earrings', category: 'Accessories', price: 34, stock: 23, released: '2025-10-19', tags: [] },
        { name: 'Game Controller', category: 'Electronics', price: 99, stock: 2, released: '2026-09-01', tags: ['new'] },
        { name: 'Gaming Set', category: 'Electronics', price: 299, stock: 63, released: '2025-12-24', tags: ['sale'] },
        { name: 'Yoga Mat', category: 'Fitness', price: 20, stock: 15, released: '2026-02-11', tags: ['eco'] },
        { name: 'Yoga Set', category: 'Fitness', price: 20, stock: 25, released: '2024-09-03', tags: ['sale'] }
    ];

    filter = signal<FilterBuilderExpression>({
        logic: 'and',
        filters: [
            { field: 'category', operator: 'in', value: ['Accessories', 'Fitness'] },
            {
                logic: 'or',
                filters: [
                    { field: 'price', operator: 'lt', value: 30 },
                    { field: 'tags', operator: 'in', value: ['new'] }
                ]
            }
        ]
    });

    rows = computed(() => this.items.filter(filterBuilderToPredicate(this.filter(), this.fields)));
}
