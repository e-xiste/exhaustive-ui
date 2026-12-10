import { Component } from '@angular/core';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'clipboard-doc',
    standalone: true,
    imports: [SpreadsheetModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>Ctrl+C</i>, <i>Ctrl+X</i> and <i>Ctrl+V</i> copy, cut and paste ranges. A copy puts tab separated values and an HTML table on the clipboard, so it pastes as a table in Excel, Google Sheets, Numbers and documents; a paste reads tab
                separated values and HTML tables, with numbers, percentages and dates read in the locale. Inside the sheet, a paste keeps the formulas, with their relative references moved, and the formats; a cut and paste moves the cells and updates
                the formulas that refer to them. A paste is one step of undo, and a range copied into a larger selection fills it.
            </p>
            <p>
                Drag the fill handle at the corner of the selection to repeat it, or continue a series of numbers such as 1, 2. <i>Ctrl+D</i> fills down and <i>Ctrl+R</i> fills right. The context menu, opened with a right click, <i>Shift+F10</i> or
                the context menu key, also cuts, copies, pastes, inserts and deletes rows and columns, clears, formats and resizes.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-spreadsheet [data]="data" [rowCount]="12" [colCount]="6" ariaLabel="Clipboard and fill" />
        </div>
        <app-code></app-code>
    `
})
export class ClipboardDoc {
    data: SpreadsheetData = [
        ['Week', 'Visits', 'Signups', 'Rate'],
        [1, 1200, 36, '=C2/B2'],
        [2, 1350, 41],
        [3, 1500, 52],
        [4, 1720, 49]
    ];
}
