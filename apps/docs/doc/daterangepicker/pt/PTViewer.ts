import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule } from '@exhaustive-ui/core/daterangepicker';

@Component({
    selector: 'daterangepicker-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, FormsModule, DateRangePickerModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-date-range-picker [(ngModel)]="range" inline ariaLabel="Period" />
        </app-docptviewer>
    `
})
export class PTViewer {
    range: Date[] | null = null;

    docs = [{ data: getPTOptions('DateRangePicker'), key: 'DateRangePicker' }];
}
