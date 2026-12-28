import { Component, signal } from '@angular/core';
import { computePivot, PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'largedata-doc',
    standalone: true,
    imports: [PivotGridModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The aggregation runs on typed arrays in two passes over the records, and the grid renders only the rows and the columns in view. Here 100,000 orders are grouped by 500 customers and their products, by 52 weeks, with a sum and a count:
                the time of the aggregation is shown under the table. Scroll, expand all and sort: the number of elements in the page stays the same.
            </p>
            <p>The engine is a pure function, <i>computePivot</i>, so a very large data set can also be aggregated in a web worker or on the server.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-2">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" scrollHeight="28rem" ariaLabel="100,000 orders" />
            <small>{{ data.length.toLocaleString('en-US') }} records aggregated in {{ elapsed }} ms</small>
        </div>
        <app-code></app-code>
    `
})
export class LargeDataDoc {
    fields: PivotField[] = [
        { name: 'customer', header: 'Customer' },
        { name: 'product', header: 'Product' },
        { name: 'week', header: 'Week', type: 'number', format: (week) => `W${week}` },
        { name: 'amount', header: 'Amount', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } }
    ];

    data = this.orders(100000);

    elapsed = 0;

    layout = signal<PivotLayout>({
        rows: ['customer', 'product'],
        columns: ['week'],
        values: [{ field: 'amount' }, { field: 'amount', aggregate: 'count', header: 'Orders' }]
    });

    constructor() {
        const start = performance.now();
        computePivot(this.data, this.fields, this.layout());
        this.elapsed = Math.round(performance.now() - start);
    }

    private orders(count: number) {
        let seed = 11;
        const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const products = ['Laptop', 'Monitor', 'Keyboard', 'Mouse', 'Dock', 'Headset'];
        return Array.from({ length: count }, () => ({
            customer: `Customer ${String(1 + Math.floor(random() * 500)).padStart(3, '0')}`,
            product: products[Math.floor(random() * products.length)],
            week: 1 + Math.floor(random() * 52),
            amount: Math.round(20 + random() * 980)
        }));
    }
}
