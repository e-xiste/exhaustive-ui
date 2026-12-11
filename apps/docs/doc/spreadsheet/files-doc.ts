import { Component } from '@angular/core';
import { Spreadsheet, SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'files-doc',
    standalone: true,
    imports: [SpreadsheetModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>Import</i> and <i>Export</i> buttons of the toolbar read an .xlsx or a .csv file and save the sheet as an .xlsx file named by <i>fileName</i>. The methods do the same from code: <i>exportXlsx()</i> writes the values, the
                formulas with their results, the number formats, the bold cells, the column widths and the frozen panes; <i>importXlsx(file)</i> reads them back from the first sheet of a workbook, and a formula with a function the engine does not
                know shows <i>#NAME?</i> but is kept, with its result, for the next export. <i>exportCsv()</i> and <i>importCsv(file)</i> write and read the displayed values, with <i>;</i> as separator in the languages with a decimal comma. An import
                is one step of undo.
            </p>
            <p>Reading .xlsx files uses the <i>DecompressionStream</i> of the browser. <i>toXlsxSheet()</i> returns the sheet in the format of <i>&#64;exhaustive-ui/core/xlsx</i>, to write a workbook of several sheets.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap gap-2">
                <p-button label="Export .csv" severity="secondary" size="small" (onClick)="sheet.exportCsv('expenses')" />
                <p-button label="Copy as CSV" severity="secondary" size="small" (onClick)="copyCsv(sheet)" />
            </div>
            <p-spreadsheet #sheet [data]="data" fileName="expenses" [rowCount]="10" [colCount]="5" ariaLabel="Expenses" />
        </div>
        <app-code></app-code>
    `
})
export class FilesDoc {
    data: SpreadsheetData = [
        ['Date', 'Category', 'Amount'],
        [new Date(2026, 11, 1), 'Travel', 420],
        [new Date(2026, 11, 3), 'Meals', 64.8],
        [new Date(2026, 11, 8), 'Software', 129],
        ['Total', null, '=SUM(C2:C4)']
    ];

    copyCsv(sheet: Spreadsheet) {
        navigator.clipboard?.writeText(sheet.toCsv());
    }
}
