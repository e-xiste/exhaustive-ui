import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'inline-doc',
    standalone: true,
    imports: [FormsModule, DateRangePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>With <i>inline</i>, the presets and the calendars are displayed in the page, without an input.</p>
        </app-docsectiontext>
        <div class="card flex justify-center overflow-x-auto">
            <p-date-range-picker [(ngModel)]="range" inline ariaLabel="Period" />
        </div>
        <app-code></app-code>
    `
})
export class InlineDoc {
    range: Date[] | null = null;
}
