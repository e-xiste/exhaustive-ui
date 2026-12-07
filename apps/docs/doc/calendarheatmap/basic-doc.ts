import { Component } from '@angular/core';
import { CalendarHeatmapDatum, CalendarHeatmapModule } from '@exhaustive-ui/core/calendarheatmap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [CalendarHeatmapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                CalendarHeatmap draws a value per day in columns of weeks, like a contribution graph. <i>data</i> is a list of <i>{{ '{' }} date, value {{ '}' }}</i
                >, whose dates are <i>Date</i> objects or <i>YYYY-MM-DD</i> strings read as local days; values on the same day are added up. <i>year</i> shows a whole year, the days take five shades of the primary color from less to more, and a day
                without data stays neutral.
            </p>
            <p>
                The squares shrink to fit the available width, then the calendar scrolls. Hovering or focusing a day shows its date, formatted for the locale, and its value; <i>valueFormatter</i> adds the unit. Tab to the calendar, then move between
                the days with the arrow keys.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-calendar-heatmap [data]="contributions" [year]="2026" [valueFormatter]="format" ariaLabel="Contributions in 2026" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    contributions: CalendarHeatmapDatum[] = Array.from({ length: 365 }, (_, i) => {
        const date = new Date(2026, 0, 1 + i);
        const weekend = date.getDay() === 0 || date.getDay() === 6;
        const wave = Math.round(4 + 4 * Math.sin(i / 9) + ((i * 37) % 11) / 2);

        return { date, value: weekend && i % 3 ? 0 : Math.max(0, wave) };
    }).filter((_, i) => i % 13 !== 5);

    format = (value: number) => (value === 1 ? '1 contribution' : `${value} contributions`);
}
