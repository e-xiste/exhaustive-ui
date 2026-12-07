import { Component } from '@angular/core';
import { CalendarHeatmapDatum, CalendarHeatmapModule } from '@exhaustive-ui/core/calendarheatmap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'range-doc',
    standalone: true,
    imports: [CalendarHeatmapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>start</i> and <i>end</i> show a custom range of days, here the first quarter of 2026. Without <i>year</i>, <i>start</i> and <i>end</i>, the calendar shows the 52 weeks up to today. <i>firstDayOfWeek</i> starts the weeks on another
                day, Monday here, and defaults to the <i>firstDayOfWeek</i> of the translation, which also gives the names of the months and days.
            </p>
            <p><i>cellSize</i> sets the largest size of the squares and <i>cellGap</i> the space between them; <i>dayLabels</i> shows <i>all</i> the days of the week, every other one by default, or <i>none</i>.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-calendar-heatmap [data]="workouts" start="2026-01-01" end="2026-03-31" [firstDayOfWeek]="1" dayLabels="all" [cellSize]="22" [cellGap]="4" [valueFormatter]="minutes" ariaLabel="Workout minutes, first quarter of 2026" />
        </div>
        <app-code></app-code>
    `
})
export class RangeDoc {
    workouts: CalendarHeatmapDatum[] = Array.from({ length: 90 }, (_, i) => ({ date: new Date(2026, 0, 1 + i), value: i % 7 === 3 || i % 7 === 6 ? 0 : 20 + ((i * 29) % 50) }));

    minutes = (value: number) => `${value} min`;
}
