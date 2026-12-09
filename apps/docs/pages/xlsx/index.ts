import { DatesDoc } from '@/doc/xlsx/dates-doc';
import { ApiDoc } from '@/doc/xlsx/api-doc';
import { BasicDoc } from '@/doc/xlsx/basic-doc';
import { BlobDoc } from '@/doc/xlsx/blob-doc';
import { ImportDoc } from '@/doc/xlsx/import-doc';
import { MultipleSheetsDoc } from '@/doc/xlsx/multiplesheets-doc';
import { SecurityDoc } from '@/doc/xlsx/security-doc';
import { TableDoc } from '@/doc/xlsx/table-doc';
import { TypesDoc } from '@/doc/xlsx/types-doc';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    standalone: true,
    imports: [AppDoc],
    template: `<app-doc
        docTitle="Angular Excel Export (xlsx) - ExhaustiveUI"
        header="Excel Export"
        description="The xlsx utility creates real Excel workbooks in the browser, with typed cells, dates, number formats, a frozen and filterable header and several sheets. It has no dependency and a Table exports its data with it."
        [docs]="docs"
    ></app-doc>`
})
export class XlsxDemo {
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'types', label: 'Types and Formats', component: TypesDoc },
        { id: 'multiplesheets', label: 'Multiple Sheets', component: MultipleSheetsDoc },
        { id: 'blob', label: 'Blob', component: BlobDoc },
        { id: 'table', label: 'Table', component: TableDoc },
        { id: 'dates', label: 'Dates and Time Zones', component: DatesDoc },
        { id: 'security', label: 'Security', component: SecurityDoc },
        { id: 'api', label: 'API', component: ApiDoc }
    ];
}
