import { AccessibilityDoc } from '@/doc/spreadsheet/accessibility-doc';
import { BasicDoc } from '@/doc/spreadsheet/basic-doc';
import { ClipboardDoc } from '@/doc/spreadsheet/clipboard-doc';
import { ColumnsDoc } from '@/doc/spreadsheet/columns-doc';
import { CustomFunctionsDoc } from '@/doc/spreadsheet/customfunctions-doc';
import { EventsDoc } from '@/doc/spreadsheet/events-doc';
import { FilesDoc } from '@/doc/spreadsheet/files-doc';
import { FormulasDoc } from '@/doc/spreadsheet/formulas-doc';
import { FrozenDoc } from '@/doc/spreadsheet/frozen-doc';
import { ImportDoc } from '@/doc/spreadsheet/import-doc';
import { PivotDoc } from '@/doc/spreadsheet/pivot-doc';
import { LargeDataDoc } from '@/doc/spreadsheet/largedata-doc';
import { LocaleDoc } from '@/doc/spreadsheet/locale-doc';
import { ReactiveFormsDoc } from '@/doc/spreadsheet/reactiveforms-doc';
import { ReadonlyDoc } from '@/doc/spreadsheet/readonly-doc';
import { RtlDoc } from '@/doc/spreadsheet/rtl-doc';
import { SignalFormsDoc } from '@/doc/spreadsheet/signalforms-doc';
import { SizeDoc } from '@/doc/spreadsheet/size-doc';
import { TemplateDoc } from '@/doc/spreadsheet/template-doc';
import { TemplateDrivenFormsDoc } from '@/doc/spreadsheet/templatedrivenforms-doc';
import { PTComponent } from '@/doc/spreadsheet/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Spreadsheet Component - ExhaustiveUI"
        header="Spreadsheet"
        description="Spreadsheet is a keyboard-first spreadsheet with an Excel compatible formula engine: 45 functions and your own, a formula bar with suggestions and colored references, rows and columns virtualized for 100,000 rows, frozen panes, copy and paste with Excel and Google Sheets, fill, undo, and .xlsx and .csv import and export. It has no dependency and works in template-driven, reactive and Signal Forms."
        [docs]="docs"
        [apiDocs]="['Spreadsheet']"
        [ptDocs]="ptComponent"
        themeDocs="spreadsheet"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class SpreadsheetDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'columns', label: 'Data and Column Types', component: ColumnsDoc },
        { id: 'formulas', label: 'Formulas', component: FormulasDoc },
        { id: 'customfunctions', label: 'Custom Functions', component: CustomFunctionsDoc },
        { id: 'locale', label: 'Formats and Locale', component: LocaleDoc },
        { id: 'frozen', label: 'Frozen Panes', component: FrozenDoc },
        { id: 'size', label: 'Size', component: SizeDoc },
        { id: 'readonly', label: 'Readonly and Disabled', component: ReadonlyDoc },
        { id: 'clipboard', label: 'Clipboard and Fill', component: ClipboardDoc },
        { id: 'files', label: 'Import and Export', component: FilesDoc },
        { id: 'pivot-table', label: 'Pivot Table', component: PivotDoc },
        { id: 'largedata', label: 'Large Data', component: LargeDataDoc },
        {
            id: 'forms',
            label: 'Forms',
            children: [
                { id: 'templatedriven', label: 'Template Driven', component: TemplateDrivenFormsDoc },
                { id: 'reactive', label: 'Reactive Forms', component: ReactiveFormsDoc },
                { id: 'signalforms', label: 'Signal Forms', component: SignalFormsDoc }
            ]
        },
        { id: 'template', label: 'Templates', component: TemplateDoc },
        { id: 'events', label: 'Events', component: EventsDoc },
        { id: 'rtl', label: 'Right to Left', component: RtlDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
