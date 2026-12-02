import { Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [FormsModule, DatePipe, DateRangePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                DateRangePicker is bound with <i>ngModel</i> to a <i>[start, end]</i> pair of dates, null while there is no range. The button opens two months side by side with a list of presets next to them: pick a preset, or click the first and the
                last day in the calendars. The range can also be typed in the input, such as <i>02/12/2026 – 09/12/2026</i> with the date format of the locale.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-3">
            <p-date-range-picker [(ngModel)]="range" ariaLabel="Period" />
            <span class="text-sm font-mono">Value: {{ range ? (range[0] | date: 'yyyy-MM-dd') + ' → ' + (range[1] | date: 'yyyy-MM-dd') : 'null' }}</span>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    range: Date[] | null = null;
}
