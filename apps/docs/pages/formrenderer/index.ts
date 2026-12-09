import { DatesDoc } from '@/doc/formrenderer/dates-doc';
import { AccessibilityDoc } from '@/doc/formrenderer/accessibility-doc';
import { BasicDoc } from '@/doc/formrenderer/basic-doc';
import { ConditionsDoc } from '@/doc/formrenderer/conditions-doc';
import { CustomFieldsDoc } from '@/doc/formrenderer/customfields-doc';
import { FormsDoc } from '@/doc/formrenderer/forms-doc';
import { ImportDoc } from '@/doc/formrenderer/import-doc';
import { LayoutDoc } from '@/doc/formrenderer/layout-doc';
import { SchemaDoc } from '@/doc/formrenderer/schema-doc';
import { ValidationDoc } from '@/doc/formrenderer/validation-doc';
import { PTComponent } from '@/doc/formrenderer/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular FormRenderer Component - ExhaustiveUI"
        header="FormRenderer"
        description="FormRenderer builds a form from a plain JSON schema: every control of the library inside a FormField, validation with built-in and custom validators, declarative conditions, sections, columns, steps and repeatable groups, on top of Reactive Forms."
        [docs]="docs"
        [apiDocs]="['FormRenderer', 'FormRendererField']"
        [ptDocs]="ptComponent"
        themeDocs="formrenderer"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class FormRendererDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'schema', label: 'Schema Reference', component: SchemaDoc },
        { id: 'validation', label: 'Validation', component: ValidationDoc },
        { id: 'conditions', label: 'Conditions', component: ConditionsDoc },
        { id: 'layout', label: 'Layout and Steps', component: LayoutDoc },
        { id: 'customfields', label: 'Custom Fields', component: CustomFieldsDoc },
        { id: 'forms', label: 'Forms Integration', component: FormsDoc },
        { id: 'dates', label: 'Dates and Time Zones', component: DatesDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
