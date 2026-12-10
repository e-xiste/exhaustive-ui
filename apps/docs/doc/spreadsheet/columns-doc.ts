import { Component } from '@angular/core';
import { SpreadsheetColumn, SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'columns-doc',
    standalone: true,
    imports: [SpreadsheetModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A cell holds a number, a text, a boolean, a <i>Date</i> or a formula. The <i>type</i> of a column formats its values: <i>number</i>, <i>currency</i> with its <i>currency</i> code, <i>percent</i>, <i>date</i>, <i>datetime</i>,
                <i>boolean</i> or <i>text</i>, and <i>format</i> passes more <i>Intl</i> options. <i>align</i>, <i>width</i> and <i>readonly</i> complete it. Without a type, a value is shown as it is and a typed text is read as a number, a
                percentage, a date or a boolean. In a <i>text</i> column, anything typed stays a text, such as <i>00123</i>.
            </p>
            <p>
                A text that starts with <i>=</i> is a formula. As in Excel, an apostrophe makes it a text: typing <i>'=1+1</i> shows <i>=1+1</i>, and the data holds <i>"'=1+1"</i>, with the apostrophe, so that it is not read as a formula again. Only
                a text that starts with <i>'=</i> or <i>''</i> loses its first apostrophe; a text such as <i>'s-Hertogenbosch</i> is shown as it is.
            </p>
            <p>
                A <i>validator</i> returns <i>true</i>, <i>false</i> or a message. A cell that fails it, or whose value is not of the type of its column, is marked with <i>aria-invalid</i>, a wavy underline and its message as tooltip and description.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-spreadsheet [data]="data" [columns]="columns" [rowCount]="8" [colCount]="6" ariaLabel="Orders" />
        </div>
        <app-code></app-code>
    `
})
export class ColumnsDoc {
    columns: SpreadsheetColumn[] = [
        { header: 'Order', width: 96, readonly: true },
        { header: 'Ordered', type: 'date', width: 120 },
        { header: 'Quantity', type: 'number', format: { maximumFractionDigits: 0 }, validator: (value) => (typeof value === 'number' && value > 0 && Number.isInteger(value) ? true : 'A whole number above 0') },
        { header: 'Unit price', type: 'currency', currency: 'EUR' },
        { header: 'Discount', type: 'percent' },
        { header: 'Paid', type: 'boolean' }
    ];

    data: SpreadsheetData = [
        ['#1042', new Date(2026, 10, 3), 4, 18.5, 0.1, true],
        ['#1043', new Date(2026, 10, 7), 1, 240, 0, false],
        ['#1044', new Date(2026, 10, 12), 2.5, 32, 0.05, true],
        ['#1045', new Date(2026, 10, 20), 12, 'unknown', 0, false]
    ];
}
