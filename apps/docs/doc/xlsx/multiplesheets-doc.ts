import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { downloadXlsx, XlsxWorkbook } from '@exhaustive-ui/core/xlsx';
import { download } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'multiplesheets-doc',
    standalone: true,
    imports: [ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A workbook has as many <i>sheets</i> as needed, in the order of the tabs; the first one is active. Their names lose the characters Excel forbids, <i>\\ / ? * [ ] :</i>, are cut at 31 characters and made unique, and a sheet without a
                name is called Sheet1, Sheet2... Without <i>columns</i>, object rows use the keys of the first row as headers and array rows are written as they are, with no header row.
            </p>
            <p>
                <i>frozenHeader</i> and <i>autoFilter</i>, true by default when the sheet has a header row, keep the header visible and add the filter buttons; <i>boldHeader</i> can turn the bold header off and <i>rightToLeft</i> displays the sheet
                from right to left.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-button label="Download report.xlsx" [icon]="download" (onClick)="save()" />
        </div>
        <app-code></app-code>
    `
})
export class MultipleSheetsDoc {
    download = download;

    save() {
        const workbook: XlsxWorkbook = {
            sheets: [
                {
                    name: 'Customers',
                    rows: [
                        { name: 'James Butt', country: 'Algeria', company: 'Benton', balance: 70663 },
                        { name: 'Josephine Darakjy', country: 'Egypt', company: 'Chanay', balance: 82429 },
                        { name: 'Art Venere', country: 'Panama', company: 'Chemel', balance: 28334 }
                    ]
                },
                {
                    name: 'Sales: Q1/Q2',
                    columns: [
                        { header: 'Month', type: 'string' },
                        { header: 'Revenue', type: 'currency' },
                        { header: 'Growth', type: 'percent' }
                    ],
                    rows: [
                        ['January', 12500, 0.04],
                        ['February', 13900, 0.112],
                        ['March', 12100, -0.129],
                        [
                            { value: 'Total', bold: true },
                            { value: 38500, bold: true }
                        ]
                    ]
                },
                {
                    name: 'Notes',
                    rows: [['Generated in the browser with @exhaustive-ui/core/xlsx'], ['No header row: no frozen row and no filter buttons']]
                }
            ]
        };

        downloadXlsx(workbook, 'report');
    }
}
