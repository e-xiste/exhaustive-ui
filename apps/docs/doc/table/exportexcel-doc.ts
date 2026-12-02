import { DeferredDemo } from '@/components/demo/deferreddemo';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Product } from '@/domain/product';
import { ProductService } from '@/service/productservice';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { TableModule } from '@exhaustive-ui/core/table';
import { download } from '@exhaustive-ui/icons/round';

interface Column {
    field: string;
    header: string;
    customExportHeader?: string;
}

@Component({
    selector: 'exportexcel-doc',
    standalone: true,
    imports: [TableModule, ButtonModule, RouterModule, AppDocSectionText, AppCode, DeferredDemo],
    template: ` <app-docsectiontext>
            <p>
                <i>exportExcel(options)</i> saves the data as a real Excel workbook (.xlsx) named after <i>exportFilename</i>, with no dependency. Like <i>exportCSV</i>, it exports the <i>columns</i> that have a field, except those with
                <i>exportable: false</i>, uses the <i>exportHeader</i> property of a column as its header, passes the values through <i>exportFunction</i> and keeps the filters and the sort order. Numbers, booleans and dates stay numbers, booleans
                and dates in Excel; <i>options.columns</i> sets the type (currency, percent, date...), the number format or the width of a column by field. The header row is bold, frozen and has filter buttons.
            </p>
            <p>
                <i>selectionOnly</i> exports the selected rows and <i>allValues</i> ignores the filters. The workbook code is loaded on the first export only. To build a workbook yourself, with several sheets, see
                <a routerLink="/xlsx">Excel Export</a>.
            </p>
        </app-docsectiontext>
        <p-deferred-demo (load)="loadDemoData()">
            <div class="card">
                <p-table #dt [columns]="cols" [value]="products" [(selection)]="selectedProducts" dataKey="code" exportFilename="products" [exportHeader]="'customExportHeader'" [tableStyle]="{ 'min-width': '50rem' }">
                    <ng-template #caption>
                        <div class="flex flex-wrap justify-end gap-2">
                            <p-button [icon]="download" label="Export to Excel" (onClick)="dt.exportExcel({ sheetName: 'Products', columns: excelColumns })" />
                            <p-button [icon]="download" label="Export selection" severity="secondary" [disabled]="!selectedProducts.length" (onClick)="dt.exportExcel({ selectionOnly: true, columns: excelColumns })" />
                        </div>
                    </ng-template>
                    <ng-template #header let-columns>
                        <tr>
                            <th style="width: 4rem"><p-table-header-checkbox /></th>
                            @for (col of columns; track col.field) {
                                <th [pSortableColumn]="col.field">
                                    <div class="flex items-center gap-2">
                                        {{ col.header }}
                                        <p-sort-icon [field]="col.field" />
                                    </div>
                                </th>
                            }
                        </tr>
                    </ng-template>
                    <ng-template #body let-rowData let-columns="columns">
                        <tr>
                            <td><p-table-checkbox [value]="rowData" /></td>
                            @for (col of columns; track col.field) {
                                <td>{{ rowData[col.field] }}</td>
                            }
                        </tr>
                    </ng-template>
                </p-table>
            </div>
        </p-deferred-demo>
        <app-code [extFiles]="['Product']"></app-code>`,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExportExcelDoc {
    private productService = inject(ProductService);

    private cd = inject(ChangeDetectorRef);

    download = download;

    products: Product[] = [];

    selectedProducts: Product[] = [];

    cols: Column[] = [
        { field: 'code', header: 'Code', customExportHeader: 'Product Code' },
        { field: 'name', header: 'Name' },
        { field: 'category', header: 'Category' },
        { field: 'quantity', header: 'Quantity' },
        { field: 'price', header: 'Price' }
    ];

    excelColumns = { price: { type: 'currency' as const } };

    loadDemoData() {
        this.productService.getProductsMini().then((data) => {
            this.products = data;
            this.cd.markForCheck();
        });
    }
}
