import { AccessibilityDoc } from '@/doc/formbuilder/accessibility-doc';
import { BasicDoc } from '@/doc/formbuilder/basic-doc';
import { CustomizationDoc } from '@/doc/formbuilder/customization-doc';
import { ImportDoc } from '@/doc/formbuilder/import-doc';
import { RenderDoc } from '@/doc/formbuilder/render-doc';
import { PTComponent } from '@/doc/formbuilder/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular FormBuilder Component - ExhaustiveUI"
        header="FormBuilder"
        description="FormBuilder is a visual editor of FormRenderer schemas: a palette of field types, a canvas with a live preview, drag and drop with a full keyboard alternative, a properties panel for validation, options and conditions, sections, steps, undo and redo, and JSON import and export."
        [docs]="docs"
        [apiDocs]="['FormBuilder']"
        [ptDocs]="ptComponent"
        themeDocs="formbuilder"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class FormBuilderDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'customization', label: 'Builder Customization', component: CustomizationDoc },
        { id: 'render', label: 'Steps and Rendering', component: RenderDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
