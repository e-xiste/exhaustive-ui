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
    selector: 'state-doc',
    standalone: true,
    imports: [PivotGridModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The layout is plain data that can be saved and restored: the fields of the rows, the columns and the values, the filters, the sort, the collapsed groups and the Show as mode. Change the view, save it, change it again, then restore it.
                Custom aggregates and formats are functions: keep them in the code and save their name.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex gap-2">
                <p-button label="Save" icon="pi pi-save" severity="secondary" size="small" (onClick)="save()" />
                <p-button label="Restore" icon="pi pi-undo" severity="secondary" size="small" [disabled]="!saved()" (onClick)="restore()" />
            </div>
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" ariaLabel="Sales with a saved layout" />
        </div>
        <app-code></app-code>
    `
})
export class StateDoc {
    data = sales();

    fields = FIELDS;

    saved = signal<string | null>(null);

    layout = signal<PivotLayout>({
        rows: ['region'],
        columns: ['quarter'],
        values: [{ field: 'revenue' }]
    });

    save() {
        // localStorage.setItem('sales-view', JSON.stringify(this.layout()));
        this.saved.set(JSON.stringify(this.layout()));
    }

    restore() {
        const saved = this.saved();
        if (saved) this.layout.set(JSON.parse(saved));
    }
}
