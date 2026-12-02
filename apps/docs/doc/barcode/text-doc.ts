import { Component } from '@angular/core';
import { BarcodeModule } from '@exhaustive-ui/core/barcode';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'text-doc',
    standalone: true,
    imports: [BarcodeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The human-readable value is printed under the bars, the check digit included. EAN and UPC follow the layout of product packaging: the start, center and end guard bars go down between the digit groups, the first digit of EAN-13 sits in
                the left quiet zone, and the first and last digits of UPC-A and UPC-E are printed smaller outside the bars. The quiet zone grows when a digit needs more room.
            </p>
            <p><i>displayValue</i> set to <i>false</i> hides the text, and <i>fontSize</i> sets its size in pixels. The font is the <i>barcode.text.font.family</i> design token, a monospace stack.</p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center items-end gap-8">
            <p-barcode value="590123412345" format="ean13" [fontSize]="18" />
            <p-barcode value="03600029145" format="upca" />
            <p-barcode value="SHIP-7741" [displayValue]="false" ariaLabel="Code 128 barcode of the shipment SHIP-7741" />
        </div>
        <app-code></app-code>
    `
})
export class TextDoc {}
