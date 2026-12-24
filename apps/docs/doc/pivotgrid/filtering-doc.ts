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
    selector: 'filtering-doc',
    standalone: true,
    imports: [PivotGridModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The filter button of a field in the panel opens a dialog with the list of its values, a search, and a condition on their labels. A filtered field is marked, and the totals only count the records that remain.</p>
            <p>
                <i>layout.filters</i> holds the filters by field: <i>include</i> or <i>exclude</i> list the values, <i>label</i> is a condition on the labels as the grid shows them (a month under its year reads <i>January</i>), <i>value</i> keeps the
                members whose total meets a condition (<i>greaterThan</i>, <i>between</i>…) and <i>top</i> keeps the first or last members by total. Filters apply in the order of the rows, then of the columns, then of the other fields by name, each
                over the records the ones before it left.
            </p>
            <p>
                A filter can apply to a field that is not in the rows or the columns: here the Partners channel is left out, and only the five countries with the largest revenue remain. Such a filter shows on its field in the list of available
                fields, where its button changes or clears it. Removing a field from the rows or columns, or grouping a date another way, drops its filter.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" ariaLabel="Top five countries, online sales" />
        </div>
        <app-code></app-code>
    `
})
export class FilteringDoc {
    data = sales();

    fields = FIELDS;

    layout = signal<PivotLayout>({
        rows: ['country'],
        columns: ['category'],
        values: [{ field: 'revenue' }],
        filters: {
            channel: { exclude: ['Partners'] },
            country: { top: { count: 5, direction: 'top' } }
        }
    });
}
