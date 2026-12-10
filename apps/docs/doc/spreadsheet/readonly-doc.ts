import { Component } from '@angular/core';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'readonly-doc',
    standalone: true,
    imports: [SpreadsheetModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A <i>readonly</i> sheet can be navigated, selected, copied and exported, but not changed: the grid has <i>aria-readonly</i>. A <i>disabled</i> sheet leaves the tab order and ignores the keyboard and the mouse. Single columns are made
                read-only with the <i>readonly</i> property of the column.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <p-spreadsheet [data]="data" readonly [rowCount]="4" [colCount]="4" ariaLabel="Read-only sheet" />
            <p-spreadsheet [data]="data" disabled [rowCount]="4" [colCount]="4" ariaLabel="Disabled sheet" />
        </div>
        <app-code></app-code>
    `
})
export class ReadonlyDoc {
    data: SpreadsheetData = [
        ['Plan', 'Seats', 'Price', 'Total'],
        ['Team', 12, 19, '=B2*C2'],
        ['Business', 40, 39, '=B3*C3']
    ];
}
