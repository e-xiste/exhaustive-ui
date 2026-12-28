import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'import-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                PivotGrid has no dependency: its aggregation engine and the Excel writer are part of ExhaustiveUI. The engine is also exported on its own, as <i>computePivot</i>, a pure function that groups the records by the fields of the rows and
                the columns and aggregates every row group by every column group, totals included, in a service, a worker or on the server. Its result gives the value, the count and the records of any cell.
            </p>
        </app-docsectiontext>
        <app-code [code]="engine" [hideToggleCode]="true"></app-code>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { PivotGrid } from '@exhaustive-ui/core/pivotgrid';`
    };

    engine: Code = {
        typescript: `import { computePivot, pivotNodeOf } from '@exhaustive-ui/core/pivotgrid';

const sales = [
    { region: 'Europe', quarter: 1, revenue: 1200 },
    { region: 'Europe', quarter: 2, revenue: 900 },
    { region: 'Americas', quarter: 1, revenue: 1500 }
];
const result = computePivot(sales, undefined, { rows: ['region'], columns: ['quarter'], values: [{ field: 'revenue', aggregate: 'sum' }] });
const europe = pivotNodeOf(result.rows, ['Europe']);
const q1 = pivotNodeOf(result.columns, ['1']);
result.value(europe, q1, 0); // 1200
result.value(europe, 0, 0); // 2100: node 0 is the grand total
result.value(0, 0, 0); // 3600
result.records(europe, 0); // the 2 records of Europe`
    };
}
