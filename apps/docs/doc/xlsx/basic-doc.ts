import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { TableModule } from '@exhaustive-ui/core/table';
import { downloadXlsx, XlsxColumn } from '@exhaustive-ui/core/xlsx';
import { download } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [TableModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>downloadXlsx(workbook, filename)</i> builds an Excel workbook in the browser and saves it. A workbook has <i>sheets</i>; a sheet has <i>columns</i>, each with a <i>header</i> and the <i>key</i> of the row objects it displays, and
                <i>rows</i>. The header row is bold, stays visible when scrolling and has filter buttons, and the columns are as wide as their content. The utility is a separate entry point with no dependency: it adds nothing to an application that
                does not import it.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-table [value]="products" [tableStyle]="{ 'min-width': '30rem' }">
                <ng-template #header>
                    <tr>
                        <th>Code</th>
                        <th>Name</th>
                        <th>Quantity</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.code }}</td>
                        <td>{{ product.name }}</td>
                        <td>{{ product.quantity }}</td>
                    </tr>
                </ng-template>
            </p-table>
            <div>
                <p-button label="Download products.xlsx" [icon]="download" (onClick)="save()" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    download = download;

    products = [
        { code: 'f230fh0g3', name: 'Bamboo Watch', quantity: 24 },
        { code: 'nvklal433', name: 'Black Watch', quantity: 61 },
        { code: 'zz21cz3c1', name: 'Blue Band', quantity: 2 },
        { code: '244wgerg2', name: 'Blue T-Shirt', quantity: 25 }
    ];

    columns: XlsxColumn[] = [
        { header: 'Code', key: 'code' },
        { header: 'Name', key: 'name' },
        { header: 'Quantity', key: 'quantity' }
    ];

    save() {
        downloadXlsx({ sheets: [{ name: 'Products', columns: this.columns, rows: this.products }] }, 'products');
    }
}
