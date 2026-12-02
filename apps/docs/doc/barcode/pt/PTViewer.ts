import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { BarcodeModule } from '@exhaustive-ui/core/barcode';

@Component({
    selector: 'barcode-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, BarcodeModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="flex flex-wrap justify-center items-center gap-6">
                <p-barcode value="1540014128876" format="itf14" />
                <p-barcode value="4006381333932" format="ean13" />
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('Barcode'), key: 'Barcode' }];
}
