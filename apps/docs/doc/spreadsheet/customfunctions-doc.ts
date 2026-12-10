import { Component } from '@angular/core';
import { SpreadsheetData, SpreadsheetError, SpreadsheetFunction, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';

@Component({
    selector: 'customfunctions-doc',
    standalone: true,
    imports: [SpreadsheetModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>functions</i> adds functions to the formulas, by name. <i>evaluate</i> receives the values of the arguments: numbers, texts, booleans, <i>null</i> for an empty cell, and a two-dimensional array for a range. It returns a value, a
                <i>Date</i>, or an error such as <i>SpreadsheetError.NA</i>; an exception becomes <i>#VALUE!</i>. <i>params</i> and <i>description</i> feed the suggestions and the signature hint, <i>minArgs</i> and <i>maxArgs</i> check the calls,
                <i>volatile</i> computes it again at every change, and <i>resultType</i> formats its result. Type <i>=VAT</i> in a cell to see it suggested.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-spreadsheet [data]="data" [functions]="functions" [rowCount]="8" [colCount]="5" ariaLabel="Invoice" />
        </div>
        <app-code></app-code>
        <app-docsectiontext>
            <p>To give functions to every spreadsheet of an application or a component, provide them with <i>provideSpreadsheetFunctions</i>.</p>
        </app-docsectiontext>
        <app-code [code]="provider" [hideToggleCode]="true"></app-code>
    `
})
export class CustomFunctionsDoc {
    functions: Record<string, SpreadsheetFunction> = {
        VAT: {
            evaluate: (amount: number, rate = 0.2) => Math.round(amount * rate * 100) / 100,
            params: ['amount', '[rate]'],
            description: 'Value added tax of an amount',
            minArgs: 1,
            maxArgs: 2,
            resultType: 'currency'
        },
        WEIGHTED: {
            evaluate: (values: unknown[][], weights: unknown[][]) => {
                const v = values.flat() as number[];
                const w = weights.flat() as number[];
                const total = w.reduce((sum, weight) => sum + weight, 0);
                return total ? v.reduce((sum, value, i) => sum + value * w[i], 0) / total : SpreadsheetError.DIV0;
            },
            params: ['values', 'weights'],
            description: 'Weighted average of a range',
            minArgs: 2,
            maxArgs: 2
        }
    };

    data: SpreadsheetData = [
        ['Item', 'Amount', 'VAT', 'Score', 'Weight'],
        ['Consulting', 1800, '=VAT(B2)', 4, 3],
        ['Training', 950, '=VAT(B3,0.055)', 5, 1],
        ['Licenses', 400, '=VAT(B4)', 3, 2],
        ['Total', '=SUM(B2:B4)', '=SUM(C2:C4)', '=WEIGHTED(D2:D4,E2:E4)']
    ];

    provider: Code = {
        typescript: `import { provideSpreadsheetFunctions } from '@exhaustive-ui/core/spreadsheet';

export const appConfig: ApplicationConfig = {
    providers: [
        provideSpreadsheetFunctions({
            VAT: { evaluate: (amount: number, rate = 0.2) => amount * rate, params: ['amount', '[rate]'] }
        })
    ]
};`
    };
}
