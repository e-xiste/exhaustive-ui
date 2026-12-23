import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';
import { ButtonModule } from '@exhaustive-ui/core/button';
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
    selector: 'export-doc',
    standalone: true,
    imports: [PivotGridModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The Export button of the toolbar, and <i>exportXlsx(fileName)</i>, download the table as shown in an Excel workbook: the column header with its merged cells, the row headers indented by level, the totals in bold, the number formats of
                the values (currencies and percentages included), the header and the row headers frozen, and the sheet mirrored in a right-to-left page. Collapsed groups are written collapsed;
                <i>exportXlsx(fileName, &#123; expandAll: true &#125;)</i> writes every group expanded. <i>toXlsxSheet()</i> returns the sheet for a workbook of your own.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex gap-2">
                <p-button label="As shown" icon="pi pi-file-excel" severity="secondary" size="small" (onClick)="pivot.exportXlsx('sales')" />
                <p-button label="All groups expanded" icon="pi pi-file-excel" severity="secondary" size="small" (onClick)="pivot.exportXlsx('sales-expanded', { expandAll: true })" />
            </div>
            <p-pivot-grid #pivot [data]="data" [fields]="fields" [(layout)]="layout" [showFieldPanel]="false" fileName="sales" ariaLabel="Revenue by region, category and channel" />
        </div>
        <app-code></app-code>
    `
})
export class ExportDoc {
    data = sales();

    fields = FIELDS;

    layout = signal<PivotLayout>({
        rows: ['region', 'country'],
        columns: ['category', 'channel'],
        values: [{ field: 'revenue' }],
        collapsed: ['Asia-Pacific']
    });
}
