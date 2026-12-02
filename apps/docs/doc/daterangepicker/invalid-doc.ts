import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'invalid-doc',
    standalone: true,
    imports: [FormsModule, DateRangePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The invalid state is applied using the <i>invalid</i> property to indicate failed validation, here while there is no range.</p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-4">
            <p-date-range-picker [(ngModel)]="range1" [invalid]="!range1" ariaLabel="Period" />
            <p-date-range-picker [(ngModel)]="range2" [invalid]="!range2" variant="filled" ariaLabel="Period, filled" />
        </div>
        <app-code></app-code>
    `
})
export class InvalidDoc {
    range1: Date[] | null = null;

    range2: Date[] | null = null;
}
