import { Component, signal } from '@angular/core';
import { SpreadsheetColumn, SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [SpreadsheetModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The value of the sheet is a matrix of cells, bound with <i>[(data)]</i>: numbers, texts, booleans, dates, and formulas written as texts that start with <i>=</i>. <i>columns</i> gives the columns a caption, a width and a type. Click a
                cell or move with the arrows, type to replace it, press <i>Enter</i> or <i>F2</i> to edit it. Typing <i>=</i> starts a formula: the functions are suggested as you type, and the arrows or a click insert the reference of a cell. The
                status bar shows the sum, the average and the count of the selected numbers.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-spreadsheet [(data)]="data" [columns]="columns" [rowCount]="12" [colCount]="8" fileName="marketing-budget" ariaLabel="Marketing budget">
                <ng-template #cell let-value>
                    <span [class]="value === 'Over target' ? 'font-medium text-orange-700 dark:text-orange-300' : 'text-surface-600 dark:text-surface-300'">{{ value }}</span>
                </ng-template>
            </p-spreadsheet>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    columns: SpreadsheetColumn[] = [
        { header: 'Channel', width: 168 },
        { header: 'Q1', type: 'currency', currency: 'USD' },
        { header: 'Q2', type: 'currency', currency: 'USD' },
        { header: 'Q3', type: 'currency', currency: 'USD' },
        { header: 'Total', type: 'currency', currency: 'USD', width: 120 },
        { header: 'Target', type: 'currency', currency: 'USD', width: 120 },
        { header: 'Status', width: 120, template: true }
    ];

    data = signal<SpreadsheetData>([
        ['Search', 12400, 13100, 14800, '=SUM(B1:D1)', 38000, '=IF(E1>F1,"Over target","On track")'],
        ['Social', 8000, 9200, 8700, '=SUM(B2:D2)', 27000, '=IF(E2>F2,"Over target","On track")'],
        ['Email', 2500, 2300, 2900, '=SUM(B3:D3)', 9000, '=IF(E3>F3,"Over target","On track")'],
        ['Events', 6000, 0, 11000, '=SUM(B4:D4)', 15000, '=IF(E4>F4,"Over target","On track")'],
        ['Total', '=SUM(B1:B4)', '=SUM(C1:C4)', '=SUM(D1:D4)', '=SUM(E1:E4)', '=SUM(F1:F4)', '=IF(E5>F5,"Over target","On track")']
    ]);
}
