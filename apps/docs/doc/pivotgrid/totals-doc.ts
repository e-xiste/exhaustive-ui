import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from '@exhaustive-ui/core/checkbox';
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
    selector: 'totals-doc',
    standalone: true,
    imports: [PivotGridModule, FormsModule, CheckboxModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>showRowTotals</i> adds the grand total row, <i>showColumnTotals</i> the grand total column, and <i>showSubtotals</i> the values of the group rows and a total column after the members of each column group. Collapsed groups always
                show their totals. <i>emptyCellText</i> is written in the cells without records.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap gap-4">
                <label class="flex items-center gap-2"><p-checkbox [(ngModel)]="rowTotals" [binary]="true" />Grand total row</label>
                <label class="flex items-center gap-2"><p-checkbox [(ngModel)]="columnTotals" [binary]="true" />Grand total column</label>
                <label class="flex items-center gap-2"><p-checkbox [(ngModel)]="subtotals" [binary]="true" />Subtotals</label>
            </div>
            <p-pivot-grid
                [data]="data"
                [fields]="fields"
                [(layout)]="layout"
                [showRowTotals]="rowTotals"
                [showColumnTotals]="columnTotals"
                [showSubtotals]="subtotals"
                [showFieldPanel]="false"
                emptyCellText="–"
                ariaLabel="Revenue by region, category and channel"
            />
        </div>
        <app-code></app-code>
    `
})
export class TotalsDoc {
    data = sales().filter((sale) => !(sale.region === 'Asia-Pacific' && sale.channel === 'Partners'));

    fields = FIELDS;

    rowTotals = true;

    columnTotals = true;

    subtotals = true;

    layout = signal<PivotLayout>({
        rows: ['region', 'country'],
        columns: ['category', 'channel'],
        values: [{ field: 'revenue' }]
    });
}
