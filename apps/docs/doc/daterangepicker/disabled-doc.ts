import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'disabled-doc',
    standalone: true,
    imports: [FormsModule, DateRangePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>When the <i>disabled</i> property is present, the range cannot be changed.</p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-3">
            <p-date-range-picker [(ngModel)]="range" disabled ariaLabel="Period" />
        </div>
        <app-code></app-code>
    `
})
export class DisabledDoc {
    range: Date[] | null = [new Date(new Date().getFullYear(), 0, 1), new Date(new Date().getFullYear(), 0, 31)];
}
