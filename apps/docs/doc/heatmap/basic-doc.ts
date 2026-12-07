import { Component } from '@angular/core';
import { HeatmapModule } from '@exhaustive-ui/core/heatmap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [HeatmapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Heatmap draws a value per cell of a matrix in pure SVG. <i>data</i> is an array of rows, in the order of <i>yLabels</i>, each an array of values in the order of <i>xLabels</i>. The cells take one of five shades of the primary color,
                from the lowest value to the highest, and the legend below the grid gives the scale. The cells fill the available width, here the visits of a website per day of the week and hour of the day.
            </p>
            <p>Hovering or focusing a cell shows its labels and value in a tooltip; <i>valueFormatter</i> adds the unit. Tab to the grid, then move between the cells with the arrow keys.</p>
        </app-docsectiontext>
        <div class="card">
            <p-heatmap [data]="visits" [xLabels]="hours" [yLabels]="days" [valueFormatter]="format" [cellHeight]="28" ariaLabel="Website visits by day and hour" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    hours = Array.from({ length: 24 }, (_, hour) => `${hour}h`);

    visits = this.days.map((_, day) =>
        this.hours.map((_, hour) => {
            const weekend = day >= 5;
            const office = hour >= 8 && hour <= 18 ? (weekend ? 30 : 90) : 0;
            const evening = hour >= 19 && hour <= 22 ? (weekend ? 70 : 45) : 0;

            return Math.round(4 + office + evening + ((day * 7 + hour * 13) % 17));
        })
    );

    format = (value: number) => `${value} visits`;
}
