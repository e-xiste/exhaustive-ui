import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';

@Component({
    selector: 'spreadsheet-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, SpreadsheetModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-spreadsheet class="w-full" [data]="data" [rowCount]="5" [colCount]="4" ariaLabel="Pass through" />
        </app-docptviewer>
    `
})
export class PTViewer {
    data: SpreadsheetData = [
        ['Item', 'Price', 'Quantity', 'Total'],
        ['Pens', 2.5, 12, '=B2*C2'],
        ['Paper', 6, 4, '=B3*C3']
    ];

    docs = [{ data: getPTOptions('Spreadsheet'), key: 'Spreadsheet' }];
}
