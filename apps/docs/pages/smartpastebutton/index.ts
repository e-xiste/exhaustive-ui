import { DatesDoc } from '@/doc/smartpastebutton/dates-doc';
import { AccessibilityDoc } from '@/doc/smartpastebutton/accessibility-doc';
import { AdapterDoc } from '@/doc/smartpastebutton/adapter-doc';
import { BasicDoc } from '@/doc/smartpastebutton/basic-doc';
import { FieldsDoc } from '@/doc/smartpastebutton/fields-doc';
import { ImportDoc } from '@/doc/smartpastebutton/import-doc';
import { SignalFormsDoc } from '@/doc/smartpastebutton/signalforms-doc';
import { TemplateDrivenFormsDoc } from '@/doc/smartpastebutton/templatedrivenforms-doc';
import { PTComponent } from '@/doc/smartpastebutton/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular SmartPasteButton Component - ExhaustiveUI"
        header="SmartPasteButton"
        description="SmartPasteButton fills a form from the text in the clipboard, such as an email or a signature, with AI. It describes the fields of the closest reactive, template-driven or Signal Forms form to the model, checks and converts the values it returns, and announces the filled fields. It works with any model through a small adapter to your own backend."
        [docs]="docs"
        [apiDocs]="['SmartPasteButton', 'SmartPasteField']"
        [ptDocs]="ptComponent"
        themeDocs="smartpastebutton"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class SmartPasteButtonDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'adapter', label: 'Adapter', component: AdapterDoc },
        { id: 'fields', label: 'Fields and Preview', component: FieldsDoc },
        {
            id: 'forms',
            label: 'Forms',
            children: [
                { id: 'templatedriven', label: 'Template Driven', component: TemplateDrivenFormsDoc },
                { id: 'signalforms', label: 'Signal Forms', component: SignalFormsDoc }
            ]
        },
        { id: 'dates', label: 'Dates and Time Zones', component: DatesDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
