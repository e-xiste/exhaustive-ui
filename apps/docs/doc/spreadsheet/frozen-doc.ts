import { Component, signal } from '@angular/core';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'frozen-doc',
    standalone: true,
    imports: [SpreadsheetModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>frozenRows</i> and <i>frozenColumns</i> keep the first rows and columns in view while the sheet scrolls. Both are two-way bindable: the <i>Freeze</i> button of the toolbar freezes the rows above and the columns before the active
                cell, or unfreezes them. Frozen panes are saved in exported .xlsx files and read from imported ones.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-spreadsheet [data]="data" [(frozenRows)]="rows" [(frozenColumns)]="columns" [rowCount]="60" [colCount]="14" scrollHeight="18rem" ariaLabel="Monthly sales" />
            <p class="mt-4 text-sm text-surface-600 dark:text-surface-300">Frozen: {{ rows() }} row(s), {{ columns() }} column(s)</p>
        </div>
        <app-code></app-code>
    `
})
export class FrozenDoc {
    rows = signal(1);

    columns = signal(1);

    data: SpreadsheetData = [
        ['Store', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Year'],
        ...Array.from({ length: 50 }, (_, i) => [`Store ${i + 1}`, ...Array.from({ length: 12 }, (_, m) => 1000 + ((i * 37 + m * 53) % 900)), `=SUM(B${i + 2}:M${i + 2})`])
    ];
}
