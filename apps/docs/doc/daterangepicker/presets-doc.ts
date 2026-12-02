import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule, type DateRangePresetKey } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'presets-doc',
    standalone: true,
    imports: [FormsModule, DateRangePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>presets</i> input chooses the built-in presets and their order: <i>today</i>, <i>yesterday</i>, <i>last7Days</i>, <i>last30Days</i>, <i>last90Days</i>, <i>thisWeek</i>, <i>lastWeek</i>, <i>monthToDate</i>, <i>thisMonth</i>,
                <i>lastMonth</i>, <i>yearToDate</i>, <i>thisYear</i> and <i>lastYear</i>. They are computed from the current day each time the panel opens, and the weeks start on the <i>firstDayOfWeek</i> of the locale, or of the input of the same
                name, here Monday. The preset that matches the range is highlighted, and the <i>Custom range</i> item when none does; an empty array hides the list.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-3">
            <p-date-range-picker [(ngModel)]="range" [presets]="presets" [firstDayOfWeek]="1" ariaLabel="Period" />
        </div>
        <app-code></app-code>
    `
})
export class PresetsDoc {
    range: Date[] | null = null;

    presets: DateRangePresetKey[] = ['today', 'yesterday', 'thisWeek', 'lastWeek', 'last30Days', 'monthToDate', 'lastMonth', 'yearToDate', 'lastYear'];
}
