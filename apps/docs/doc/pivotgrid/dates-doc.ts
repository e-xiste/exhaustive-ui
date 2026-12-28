import { Component, signal } from '@angular/core';
import { PivotField, PivotGridLabels, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';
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
    selector: 'dates-doc',
    standalone: true,
    imports: [PivotGridModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A date field groups its records by <i>year</i>, <i>quarter</i>, <i>month</i>, <i>week</i> or <i>day</i>, given by the <i>dateGroup</i> of the layout item or of the field; the same field can be used at several levels, such as the
                quarters and their months. The dates are read by the <i>DateAdapter</i> of the application, the labels are written in the locale, and the weeks start on the first day of the week of the locale.
            </p>
            <p>Here in French, with the labels of the French translation, the quarters read "T1" and the months "janvier"; adding the date field again from the panel adds the next grouping.</p>
        </app-docsectiontext>
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" locale="fr-FR" [labels]="labels()" ariaLabel="Chiffre d'affaires par trimestre et par mois" />
        </div>
        <app-code></app-code>
    `
})
export class DatesDoc {
    data = sales();

    fields: PivotField[] = [
        { name: 'date', header: 'Date', type: 'date' },
        { name: 'category', header: 'Catégorie' },
        { name: 'revenue', header: "Chiffre d'affaires", type: 'number', format: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } }
    ];

    /** The French texts of the table, loaded with the page; an application usually sets the whole translation with provideExhaustive. */
    labels = signal<Partial<PivotGridLabels> | undefined>(undefined);

    constructor() {
        import('@exhaustive-ui/locale/fr.json').then((file) => this.labels.set(file.default.fr.pivotGrid as Partial<PivotGridLabels>));
    }

    layout = signal<PivotLayout>({
        rows: [
            { field: 'date', dateGroup: 'quarter' },
            { field: 'date', dateGroup: 'month' }
        ],
        columns: ['category'],
        values: [{ field: 'revenue' }],
        collapsed: ['2026-Q3', '2026-Q4']
    });
}
