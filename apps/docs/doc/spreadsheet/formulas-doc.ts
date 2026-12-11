import { Component } from '@angular/core';
import { functionSignature, SPREADSHEET_DEFAULT_LABELS, SpreadsheetData, SpreadsheetEngine, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'formulas-doc',
    standalone: true,
    imports: [SpreadsheetModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Formulas follow Excel: references such as <i>A1</i>, <i>$A$1</i>, <i>B2:D5</i>, <i>A:A</i> and <i>3:3</i>, the operators <i>+ - * / ^ &amp;</i>, the comparisons, percentages such as <i>15%</i>, and the error values <i>#DIV/0!</i>,
                <i>#REF!</i>, <i>#NAME?</i>, <i>#VALUE!</i>, <i>#N/A</i> and <i>#NUM!</i>. A circular reference shows <i>#CIRC!</i> and a formula that can not be read shows <i>#ERROR!</i>. The engine keeps a dependency graph and computes again only
                the cells that depend on a change, so a change that 10,000 formulas depend on takes a few milliseconds.
            </p>
            <p>
                While a formula is edited, each reference is outlined in the sheet with its own color, the function at the caret shows its parameters, and <i>F4</i> cycles the reference at the caret through <i>A1</i>, <i>$A$1</i>, <i>A$1</i> and
                <i>$A1</i>. Copying, pasting, filling and inserting or deleting rows and columns move the relative references as Excel does.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-spreadsheet [data]="data" [rowCount]="10" [colCount]="6" ariaLabel="Formulas" />
        </div>
        <app-code></app-code>
        <app-docsectiontext>
            <p>The built-in functions:</p>
        </app-docsectiontext>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Function</th>
                        <th>Category</th>
                        <th>Description</th>
                    </tr>
                </thead>
                <tbody>
                    @for (fn of functions; track fn.name) {
                        <tr>
                            <td>
                                <i>{{ fn.signature }}</i>
                            </td>
                            <td>{{ fn.category }}</td>
                            <td>{{ fn.description }}</td>
                        </tr>
                    }
                </tbody>
            </table>
        </div>
    `
})
export class FormulasDoc {
    data: SpreadsheetData = [
        ['Price', 'Quantity', 'Line', 'Label'],
        [120, 3, '=A2*B2', '=IF(C2>300,"Large","Small")'],
        [45.5, 10, '=A3*B3', '=IF(C3>300,"Large","Small")'],
        [8, 24, '=A4*B4', '=IF(C4>300,"Large","Small")'],
        ['Total', '=SUM(B2:B4)', '=SUM(C2:C4)', '=CONCAT(COUNTIF(D2:D4,"Large")," large lines")'],
        ['Average', null, '=ROUND(AVERAGE(C2:C4),2)', '=XLOOKUP(MAX(C2:C4),C2:C4,A2:A4)'],
        ['Errors', '=1/0', '=A2+"text"', '=UNKNOWN(1)']
    ];

    functions = new SpreadsheetEngine().getFunctions().map((fn) => ({
        name: fn.name,
        category: fn.category,
        signature: functionSignature(fn.name, fn.params, ','),
        description: SPREADSHEET_DEFAULT_LABELS.functions[fn.name] ?? ''
    }));
}
