import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { PdfViewerModule, PdfViewerRotation, PdfViewerZoom } from '@exhaustive-ui/core/pdfviewer';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'binding-doc',
    standalone: true,
    imports: [FormsModule, ButtonModule, PdfViewerModule, SelectButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>page</i>, <i>zoom</i> and <i>rotation</i> are two-way bindable. The page follows the scroll and the toolbar, and setting it scrolls to that page. The <i>zoom</i> is a factor, 1 being the printed size of the page, or a fit mode:
                <i>auto</i> (the width of the page, up to its printed size, the default), <i>page-width</i> or <i>page-fit</i>; <i>minZoom</i> and <i>maxZoom</i> bound it. When the zoom or the rotation changes, the same part of the document stays in
                view.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-3">
                <p-button label="First page" severity="secondary" outlined (onClick)="page = 1" />
                <p-button label="Last page" severity="secondary" outlined (onClick)="page = 3" />
                <span id="pdf-zoom-label" class="font-medium">Zoom</span>
                <p-select-button [options]="zooms" [(ngModel)]="zoom" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="pdf-zoom-label" />
            </div>
            <p class="m-0 text-sm text-muted-color">Page {{ page }}, zoom {{ zoom }}, rotation {{ rotation }}°</p>
            <p-pdf-viewer src="/demo/pdf/sample.pdf" [(page)]="page" [(zoom)]="zoom" [(rotation)]="rotation" style="height: 32rem" />
        </div>
        <app-code></app-code>
    `
})
export class BindingDoc {
    page = 1;

    zoom: PdfViewerZoom = 'page-fit';

    rotation: PdfViewerRotation = 0;

    zooms = [
        { label: 'Fit', value: 'page-fit' },
        { label: 'Width', value: 'page-width' },
        { label: '50%', value: 0.5 },
        { label: '100%', value: 1 }
    ];
}
