import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule, type DateRangePresetKey } from '@exhaustive-ui/core/datepicker';

@Component({
    selector: 'presets-doc',
    standalone: true,
    imports: [FormsModule, DatePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                In the <i>range</i> selection mode, the <i>presets</i> input lists ranges next to the calendar, below it on small screens. The built-in presets are <i>today</i>, <i>yesterday</i>, <i>last7Days</i>, <i>last30Days</i>,
                <i>last90Days</i>, <i>thisWeek</i>, <i>lastWeek</i>, <i>monthToDate</i>, <i>thisMonth</i>, <i>lastMonth</i>, <i>yearToDate</i>, <i>thisYear</i> and <i>lastYear</i>, listed in the order of the array. They are computed from the current
                day each time the panel opens, and the weeks start on the <i>firstDayOfWeek</i> of the locale or of the input of the same name, here Monday.
            </p>
            <p>
                Picking a preset sets the value, shows its months, emits <i>onPresetSelect</i> and <i>onSelect</i> with the last day, and closes the popup as a range completed in the calendar does. The preset that matches the value is highlighted.
                The presets are ignored in the <i>single</i> and <i>multiple</i> modes. Their labels come from the <i>datePresets</i> key of the <a href="/configuration/#locale">locale</a>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-4">
            <p-date-picker [(ngModel)]="range" selectionMode="range" [presets]="presets" [firstDayOfWeek]="1" [showIcon]="true" ariaLabel="Period" />
        </div>
        <app-code></app-code>
    `
})
export class PresetsDoc {
    range: Date[] | undefined;

    presets: DateRangePresetKey[] = ['today', 'yesterday', 'thisWeek', 'lastWeek', 'last30Days', 'monthToDate', 'lastMonth', 'yearToDate', 'lastYear'];
}
