import { AccessibilityDoc } from '@/doc/signaturepad/accessibility-doc';
import { BasicDoc } from '@/doc/signaturepad/basic-doc';
import { ExportDoc } from '@/doc/signaturepad/export-doc';
import { ImportDoc } from '@/doc/signaturepad/import-doc';
import { PenDoc } from '@/doc/signaturepad/pen-doc';
import { ReactiveFormsDoc } from '@/doc/signaturepad/reactiveforms-doc';
import { SignalFormsDoc } from '@/doc/signaturepad/signalforms-doc';
import { StatesDoc } from '@/doc/signaturepad/states-doc';
import { TemplateDrivenFormsDoc } from '@/doc/signaturepad/templatedrivenforms-doc';
import { ToolbarDoc } from '@/doc/signaturepad/toolbar-doc';
import { TypedDoc } from '@/doc/signaturepad/typed-doc';
import { PTComponent } from '@/doc/signaturepad/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular SignaturePad Component - ExhaustiveUI"
        header="SignaturePad"
        description="SignaturePad captures a handwritten signature with a mouse, a pen or a finger, with smooth lines that follow the speed and the pressure, undo and redo, and a typed alternative. Its value is a PNG, an SVG or the strokes, in every kind of Angular form."
        [docs]="docs"
        [apiDocs]="['SignaturePad']"
        [ptDocs]="ptComponent"
        themeDocs="signaturepad"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class SignaturePadDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'pen', label: 'Pen Options', component: PenDoc },
        { id: 'toolbar', label: 'Toolbar and Undo', component: ToolbarDoc },
        { id: 'export', label: 'Export', component: ExportDoc },
        { id: 'typed', label: 'Typed Signature', component: TypedDoc },
        {
            id: 'forms',
            label: 'Forms',
            children: [
                { id: 'templatedriven', label: 'Template Driven', component: TemplateDrivenFormsDoc },
                { id: 'reactive', label: 'Reactive Forms', component: ReactiveFormsDoc },
                { id: 'signalforms', label: 'Signal Forms', component: SignalFormsDoc }
            ]
        },
        { id: 'states', label: 'Readonly, Disabled and Invalid', component: StatesDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
