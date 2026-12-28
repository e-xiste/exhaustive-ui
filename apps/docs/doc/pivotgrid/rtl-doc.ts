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
    selector: 'rtl-doc',
    standalone: true,
    imports: [PivotGridModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                In a right-to-left page the field panel and the row headers are on the right, the columns run from right to left, the chevrons are mirrored, and the left and right arrow keys swap, so that the left arrow expands a group and the right
                arrow collapses it. The numbers are formatted in the locale, here Arabic, the texts come from the Arabic translation of <i>&#64;exhaustive-ui/locale</i> given to <i>labels</i>, and the Excel export writes a right-to-left sheet.
            </p>
        </app-docsectiontext>
        <div class="card" dir="rtl">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" locale="ar" [labels]="labels()" [heatmap]="true" ariaLabel="الإيرادات حسب الفئة والربع" />
        </div>
        <app-code></app-code>
    `
})
export class RtlDoc {
    /** The Arabic texts of the table, loaded with the page; an application usually sets the whole translation with provideExhaustive. */
    labels = signal<Partial<PivotGridLabels> | undefined>(undefined);

    constructor() {
        import('@exhaustive-ui/locale/ar.json').then((file) => this.labels.set(file.default.ar.pivotGrid as Partial<PivotGridLabels>));
    }

    private names: Record<string, string> = { Hardware: 'الأجهزة', Software: 'البرمجيات', Services: 'الخدمات', Online: 'عبر الإنترنت', Partners: 'الشركاء' };

    data = sales().map((sale) => ({ ...sale, category: this.names[sale.category], channel: this.names[sale.channel] }));

    fields: PivotField[] = [
        { name: 'category', header: 'الفئة' },
        { name: 'channel', header: 'القناة' },
        { name: 'quarter', header: 'الربع', type: 'number', format: (quarter) => `الربع ${quarter}` },
        { name: 'revenue', header: 'الإيرادات', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } }
    ];

    layout = signal<PivotLayout>({
        rows: ['category', 'channel'],
        columns: ['quarter'],
        values: [{ field: 'revenue' }]
    });
}
