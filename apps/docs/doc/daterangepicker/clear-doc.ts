import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'clear-doc',
    standalone: true,
    imports: [FormsModule, DateRangePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>With <i>showClear</i>, a button clears the range when there is one. Emptying the input does the same.</p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-3">
            <p-date-range-picker [(ngModel)]="range" showClear ariaLabel="Period" />
        </div>
        <app-code></app-code>
    `
})
export class ClearDoc {
    range: Date[] | null = [new Date(new Date().getFullYear(), new Date().getMonth(), 1), new Date()];
}
