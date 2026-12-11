import { Component, signal } from '@angular/core';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'largedata-doc',
    standalone: true,
    imports: [SpreadsheetModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Rows and columns are both virtualized: only the visible cells and a few around them are in the page, so a sheet of 100,000 rows and 50 columns opens and scrolls as fast as a small one. The active cell is followed with
                <i>aria-activedescendant</i> and <i>aria-rowcount</i>, <i>aria-colcount</i>, <i>aria-rowindex</i> and <i>aria-colindex</i> give screen readers the real size and position. <i>Ctrl</i> with an arrow jumps to the edge of the data.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-button [label]="data() ? 'Loaded: 5,000,000 cells' : 'Load 100,000 rows'" [disabled]="!!data()" severity="secondary" size="small" class="self-start" (onClick)="load()" />
            @if (data(); as rows) {
                <p-spreadsheet [data]="rows" [frozenRows]="1" [frozenColumns]="1" scrollHeight="24rem" ariaLabel="Large sheet" />
            }
        </div>
        <app-code></app-code>
    `
})
export class LargeDataDoc {
    data = signal<SpreadsheetData | null>(null);

    load() {
        const rows: SpreadsheetData = [['Id', ...Array.from({ length: 48 }, (_, c) => `Metric ${c + 1}`), 'Total']];
        for (let r = 1; r < 100_000; r++) {
            const row: (number | string)[] = [r];
            for (let c = 1; c < 49; c++) row.push((r * 31 + c * 17) % 1000);
            row.push(`=SUM(B${r + 1}:AW${r + 1})`);
            rows.push(row);
        }
        this.data.set(rows);
    }
}
