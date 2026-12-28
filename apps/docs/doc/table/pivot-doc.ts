import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { DialogModule } from '@exhaustive-ui/core/dialog';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { IconFieldModule } from '@exhaustive-ui/core/iconfield';
import { InputIconModule } from '@exhaustive-ui/core/inputicon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { PivotField, PivotGridModule, PivotLayout } from '@exhaustive-ui/core/pivotgrid';
import { SelectModule } from '@exhaustive-ui/core/select';
import { Table, TableModule } from '@exhaustive-ui/core/table';
import { chartBar, search } from '@exhaustive-ui/icons/round';

interface Order {
    id: string;
    date: Date;
    region: string;
    customer: { name: string };
    category: string;
    channel: string;
    amount: number;
}

/** 96 orders of 2026, the same at every load. */
function orders(): Order[] {
    const regions = ['North', 'South', 'East', 'West'];
    const customers = ['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli', 'Stark'];
    const categories = ['Hardware', 'Software', 'Services'];
    let seed = 11;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    return Array.from({ length: 96 }, (_, i) => ({
        id: `SO-${String(1001 + i)}`,
        date: new Date(2026, i % 12, 1 + ((i * 7) % 27)),
        region: regions[i % 4],
        customer: { name: customers[(i * 5 + (i >> 2)) % 6] },
        category: categories[(i * 7) % 3],
        channel: i % 3 === 0 ? 'Partners' : 'Online',
        amount: Math.round(400 + random() * 4600)
    }));
}

@Component({
    selector: 'pivot-doc',
    standalone: true,
    imports: [TableModule, PivotGridModule, DialogModule, ButtonModule, SelectModule, IconFieldModule, InputIconModule, InputTextModule, SvgIcon, FormsModule, RouterModule, AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                <i>toPivotSource()</i> gives the rows of the table to a <a routerLink="/pivotgrid">PivotGrid</a> as <i>data</i> and <i>fields</i>: the <i>columns</i> that have a field become the fields, with their headers and a type read from the
                values (numbers, dates, booleans or texts). The rows are the ones the table shows, filtered and sorted, so a filter applied in the table is what the pivot sees. <i>scope: 'all'</i> ignores the filters and
                <i>scope: 'selection'</i> takes the selected rows, in the order of the table; <i>formats</i> gives the number fields a format. A <i>lazy</i> table only holds the rows it has loaded, so build the source from your server data instead,
                with <i>pivotSourceFromRows(rows, columns)</i> from <i>@exhaustive-ui/core/pivotgrid</i>.
            </p>
            <p>
                A nested field such as <i>customer.name</i> is read as the table reads it and copied as an own property of copies of the rows, since the PivotGrid reads plain properties. The table does not load the PivotGrid: import it where you show
                it, here in a dialog.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-table #dt [value]="orders" [columns]="cols" [paginator]="true" [rows]="8" dataKey="id" [globalFilterFields]="['id', 'customer.name', 'category']" [tableStyle]="{ 'min-width': '50rem' }">
                <ng-template #caption>
                    <div class="flex flex-wrap items-center gap-2">
                        <p-select [options]="regions" [(ngModel)]="region" (onChange)="dt.filter($event.value, 'region', 'equals')" placeholder="All regions" [showClear]="true" ariaLabel="Filter by region" />
                        <p-icon-field iconPosition="left">
                            <p-input-icon><svg pIcon [icon]="search"></svg></p-input-icon>
                            <input pInputText type="text" (input)="dt.filterGlobal($any($event.target).value, 'contains')" placeholder="Search orders" aria-label="Search orders" />
                        </p-icon-field>
                        <p-button class="ms-auto" [icon]="chartBar" label="Analyze" (onClick)="analyze(dt)" />
                    </div>
                </ng-template>
                <ng-template #header let-columns>
                    <tr>
                        @for (col of columns; track col.field) {
                            <th [pSortableColumn]="col.field">
                                <span class="inline-flex items-center gap-2">{{ col.header }} <p-sort-icon [field]="col.field" /></span>
                            </th>
                        }
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td>{{ order.id }}</td>
                        <td>{{ order.date.toLocaleDateString('en-US') }}</td>
                        <td>{{ order.region }}</td>
                        <td>{{ order.customer.name }}</td>
                        <td>{{ order.category }}</td>
                        <td>{{ order.channel }}</td>
                        <td class="text-end tabular-nums">{{ order.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) }}</td>
                    </tr>
                </ng-template>
                <ng-template #emptymessage>
                    <tr>
                        <td colspan="7">No orders found.</td>
                    </tr>
                </ng-template>
            </p-table>
            <p-dialog [(visible)]="visible" [header]="title()" [modal]="true" [style]="{ width: 'min(64rem, 95vw)' }" appendTo="body">
                @if (visible()) {
                    <p-pivot-grid [data]="data()" [fields]="fields()" [(layout)]="layout" [showFieldPanel]="false" scrollHeight="24rem" ariaLabel="Orders by region and category" />
                }
            </p-dialog>
        </div>
        <app-code></app-code>
    `
})
export class PivotDoc {
    chartBar = chartBar;

    search = search;

    orders = orders();

    cols = [
        { field: 'id', header: 'Order' },
        { field: 'date', header: 'Date' },
        { field: 'region', header: 'Region' },
        { field: 'customer.name', header: 'Customer' },
        { field: 'category', header: 'Category' },
        { field: 'channel', header: 'Channel' },
        { field: 'amount', header: 'Amount' }
    ];

    regions = ['North', 'South', 'East', 'West'];

    region: string | undefined;

    visible = signal(false);

    data = signal<Order[]>([]);

    fields = signal<PivotField[]>([]);

    title = signal('');

    layout = signal<PivotLayout>({
        rows: ['region', 'customer.name'],
        columns: ['category'],
        values: [{ field: 'amount' }]
    });

    analyze(table: Table<Order>) {
        const source = table.toPivotSource({ formats: { amount: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } } });
        this.data.set(source.data);
        this.fields.set(source.fields);
        this.title.set(`Analyze ${source.data.length} of ${this.orders.length} orders`);
        this.visible.set(true);
    }
}
