import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'months-doc',
    standalone: true,
    imports: [FormsModule, DateRangePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Two months are displayed side by side by default, the end of the range on the last one. <i>numberOfMonths</i> changes the number of months; on screens narrower than 768px, a single month is displayed and the presets move below the
                calendar.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-3">
            <p-date-range-picker [(ngModel)]="range1" [numberOfMonths]="1" ariaLabel="Period, one month" />
            <p-date-range-picker [(ngModel)]="range2" [numberOfMonths]="3" ariaLabel="Period, three months" />
        </div>
        <app-code></app-code>
    `
})
export class MonthsDoc {
    range1: Date[] | null = null;

    range2: Date[] | null = null;
}
