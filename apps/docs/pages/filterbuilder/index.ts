import { DatesDoc } from '@/doc/filterbuilder/dates-doc';
import { AccessibilityDoc } from '@/doc/filterbuilder/accessibility-doc';
import { BasicDoc } from '@/doc/filterbuilder/basic-doc';
import { FieldTypesDoc } from '@/doc/filterbuilder/fieldtypes-doc';
import { ImportDoc } from '@/doc/filterbuilder/import-doc';
import { NestedGroupsDoc } from '@/doc/filterbuilder/nestedgroups-doc';
import { ReactiveFormsDoc } from '@/doc/filterbuilder/reactiveforms-doc';
import { SignalFormsDoc } from '@/doc/filterbuilder/signalforms-doc';
import { SummaryDoc } from '@/doc/filterbuilder/summary-doc';
import { TableDoc } from '@/doc/filterbuilder/table-doc';
import { TableFiltersDoc } from '@/doc/filterbuilder/tablefilters-doc';
import { TemplateDoc } from '@/doc/filterbuilder/template-doc';
import { TemplateDrivenFormsDoc } from '@/doc/filterbuilder/templatedrivenforms-doc';
import { ValidationDoc } from '@/doc/filterbuilder/validation-doc';
import { PTComponent } from '@/doc/filterbuilder/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular FilterBuilder Component - ExhaustiveUI"
        header="FilterBuilder"
        description="FilterBuilder builds a filter as a tree of conditions: groups joined by AND or OR, optionally negated, holding rules and sub-groups. Each field type has its operators and its value editor, the value is a serializable expression, and the exported utilities filter an array in memory, write a readable summary or convert the filter for a Table."
        [docs]="docs"
        [apiDocs]="['FilterBuilder', 'FilterBuilderEditor']"
        [ptDocs]="ptComponent"
        themeDocs="filterbuilder"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class FilterBuilderDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'fieldtypes', label: 'Field Types', component: FieldTypesDoc },
        { id: 'nestedgroups', label: 'Nested Groups', component: NestedGroupsDoc },
        { id: 'template', label: 'Custom Value Editor', component: TemplateDoc },
        { id: 'table', label: 'Filter a Table', component: TableDoc },
        { id: 'summary', label: 'Text Summary', component: SummaryDoc },
        { id: 'tablefilters', label: 'Table Filters', component: TableFiltersDoc },
        { id: 'validation', label: 'Validation', component: ValidationDoc },
        {
            id: 'forms',
            label: 'Forms',
            children: [
                { id: 'templatedriven', label: 'Template Driven', component: TemplateDrivenFormsDoc },
                { id: 'reactive', label: 'Reactive Forms', component: ReactiveFormsDoc },
                { id: 'signalforms', label: 'Signal Forms', component: SignalFormsDoc }
            ]
        },
        { id: 'dates', label: 'Dates and Time Zones', component: DatesDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
