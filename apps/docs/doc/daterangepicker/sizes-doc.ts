import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'sizes-doc',
    standalone: true,
    imports: [FormsModule, DateRangePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>DateRangePicker provides <i>small</i> and <i>large</i> sizes as alternatives to the base.</p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-3">
            <p-date-range-picker [(ngModel)]="range1" size="small" placeholder="Small" ariaLabel="Small" />
            <p-date-range-picker [(ngModel)]="range2" placeholder="Normal" ariaLabel="Normal" />
            <p-date-range-picker [(ngModel)]="range3" size="large" placeholder="Large" ariaLabel="Large" />
        </div>
        <app-code></app-code>
    `
})
export class SizesDoc {
    range1: Date[] | null = null;

    range2: Date[] | null = null;

    range3: Date[] | null = null;
}
