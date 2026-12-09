import { DatesDoc } from '@/doc/stampdesigner/dates-doc';
import { AccessibilityDoc } from '@/doc/stampdesigner/accessibility-doc';
import { BasicDoc } from '@/doc/stampdesigner/basic-doc';
import { ExportDoc } from '@/doc/stampdesigner/export-doc';
import { ImportDoc } from '@/doc/stampdesigner/import-doc';
import { InkDoc } from '@/doc/stampdesigner/ink-doc';
import { ReactiveFormsDoc } from '@/doc/stampdesigner/reactiveforms-doc';
import { ShapesDoc } from '@/doc/stampdesigner/shapes-doc';
import { SignalFormsDoc } from '@/doc/stampdesigner/signalforms-doc';
import { StampDoc } from '@/doc/stampdesigner/stamp-doc';
import { TemplateDrivenFormsDoc } from '@/doc/stampdesigner/templatedrivenforms-doc';
import { TemplatesDoc } from '@/doc/stampdesigner/templates-doc';
import { TextsDoc } from '@/doc/stampdesigner/texts-doc';
import { PTComponent } from '@/doc/stampdesigner/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular StampDesigner Component - ExhaustiveUI"
        header="StampDesigner"
        description="StampDesigner creates a company or official rubber stamp: type the texts, pick a round, oval or rectangular shape, a border and an ink, see a live preview and download a PNG or an SVG. Stamp draws the saved stamp anywhere, on the server too, with no dependency."
        [docs]="docs"
        [apiDocs]="['StampDesigner', 'Stamp']"
        [ptDocs]="ptComponent"
        themeDocs="stampdesigner"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class StampDesignerDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'stamp', label: 'Stamp Alone', component: StampDoc },
        { id: 'shapes', label: 'Shapes and Borders', component: ShapesDoc },
        { id: 'texts', label: 'Curved Texts and Fitting', component: TextsDoc },
        { id: 'ink', label: 'Colors and Texture', component: InkDoc },
        { id: 'templates', label: 'Templates', component: TemplatesDoc },
        { id: 'export', label: 'Export', component: ExportDoc },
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
