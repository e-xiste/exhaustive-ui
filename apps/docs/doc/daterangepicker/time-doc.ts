import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'time-doc',
    standalone: true,
    imports: [FormsModule, DateRangePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>showTime</i>, the calendars have a time picker for the date picked last and the input shows the times; the panel then stays open after the second date so that the times can be changed. A preset ends at 23:59.
                <i>hourFormat</i> switches to a 12 hour clock.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-3">
            <p-date-range-picker [(ngModel)]="range" showTime ariaLabel="Period with times" />
        </div>
        <app-code></app-code>
    `
})
export class TimeDoc {
    range: Date[] | null = null;
}
