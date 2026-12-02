import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'table-doc',
    standalone: true,
    imports: [RouterModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>p-table</i> has an <i>exportExcel(options)</i> method built on this utility: it exports the visible and exportable columns, with the filters, the sort order and <i>exportFunction</i> applied, to a file named after
                <i>exportFilename</i>. See <a routerLink="/table" fragment="export-excel">Table, Export to Excel</a>.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class TableDoc {
    code: Code = {
        html: `<p-button label="Export to Excel" (onClick)="dt.exportExcel({ sheetName: 'Products', columns: { price: { type: 'currency' } } })" />`
    };
}
