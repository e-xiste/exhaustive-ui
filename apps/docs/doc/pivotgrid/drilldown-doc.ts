import { Component, signal } from '@angular/core';
import { PivotDrillDownEvent, PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';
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
    selector: 'drilldown-doc',
    standalone: true,
    imports: [PivotGridModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Double click a value cell, press Enter on it, or use "Show records" in the status bar or the context menu to open a dialog with the records behind it. <i>drillDown</i> is emitted first with the paths of the cell, its value and its
                records: call <i>preventDefault()</i> to show them your own way, as this example does with a list under the table. <i>cellClick</i> and <i>cellSelect</i> report the clicks and the selection, and
                <i>getRecords(rowPath, columnPath)</i> returns the records of any cell.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" (drillDown)="onDrillDown($event)" ariaLabel="Revenue by region and channel" />
            @if (details(); as d) {
                <p class="m-0">{{ d }}</p>
            }
        </div>
        <app-code></app-code>
    `
})
export class DrillDownDoc {
    data = sales();

    fields = FIELDS;

    details = signal('');

    layout = signal<PivotLayout>({
        rows: ['region'],
        columns: ['channel'],
        values: [{ field: 'revenue' }]
    });

    onDrillDown(event: PivotDrillDownEvent<Sale>) {
        event.preventDefault();
        const where = [...event.rowLabels, ...event.columnLabels].join(', ') || 'All sales';
        const countries = [...new Set(event.records.map((record) => record.country))].join(', ');
        this.details.set(`${where}: ${event.records.length} records from ${countries}`);
    }
}
