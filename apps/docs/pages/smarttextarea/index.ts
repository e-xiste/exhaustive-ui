import { AccessibilityDoc } from '@/doc/smarttextarea/accessibility-doc';
import { AdapterDoc } from '@/doc/smarttextarea/adapter-doc';
import { BasicDoc } from '@/doc/smarttextarea/basic-doc';
import { CustomizationDoc } from '@/doc/smarttextarea/customization-doc';
import { ImportDoc } from '@/doc/smarttextarea/import-doc';
import { ReactiveFormsDoc } from '@/doc/smarttextarea/reactiveforms-doc';
import { SignalFormsDoc } from '@/doc/smarttextarea/signalforms-doc';
import { PTComponent } from '@/doc/smarttextarea/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular SmartTextarea Component - ExhaustiveUI"
        header="SmartTextarea"
        description="SmartTextarea suggests the end of the sentence being typed as ghost text, accepted with Tab and dismissed with Escape, from a role, a context and phrases you give. It works with every kind of Angular form, respects IME composition and announces its suggestions, with any model through a small adapter to your own backend."
        [docs]="docs"
        [apiDocs]="['SmartTextarea']"
        [ptDocs]="ptComponent"
        themeDocs="smarttextarea"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class SmartTextareaDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'adapter', label: 'Adapter and Streaming', component: AdapterDoc },
        { id: 'customization', label: 'Customization', component: CustomizationDoc },
        {
            id: 'forms',
            label: 'Forms',
            children: [
                { id: 'reactive', label: 'Reactive Forms', component: ReactiveFormsDoc },
                { id: 'signalforms', label: 'Signal Forms', component: SignalFormsDoc }
            ]
        },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
