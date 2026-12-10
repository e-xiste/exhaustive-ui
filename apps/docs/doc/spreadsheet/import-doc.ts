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
                Spreadsheet has no dependency: its formula engine, the .xlsx reader and writer and the CSV parser are part of ExhaustiveUI. The engine is also exported on its own, as <i>SpreadsheetEngine</i>, to compute formulas without a component,
                in a service, a worker or on the server.
            </p>
        </app-docsectiontext>
        <app-code [code]="engine" [hideToggleCode]="true"></app-code>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { Spreadsheet } from '@exhaustive-ui/core/spreadsheet';`
    };

    engine: Code = {
        typescript: `import { SpreadsheetEngine } from '@exhaustive-ui/core/spreadsheet';

const engine = new SpreadsheetEngine({ data: [[12400, 0.25, '=A1*(1+B1)']] });
engine.getValue('C1'); // 15500
engine.setCell('A1', 10000);
engine.getValue('C1'); // 12500, only the cells that depend on A1 are computed again`
    };
}
