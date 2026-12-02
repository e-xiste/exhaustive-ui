import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule, type DateRangePreset, type DateRangePresetKey } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'custompresets-doc',
    standalone: true,
    imports: [FormsModule, DateRangePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A custom preset has a <i>label</i> and a <i>range</i>: a pair of dates, or a function that computes them when the list opens and when the preset is picked. Custom presets mix with the keys of the built-in ones, in the order of the
                array, and <i>showCustomPreset</i> removes the <i>Custom range</i> item.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-3">
            <p-date-range-picker [(ngModel)]="range" [presets]="presets" [showCustomPreset]="false" ariaLabel="Reporting period" />
        </div>
        <app-code></app-code>
    `
})
export class CustomPresetsDoc {
    range: Date[] | null = null;

    presets: (DateRangePresetKey | DateRangePreset)[] = [
        'today',
        { label: 'Next 7 days', range: () => [new Date(), this.addDays(new Date(), 6)] },
        { label: 'This quarter', range: () => this.quarter(0) },
        { label: 'Last quarter', range: () => this.quarter(-1) },
        'thisYear'
    ];

    addDays(date: Date, days: number): Date {
        return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
    }

    quarter(offset: number): [Date, Date] {
        const today = new Date();
        const first = Math.floor(today.getMonth() / 3) * 3 + offset * 3;
        return [new Date(today.getFullYear(), first, 1), new Date(today.getFullYear(), first + 3, 0)];
    }
}
