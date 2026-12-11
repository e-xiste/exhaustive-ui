import { Component } from '@angular/core';
import { SpreadsheetColumn, SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'rtl-doc',
    standalone: true,
    imports: [SpreadsheetModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                In a right-to-left page the columns start on the right, the frozen columns stick to the right edge, and the left and right arrows swap so that the right arrow moves to the previous column on screen, as in Excel. Exported workbooks
                open from right to left. Formulas keep their Latin function names and references, and digits typed in Arabic-Indic or Persian are read as numbers.
            </p>
        </app-docsectiontext>
        <div class="card" dir="rtl">
            <p-spreadsheet [data]="data" [columns]="columns" locale="ar" [frozenColumns]="1" [rowCount]="6" [colCount]="5" ariaLabel="ميزانية" />
        </div>
        <app-code></app-code>
    `
})
export class RtlDoc {
    columns: SpreadsheetColumn[] = [
        { header: 'البند', width: 140 },
        { header: 'المبلغ', type: 'currency', currency: 'SAR', width: 130 },
        { header: 'النسبة', type: 'percent' }
    ];

    data: SpreadsheetData = [
        ['الإيجار', 4500, '=B1/B4'],
        ['الرواتب', 12000, '=B2/B4'],
        ['التسويق', 2500, '=B3/B4'],
        ['المجموع', '=SUM(B1:B3)', '=SUM(C1:C3)']
    ];
}
