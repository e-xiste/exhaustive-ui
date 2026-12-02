import { AccessibilityDoc } from '@/doc/barcode/accessibility-doc';
import { BasicDoc } from '@/doc/barcode/basic-doc';
import { DownloadDoc } from '@/doc/barcode/download-doc';
import { FormatsDoc } from '@/doc/barcode/formats-doc';
import { ImportDoc } from '@/doc/barcode/import-doc';
import { SizingDoc } from '@/doc/barcode/sizing-doc';
import { TextDoc } from '@/doc/barcode/text-doc';
import { ValidationDoc } from '@/doc/barcode/validation-doc';
import { PTComponent } from '@/doc/barcode/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Barcode Component - ExhaustiveUI"
        header="Barcode"
        description="Barcode draws linear barcodes as SVG rendered on the server: Code 128, EAN-13, EAN-8, UPC-A, UPC-E, Code 39, ITF-14, Interleaved 2 of 5 and Codabar, with the human-readable digits, computed and validated check digits, an error state and PNG or SVG downloads. It has no dependency."
        [docs]="docs"
        [apiDocs]="['Barcode']"
        [ptDocs]="ptComponent"
        themeDocs="barcode"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class BarcodeDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'formats', label: 'Formats', component: FormatsDoc },
        { id: 'text', label: 'Text', component: TextDoc },
        { id: 'sizing', label: 'Sizing and Colors', component: SizingDoc },
        { id: 'validation', label: 'Validation', component: ValidationDoc },
        { id: 'download', label: 'Download', component: DownloadDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
