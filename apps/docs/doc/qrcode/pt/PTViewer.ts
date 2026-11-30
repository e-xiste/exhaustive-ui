import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { QRCodeModule } from '@exhaustive-ui/core/qrcode';

@Component({
    selector: 'qrcode-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, QRCodeModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="flex flex-wrap justify-center gap-6">
                <p-qr-code value="https://exhaustive-ui.com" icon="/logo-icon.svg" />
                <p-qr-code value="https://exhaustive-ui.com" status="expired" />
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('QRCode'), key: 'QRCode' }];
}
