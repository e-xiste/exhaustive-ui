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
    selector: 'fields-doc',
    standalone: true,
    imports: [PivotGridModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A field has a <i>name</i>, the key of the records, and optionally a <i>header</i>, a <i>type</i> (<i>string</i>, <i>number</i>, <i>date</i> or <i>boolean</i>, read from the data when absent), a <i>format</i> (number or date options of
                <i>Intl</i>, or a function), a <i>sort</i> comparer for the order of its members, a default <i>dateGroup</i>, and <i>hidden</i> to keep it out of the panel. Here the regions keep their business order and the quarters read "Q1" to
                "Q4".
            </p>
            <p>
                The layout is plain data: an item of <i>rows</i> or <i>columns</i> is a field name or an object with <i>field</i>, <i>dateGroup</i> and <i>header</i>; <i>collapsed</i> and <i>collapsedColumns</i> list the groups that are collapsed by
                their path, such as <i>Americas</i>. Here the columns nest the channels in the categories, and the subtotal column of each category follows its channels.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" [showFieldPanel]="false" ariaLabel="Revenue by country, category and channel" />
        </div>
        <app-code></app-code>
    `
})
export class FieldsDoc {
    data = sales();

    fields = FIELDS;

    layout = signal<PivotLayout>({
        rows: ['region', 'country'],
        columns: ['category', 'channel'],
        values: [{ field: 'revenue' }],
        collapsed: ['Americas', 'Asia-Pacific']
    });
}
