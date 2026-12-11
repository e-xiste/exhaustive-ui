import { Component } from '@angular/core';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'size-doc',
    standalone: true,
    imports: [SpreadsheetModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>size</i> sets the height of the rows: 26 pixels when <i>small</i>, 32 by default and 38 when <i>large</i>. <i>showToolbar</i>, <i>showFormulaBar</i>, <i>showStatusBar</i>, <i>showHeaders</i> and <i>showGridlines</i> hide the parts
                a compact sheet does not need, and <i>scrollHeight</i> limits the height of the grid.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <p-spreadsheet [data]="data" size="small" [showToolbar]="false" [showStatusBar]="false" [rowCount]="5" [colCount]="6" ariaLabel="Small sheet" />
            <p-spreadsheet [data]="data" size="large" [showFormulaBar]="false" [showGridlines]="false" [rowCount]="5" [colCount]="6" ariaLabel="Large sheet" />
        </div>
        <app-code></app-code>
    `
})
export class SizeDoc {
    data: SpreadsheetData = [
        ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        [7.5, 8, 6.5, 8, 7],
        ['=A2*42', '=B2*42', '=C2*42', '=D2*42', '=E2*42']
    ];
}
