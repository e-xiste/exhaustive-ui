import { Component, signal } from '@angular/core';
import { SpreadsheetColumn, SpreadsheetData, SpreadsheetFormats, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { RouterLink } from '@angular/router';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'locale-doc',
    standalone: true,
    imports: [SpreadsheetModule, AppCode, AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                The numbers, the dates and the formulas follow <i>locale</i>, or the locale of the application. In French, <i>1 234,5</i> is typed and shown with a decimal comma, and the arguments of the functions are separated by <i>;</i>, as in the
                French Excel, while the function names stay in English: <i>=ROUND(B2;1)</i>. <i>formulaArgumentSeparator</i> forces <i>,</i> or <i>;</i>. Formulas are always stored in the value with <i>,</i> and <i>.</i>, so the data does not depend
                on the language of the person who typed it.
            </p>
            <p>
                The <i>Format</i> select of the toolbar sets the number format of the selected cells, kept in <i>[(formats)]</i> by reference: <i>number</i>, <i>currency</i>, <i>percent</i>, <i>date</i>, <i>datetime</i>, <i>boolean</i> or
                <i>text</i>, with <i>bold</i> and <i>align</i>. Dates go through the <i>DateAdapter</i> of the application, and every text of the component, the function descriptions included, can be translated, see the
                <a routerLink="/guides/i18n">Internationalization guide</a>.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-spreadsheet [(data)]="data" [(formats)]="formats" [columns]="columns" locale="fr-FR" [rowCount]="8" [colCount]="5" ariaLabel="Budget en euros" />
        </div>
        <app-code></app-code>
    `
})
export class LocaleDoc {
    columns: SpreadsheetColumn[] = [
        { header: 'Poste', width: 150 },
        { header: 'Montant', type: 'currency', currency: 'EUR', width: 130 },
        { header: 'Part', type: 'percent' },
        { header: 'Échéance', type: 'date', width: 120 }
    ];

    data = signal<SpreadsheetData>([
        ['Loyer', 1234.5, '=B1/B5', new Date(2027, 0, 5)],
        ['Énergie', 310.25, '=B2/B5', new Date(2027, 0, 12)],
        ['Logiciels', 189.99, '=B3/B5', new Date(2027, 0, 20)],
        ['Assurance', 96, '=B4/B5', new Date(2027, 1, 1)],
        ['Total', '=ROUND(SUM(B1:B4),1)', '=SUM(C1:C4)', '=MAX(D1:D4)']
    ]);

    formats = signal<SpreadsheetFormats>({ A5: { bold: true }, B5: { bold: true } });
}
