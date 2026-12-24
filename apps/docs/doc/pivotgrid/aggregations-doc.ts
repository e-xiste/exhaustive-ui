import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    selector: 'aggregations-doc',
    standalone: true,
    imports: [PivotGridModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>aggregate</i> of a value is <i>sum</i> (the default), <i>avg</i>, <i>count</i>, <i>distinctCount</i>, <i>min</i>, <i>max</i>, or a function that receives the values of the cell and its records and returns a number. The sums are
                compensated, so that thousands of decimal amounts add up to the cent, and the records without a value are left out, except by <i>count</i>.
            </p>
            <p>
                A custom aggregate gives what the built-in ones cannot: here the average price, the revenue divided by the units of the same records, is right in every subtotal, where an average of averages would not be. The aggregation select of the
                field panel changes the built-in aggregates.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" ariaLabel="Average price by category" />
        </div>
        <app-code></app-code>
    `
})
export class AggregationsDoc {
    data = sales();

    fields = FIELDS;

    /** Revenue divided by units over the records of the cell. */
    averagePrice = (values: unknown[], records: Sale[]) => {
        const revenue = records.reduce((sum, record) => sum + record.revenue, 0);
        const units = records.reduce((sum, record) => sum + record.units, 0);
        return units ? revenue / units : null;
    };

    layout = signal<PivotLayout>({
        rows: ['category', 'region'],
        columns: ['channel'],
        values: [
            { field: 'units', aggregate: 'sum', header: 'Units sold' },
            { field: 'revenue', aggregate: this.averagePrice, header: 'Average price', format: { style: 'currency', currency: 'USD' } }
        ],
        collapsed: ['Software', 'Services']
    });
}
