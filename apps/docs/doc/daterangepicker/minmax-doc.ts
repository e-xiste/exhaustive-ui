import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'minmax-doc',
    standalone: true,
    imports: [FormsModule, DateRangePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>minDate</i> and <i>maxDate</i> bound the days that can be picked, typed or reached by a preset: a preset that goes past them is cut to them, and one entirely outside of them is disabled. <i>disabledDates</i> and
                <i>disabledDays</i> disable single days or days of the week. Here the range has to be in the last 90 days.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-3">
            <p-date-range-picker [(ngModel)]="range" [minDate]="minDate" [maxDate]="maxDate" [presets]="['today', 'last7Days', 'last30Days', 'thisMonth', 'lastMonth', 'thisYear']" ariaLabel="Period in the last 90 days" />
        </div>
        <app-code></app-code>
    `
})
export class MinMaxDoc {
    range: Date[] | null = null;

    maxDate = new Date();

    minDate = new Date(this.maxDate.getFullYear(), this.maxDate.getMonth(), this.maxDate.getDate() - 89);
}
