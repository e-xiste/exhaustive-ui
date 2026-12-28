import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { PivotGridModule, PivotLayout, pivotSourceFromCells } from '@exhaustive-ui/core/pivotgrid';

/** Cells pasted from a sheet: a header row, then one row per sale. */
const CELLS: (string | number | null)[][] = [
    ['Region', 'Product', 'Quarter', 'Revenue'],
    ['North', 'Tea', 'Q1', 12400],
    ['North', 'Coffee', 'Q1', 8300],
    ['South', 'Tea', 'Q1', 6100],
    ['South', 'Coffee', 'Q1', 9900],
    ['North', 'Tea', 'Q2', 13800],
    ['North', 'Coffee', 'Q2', 7600],
    ['South', 'Tea', 'Q2', 6900],
    ['South', 'Coffee', 'Q2', 11200],
    [null, null, null, null],
    ['East', 'Tea', 'Q2', 4300]
];

@Component({
    selector: 'sources-doc',
    standalone: true,
    imports: [PivotGridModule, RouterModule, AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                A <a routerLink="/table" fragment="pivot">Table</a> gives its rows with <i>toPivotSource()</i>, as filtered and sorted, and a <a routerLink="/spreadsheet" fragment="pivot-table">Spreadsheet</a> gives a range with
                <i>toPivotSource()</i> or the "Summarize in a pivot table" item of its context menu: both return <i>data</i> and <i>fields</i> to bind here, with the headers of the columns and a type read from the values. Neither loads the PivotGrid.
            </p>
            <p>
                For other sources, <i>pivotSourceFromRows(rows, columns?)</i> converts records, reading nested fields such as <i>customer.name</i>, and <i>pivotSourceFromCells(cells)</i> converts rows of cells whose first row holds the headers, as
                here: duplicate headers are numbered, empty rows are skipped, and a field is a number, a date or a boolean only when all its values are. <i>toCells()</i> goes the other way and gives the pivot as shown, as rows of cells.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-pivot-grid [data]="source.data" [fields]="source.fields" [(layout)]="layout" [showFieldPanel]="false" ariaLabel="Revenue by region and quarter" />
        </div>
        <app-code></app-code>
    `
})
export class SourcesDoc {
    source = pivotSourceFromCells(CELLS, { formats: [undefined, undefined, undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }] });

    layout = signal<PivotLayout>({ rows: ['region', 'product'], columns: ['quarter'], values: [{ field: 'revenue' }] });
}
