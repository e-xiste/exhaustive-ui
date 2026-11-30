import { AccessibilityDoc } from '@/doc/qrcode/accessibility-doc';
import { BasicDoc } from '@/doc/qrcode/basic-doc';
import { ColorsDoc } from '@/doc/qrcode/colors-doc';
import { DownloadDoc } from '@/doc/qrcode/download-doc';
import { ErrorCorrectionDoc } from '@/doc/qrcode/errorcorrection-doc';
import { IconDoc } from '@/doc/qrcode/icon-doc';
import { ImportDoc } from '@/doc/qrcode/import-doc';
import { StatusDoc } from '@/doc/qrcode/status-doc';
import { StylesDoc } from '@/doc/qrcode/styles-doc';
import { PTComponent } from '@/doc/qrcode/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular QRCode Component - ExhaustiveUI"
        header="QRCode"
        description="QRCode turns a text or an URL into a QR code, as an SVG rendered on the server or on a canvas, with an optional logo in the center, rounded or dotted modules, a status overlay for expired codes and PNG or SVG downloads. It has no dependency."
        [docs]="docs"
        [apiDocs]="['QRCode']"
        [ptDocs]="ptComponent"
        themeDocs="qrcode"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class QRCodeDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'errorcorrection', label: 'Error Correction', component: ErrorCorrectionDoc },
        { id: 'colors', label: 'Colors', component: ColorsDoc },
        { id: 'icon', label: 'Icon', component: IconDoc },
        { id: 'styles', label: 'Styles', component: StylesDoc },
        { id: 'status', label: 'Status', component: StatusDoc },
        { id: 'download', label: 'Download', component: DownloadDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
