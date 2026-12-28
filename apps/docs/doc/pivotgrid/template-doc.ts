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
    selector: 'template-doc',
    standalone: true,
    imports: [PivotGridModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>cell</i> template renders the value cells, with the formatted text as <i>$implicit</i>, the <i>value</i> shown, the <i>rawValue</i>, the <i>rowPath</i>, the <i>columnPath</i>, the <i>valueIndex</i> and <i>total</i>. The
                <i>rowHeader</i> and <i>columnHeader</i> templates render the headers, and <i>toolbarStart</i> and <i>toolbarEnd</i> add content to the toolbar. The accessible name of a cell still gives its row, its column, its value field and its
                text.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" ariaLabel="Revenue against the target">
                <ng-template #toolbarStart>
                    <strong class="px-2">Target: {{ target.toLocaleString('en-US') }} per cell</strong>
                </ng-template>
                <ng-template #cell let-text let-value="value" let-total="total">
                    <span [style.font-weight]="total ? 600 : null">{{ text }}</span>
                    @if (!total && value !== null) {
                        <i
                            [class]="value >= target ? 'pi pi-arrow-up' : 'pi pi-arrow-down'"
                            [style.color]="value >= target ? 'var(--p-primary-color)' : 'var(--p-text-muted-color)'"
                            style="font-size: 0.75rem; margin-inline-start: 0.375rem"
                            aria-hidden="true"
                        ></i>
                    }
                </ng-template>
            </p-pivot-grid>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    data = sales();

    fields = FIELDS;

    target = 60000;

    layout = signal<PivotLayout>({
        rows: ['region', 'country'],
        columns: ['quarter'],
        values: [{ field: 'revenue' }],
        collapsed: ['Americas', 'Asia-Pacific']
    });
}
