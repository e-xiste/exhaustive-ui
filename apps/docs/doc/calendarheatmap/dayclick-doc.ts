import { Component, signal } from '@angular/core';
import { CalendarHeatmapDatum, CalendarHeatmapDayClickEvent, CalendarHeatmapModule } from '@exhaustive-ui/core/calendarheatmap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'dayclick-doc',
    standalone: true,
    imports: [CalendarHeatmapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>dayClick</i> emits the day that is clicked, or activated with <i>Enter</i> or <i>Space</i>, with its date, value and level. A template named <i>tooltip</i> replaces the content of the tooltip, and <i>dateFormat</i> takes
                <i>Intl.DateTimeFormat</i> options for the dates of the tooltip and the accessible names. <i>steps</i> sets the number of color levels, three here.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-calendar-heatmap [data]="deploys" start="2026-07-01" end="2026-12-31" [steps]="3" [dateFormat]="dateFormat" ariaLabel="Deployments, second half of 2026" (dayClick)="onDayClick($event)">
                <ng-template #tooltip let-day>
                    <span class="font-semibold">{{ day.formattedDate }}</span>
                    <br />
                    {{ day.value === null ? 'No deployment' : day.value === 1 ? '1 deployment' : day.value + ' deployments' }}
                </ng-template>
            </p-calendar-heatmap>
            <p class="m-0" aria-live="polite">{{ selected() }}</p>
        </div>
        <app-code></app-code>
    `
})
export class DayClickDoc {
    deploys: CalendarHeatmapDatum[] = Array.from({ length: 184 }, (_, i) => ({ date: new Date(2026, 6, 1 + i), value: (i * 7) % 5 === 0 ? null : (i * 3) % 6 }));

    dateFormat: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' };

    selected = signal('Click a day, or press Enter on it.');

    onDayClick(event: CalendarHeatmapDayClickEvent) {
        const { formattedDate, value } = event.day;

        this.selected.set(value === null ? `${formattedDate}: nothing deployed.` : `${formattedDate}: ${value} deployments.`);
    }
}
