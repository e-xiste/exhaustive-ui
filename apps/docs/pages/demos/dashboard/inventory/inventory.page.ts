import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, PLATFORM_ID, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TreeNode } from '@exhaustive-ui/core/api';
import { AnimatedNumber } from '@exhaustive-ui/core/animatednumber';
import { IconField } from '@exhaustive-ui/core/iconfield';
import { InputIcon } from '@exhaustive-ui/core/inputicon';
import { InputNumber } from '@exhaustive-ui/core/inputnumber';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { ProgressBar } from '@exhaustive-ui/core/progressbar';
import { Tag } from '@exhaustive-ui/core/tag';
import { ToggleSwitch } from '@exhaustive-ui/core/toggleswitch';
import { Treemap, TreemapNode } from '@exhaustive-ui/core/treemap';
import { TreeSelect } from '@exhaustive-ui/core/treeselect';
import { TreeTableModule } from '@exhaustive-ui/core/treetable';
import { search } from '@exhaustive-ui/icons/round';
import { euro } from '../data/dashboard-data';
import { CATEGORIES, PRODUCT_DETAILS, ProductDetails, STOCK_SEVERITY, StockStatus, stockStatus, Variant } from './inventory.data';
import { productArt } from './product-art';
import { ProductPanel } from './product-panel.component';

interface Row {
    kind: 'category' | 'product' | 'variant';
    label: string;
    variants: Variant[];
    details?: ProductDetails;
    variant?: Variant;
}

@Component({
    selector: 'dashboard-inventory-page',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, AnimatedNumber, IconField, InputIcon, InputNumber, InputText, ProgressBar, Tag, ToggleSwitch, Treemap, TreeSelect, TreeTableModule, ProductPanel],
    styles: `
        :host {
            display: flex;
            flex-direction: column;
            gap: 18px;
        }
        .inv-kpi {
            display: flex;
            flex-direction: column;
        }
        .inv-kpi .dash-big {
            margin-top: 14px;
        }
        .inv-filters {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 12px;
            margin-top: 14px;
        }
        .inv-filters p-tree-select {
            width: 15rem;
            max-width: 100%;
        }
        .inv-switch {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
            font-weight: 600;
        }
        .inv-scroll {
            margin-top: 12px;
            overflow-x: auto;
        }
        .inv-name {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
        }
        .inv-thumb {
            width: 40px;
            height: 30px;
            border-radius: 8px;
            object-fit: cover;
            flex: none;
        }
        .inv-open {
            padding: 0;
            border: 0;
            background: none;
            color: var(--dash-primary);
            font: inherit;
            font-weight: 700;
            text-align: left;
            cursor: pointer;
        }
        .inv-open:hover {
            text-decoration: underline;
        }
        .inv-swatch {
            width: 14px;
            height: 14px;
            border-radius: 50%;
            border: 1px solid var(--dash-line-strong);
            flex: none;
        }
        .inv-mono {
            font-family: var(--font-mono, 'JetBrains Mono', monospace);
            font-size: 11.5px;
            color: var(--dash-muted);
        }
        .inv-num {
            white-space: nowrap;
        }
        .inv-cat {
            font-weight: 800;
        }
        .inv-empty {
            padding: 24px 0;
            color: var(--dash-muted);
            text-align: center;
        }
        :host ::ng-deep .inv-cell-input .p-inputnumber-input {
            width: 6.5rem;
            padding-block: 4px;
            text-align: right;
        }
        @media (max-width: 1100px) {
            .inv-top > * {
                grid-column: 1 / -1;
            }
        }
    `,
    template: `
        <div class="dash-page-head">
            <div>
                <h1>Inventory</h1>
                <p>Stock of the Saint-Ouen warehouse by category, product and variant. Edit stock and prices in the table.</p>
            </div>
        </div>

        <section class="dash-grid inv-top" aria-label="Stock figures">
            <article class="dash-card dash-card-blue inv-kpi">
                <h2 class="dash-card-title">Stock value</h2>
                <p class="dash-card-subtitle">At selling price, all variants</p>
                <p-animated-number class="dash-big" [value]="kpis().value" [format]="euroFormat" locale="en-IE" [animateOnVisible]="true" />
                <div class="dash-stats">
                    <div>
                        <div class="dash-muted">SKUs</div>
                        <p-animated-number class="dash-stat-value" [value]="kpis().skus" locale="en-IE" />
                    </div>
                    <div>
                        <div class="dash-muted">Low</div>
                        <p-animated-number class="dash-stat-value" [value]="kpis().low" locale="en-IE" />
                    </div>
                    <div>
                        <div class="dash-muted">Out</div>
                        <p-animated-number class="dash-stat-value" [value]="kpis().out" locale="en-IE" />
                    </div>
                </div>
            </article>

            <article class="dash-card dash-span-2" aria-labelledby="inv-value-title">
                <h2 class="dash-card-title" id="inv-value-title">Stock value by category</h2>
                <p class="dash-card-subtitle">Size is the value of the stock at selling price. Select a category to see its products.</p>
                <p-treemap [value]="treemap()" height="13rem" ariaLabel="Stock value by category and product" [valueFormatter]="euroShort" style="margin-top:12px;display:block" />
            </article>
        </section>

        <section class="dash-card" aria-labelledby="inv-stock-title">
            <div class="dash-card-head">
                <div>
                    <h2 class="dash-card-title" id="inv-stock-title">Stock</h2>
                    <p class="dash-card-subtitle">{{ kpis().low }} variants under their threshold, {{ kpis().out }} out of stock. Select a product for its details.</p>
                </div>
            </div>
            <div class="inv-filters">
                <p-tree-select [options]="categoryOptions" [ngModel]="category()" (ngModelChange)="category.set($event)" placeholder="All categories" ariaLabel="Category or product" [showClear]="true" appendTo="body" />
                <p-icon-field>
                    <p-input-icon [icon]="search" />
                    <input type="search" pInputText [ngModel]="query()" (ngModelChange)="query.set($event)" placeholder="Name, SKU or tag" aria-label="Search products" />
                </p-icon-field>
                <label class="inv-switch">
                    <p-toggle-switch [ngModel]="lowOnly()" (ngModelChange)="lowOnly.set($event)" />
                    Low stock only
                </label>
            </div>
            <div class="inv-scroll">
                <p-tree-table [value]="tree()" [tableStyle]="{ 'min-width': '66rem' }" (onNodeExpand)="expanded.add($event.node.key!)" (onNodeCollapse)="expanded.delete($event.node.key!)">
                    <ng-template #header>
                        <tr>
                            <th scope="col" style="width:22rem">Item</th>
                            <th scope="col" class="inv-num">Stock</th>
                            <th scope="col" class="inv-num">Threshold</th>
                            <th scope="col" style="width:9rem">Level</th>
                            <th scope="col" class="inv-num">Price</th>
                            <th scope="col" class="inv-num">Value</th>
                            <th scope="col">Status</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-rowNode let-row="rowData">
                        <tr [ttRow]="rowNode">
                            <td>
                                <span class="inv-name">
                                    @if (row.kind !== 'variant') {
                                        <p-tree-table-toggler [rowNode]="rowNode" />
                                    }
                                    @switch (row.kind) {
                                        @case ('category') {
                                            <span class="inv-cat">{{ row.label }}</span>
                                        }
                                        @case ('product') {
                                            <img class="inv-thumb" [src]="thumb(row.details)" alt="" />
                                            <button type="button" class="inv-open" (click)="openProduct(row.details.product.id)">{{ row.label }}</button>
                                        }
                                        @default {
                                            <span class="inv-swatch" [style.background]="row.variant.color" aria-hidden="true"></span>
                                            <span>
                                                {{ row.label }}<br />
                                                <span class="inv-mono">{{ row.variant.sku }}</span>
                                            </span>
                                        }
                                    }
                                </span>
                            </td>
                            <td class="inv-num">
                                @if (row.kind === 'variant') {
                                    <p-input-number class="inv-cell-input" [(ngModel)]="row.variant.stock" (ngModelChange)="touch()" [min]="0" [max]="9999" [ariaLabel]="'Stock of ' + fullName(row)" size="small" />
                                } @else {
                                    <span class="dash-strong">{{ stockOf(row) }}</span>
                                }
                            </td>
                            <td class="inv-num">{{ thresholdOf(row) }}</td>
                            <td>
                                <p-progress-bar
                                    [value]="level(row)"
                                    [showValue]="false"
                                    [color]="levelColor(row)"
                                    [style]="{ height: '6px' }"
                                    [ariaLabel]="'Stock level of ' + fullName(row) + ': ' + stockOf(row) + ' for a threshold of ' + thresholdOf(row)"
                                />
                            </td>
                            <td class="inv-num">
                                @if (row.kind === 'variant') {
                                    <p-input-number
                                        class="inv-cell-input"
                                        [(ngModel)]="row.variant.price"
                                        (ngModelChange)="touch()"
                                        mode="currency"
                                        currency="EUR"
                                        locale="en-IE"
                                        [min]="0"
                                        [maxFractionDigits]="0"
                                        [ariaLabel]="'Price of ' + fullName(row)"
                                        size="small"
                                    />
                                } @else if (row.kind === 'product') {
                                    {{ priceRange(row) }}
                                }
                            </td>
                            <td class="inv-num">{{ euro(valueOf(row)) }}</td>
                            <td>
                                <p-tag [value]="statusOf(row)" [severity]="severityOf(row)" [rounded]="true" />
                            </td>
                        </tr>
                    </ng-template>
                    <ng-template #emptymessage>
                        <tr>
                            <td colspan="7" class="inv-empty">No product matches these filters.</td>
                        </tr>
                    </ng-template>
                </p-tree-table>
            </div>
        </section>

        <inv-product-panel [details]="selected()" [(visible)]="panelVisible" (visibleChange)="onPanelVisible($event)" (changed)="touch()" />
    `
})
export class InventoryPage {
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly euro = euro;
    readonly search = search;
    readonly euroFormat = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const;
    readonly euroShort = (value: number) => euro(value);

    /** Bumped on every edit: the stock lives in the mutable variant objects. */
    private readonly version = signal(0);
    readonly expanded = new Set<string>(['p1', 'p7']);

    readonly category = signal<TreeNode | null>(null);
    readonly query = signal('');
    readonly lowOnly = signal(false);

    readonly selected = signal<ProductDetails | null>(null);
    readonly panelVisible = signal(false);

    readonly categoryOptions: TreeNode[] = CATEGORIES.map((category) => ({
        key: category,
        label: category,
        children: PRODUCT_DETAILS.filter((d) => d.product.category === category).map((d) => ({ key: d.product.id, label: d.product.name, leaf: true }))
    }));

    private readonly allVariants = PRODUCT_DETAILS.flatMap((d) => d.variants);

    readonly kpis = computed(() => {
        this.version();
        const variants = this.allVariants;
        return {
            skus: variants.length,
            low: variants.filter((v) => stockStatus(v.stock, v.threshold) === 'Low').length,
            out: variants.filter((v) => v.stock <= 0).length,
            value: variants.reduce((sum, v) => sum + v.stock * v.price, 0)
        };
    });

    readonly treemap = computed<TreemapNode[]>(() => {
        this.version();
        return CATEGORIES.map((category) => ({
            label: category,
            children: PRODUCT_DETAILS.filter((d) => d.product.category === category)
                .map((d) => ({ label: d.product.name, value: d.variants.reduce((sum, v) => sum + v.stock * v.price, 0) }))
                .filter((node) => node.value > 0)
        }));
    });

    /** Rebuilt when the filters change only, so the inputs keep their focus while typing. */
    readonly tree = computed<TreeNode<Row>[]>(() => {
        const selection = this.category()?.key;
        const query = this.query().trim().toLowerCase();
        const lowOnly = this.lowOnly();
        const filtered = !!(selection || query || lowOnly);
        return untracked(() =>
            CATEGORIES.filter((category) => !selection || category === selection || PRODUCT_DETAILS.some((d) => d.product.id === selection && d.product.category === category))
                .map((category) => {
                    const products = PRODUCT_DETAILS.filter((d) => d.product.category === category && (!selection || selection === category || selection === d.product.id))
                        .map((d) => {
                            const productMatch = !query || [d.product.name, d.product.sku, ...d.tags].some((text) => text.toLowerCase().includes(query));
                            const variants = d.variants.filter((v) => (productMatch || v.name.toLowerCase().includes(query) || v.sku.toLowerCase().includes(query)) && (!lowOnly || v.stock < v.threshold));
                            return { d, variants };
                        })
                        .filter((entry) => entry.variants.length);
                    const node: TreeNode<Row> = {
                        key: category,
                        expanded: true,
                        data: { kind: 'category', label: category, variants: products.flatMap((p) => p.variants) },
                        children: products.map(({ d, variants }) => ({
                            key: d.product.id,
                            expanded: filtered || this.expanded.has(d.product.id),
                            data: { kind: 'product', label: d.product.name, variants, details: d },
                            children: variants.map((variant) => ({ key: variant.id, leaf: true, data: { kind: 'variant', label: variant.name, variants: [variant], details: d, variant } }))
                        }))
                    };
                    return node;
                })
                .filter((node) => node.children!.length)
        );
    });

    constructor() {
        this.route.queryParamMap.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((params) => {
            const id = params.get('product');
            const details = id ? PRODUCT_DETAILS.find((d) => d.product.id === id) : undefined;
            if (!details || !this.browser) return;
            this.expanded.add(details.product.id);
            this.selected.set(details);
            this.panelVisible.set(true);
        });
    }

    openProduct(id: string) {
        this.router.navigate([], { relativeTo: this.route, queryParams: { product: id }, queryParamsHandling: 'merge' });
    }

    onPanelVisible(visible: boolean) {
        if (!visible && this.route.snapshot.queryParamMap.has('product')) {
            this.router.navigate([], { relativeTo: this.route, queryParams: { product: null }, queryParamsHandling: 'merge', replaceUrl: true });
        }
    }

    touch() {
        this.version.update((v) => v + 1);
    }

    thumb(d: ProductDetails) {
        return productArt(d.product.image, d.variants[0].color, d.retouched);
    }

    fullName(row: Row) {
        return row.kind === 'variant' ? `${row.details!.product.name}, ${row.label}` : row.label;
    }

    stockOf(row: Row) {
        return row.variants.reduce((sum, v) => sum + v.stock, 0);
    }

    thresholdOf(row: Row) {
        return row.variants.reduce((sum, v) => sum + v.threshold, 0);
    }

    valueOf(row: Row) {
        return row.variants.reduce((sum, v) => sum + v.stock * v.price, 0);
    }

    /** 100% is twice the threshold: the threshold sits in the middle of the bar. */
    level(row: Row) {
        const threshold = this.thresholdOf(row);
        return threshold ? Math.min(100, Math.round((this.stockOf(row) / (threshold * 2)) * 100)) : 100;
    }

    statusOf(row: Row): StockStatus {
        if (row.kind === 'variant') return stockStatus(row.variant!.stock, row.variant!.threshold);
        const statuses = row.variants.map((v) => stockStatus(v.stock, v.threshold));
        return statuses.every((s) => s === 'Out') ? 'Out' : statuses.some((s) => s !== 'In stock') ? 'Low' : 'In stock';
    }

    severityOf(row: Row) {
        return STOCK_SEVERITY[this.statusOf(row)];
    }

    levelColor(row: Row) {
        const status = this.statusOf(row);
        return status === 'Out' ? 'var(--dash-danger)' : status === 'Low' ? 'var(--dash-warn)' : 'var(--dash-data)';
    }

    priceRange(row: Row) {
        const prices = row.variants.map((v) => v.price);
        const min = Math.min(...prices);
        const max = Math.max(...prices);
        return min === max ? euro(min) : `${euro(min)} – ${euro(max)}`;
    }
}
