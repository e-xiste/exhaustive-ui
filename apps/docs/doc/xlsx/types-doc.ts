import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { CurrencyPipe, DatePipe, PercentPipe } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { TableModule } from '@exhaustive-ui/core/table';
import { downloadXlsx, XlsxColumn } from '@exhaustive-ui/core/xlsx';
import { download } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'types-doc',
    standalone: true,
    imports: [TableModule, ButtonModule, CurrencyPipe, DatePipe, PercentPipe, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>type</i> of a column decides how its values are written: <i>string</i>, <i>number</i>, <i>currency</i>, <i>percent</i>, <i>date</i>, <i>datetime</i> or <i>boolean</i>. Without a type, numbers, booleans and <i>Date</i> objects
                keep their type and the rest is text. Dates become real Excel dates, that sort and filter as dates, from their local date and time; a <i>date</i> column also reads timestamps and ISO strings such as <i>2026-03-14</i>. A value that
                does not convert, such as "n/a" in a number column, is written as text.
            </p>
            <p>
                Each type has a default number format: the short date of the reader's locale, two decimals for percents and currencies, whose symbol is set by <i>currency</i>. <i>numFmt</i> replaces it with any Excel format code, such as
                <i>#,##0</i>, <i>0.0%</i> or <i>dd/mm/yyyy hh:mm</i>, and <i>width</i> sets the width of a column in characters. A cell can also be an object, <i>&#123; value: 1200, type: 'currency', bold: true &#125;</i>, for a cell with its own
                type, format or bold font, such as a total.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-table [value]="orders" [tableStyle]="{ 'min-width': '40rem' }">
                <ng-template #header>
                    <tr>
                        <th>Order</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Discount</th>
                        <th>Paid</th>
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td>{{ order.id }}</td>
                        <td>{{ order.date | date: 'mediumDate' }}</td>
                        <td>{{ order.amount | currency: 'EUR' }}</td>
                        <td>{{ order.discount | percent }}</td>
                        <td>{{ order.paid ? 'Yes' : 'No' }}</td>
                    </tr>
                </ng-template>
            </p-table>
            <div>
                <p-button label="Download orders.xlsx" [icon]="download" (onClick)="save()" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class TypesDoc {
    download = download;

    orders = [
        { id: 'SO-1001', date: new Date(2026, 2, 14), amount: 1250.5, discount: 0.1, paid: true },
        { id: 'SO-1002', date: new Date(2026, 2, 21), amount: 89.9, discount: 0, paid: false },
        { id: 'SO-1003', date: new Date(2026, 3, 2), amount: 4320, discount: 0.15, paid: true }
    ];

    columns: XlsxColumn[] = [
        { header: 'Order', key: 'id', type: 'string' },
        { header: 'Date', key: 'date', type: 'date', numFmt: 'dd mmm yyyy' },
        { header: 'Amount', key: 'amount', type: 'currency', currency: '€' },
        { header: 'Discount', key: 'discount', type: 'percent', numFmt: '0%' },
        { header: 'Paid', key: 'paid', type: 'boolean' }
    ];

    save() {
        const total = this.orders.reduce((sum, order) => sum + order.amount, 0);

        downloadXlsx(
            {
                sheets: [
                    {
                        name: 'Orders',
                        columns: this.columns,
                        rows: [...this.orders, { id: { value: 'Total', bold: true }, amount: { value: total, bold: true } }]
                    }
                ]
            },
            'orders'
        );
    }
}
