import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule, type DateRangePreset, type DateRangePresetKey } from '@exhaustive-ui/core/datepicker';

@Component({
    selector: 'custompresets-doc',
    standalone: true,
    imports: [FormsModule, DatePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A custom preset has a <i>label</i> and a <i>range</i>: a pair of dates, or a function that computes them when the panel opens. Custom presets mix with the keys of the built-in ones, a <i>key</i> identifies them and
                <i>disabled</i> turns them off. The ranges are cut to <i>minDate</i> and <i>maxDate</i>, and a preset left out of them is disabled. The presets are displayed in the inline mode too, and a <i>preset</i> template customizes them.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-date-picker class="max-w-full" [(ngModel)]="range" selectionMode="range" [presets]="presets" [inline]="true" ariaLabel="Reporting period" />
        </div>
        <app-code></app-code>
    `
})
export class CustomPresetsDoc {
    range: Date[] | undefined;

    presets: (DateRangePresetKey | DateRangePreset)[] = [
        'today',
        { label: 'Next 7 days', range: () => [new Date(), this.addDays(new Date(), 6)] },
        { key: 'thisQuarter', label: 'This quarter', range: () => this.quarter(0) },
        { key: 'lastQuarter', label: 'Last quarter', range: () => this.quarter(-1) },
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
