import { Component } from '@angular/core';
import { BarcodeFormat, BarcodeModule } from '@exhaustive-ui/core/barcode';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'formats-doc',
    standalone: true,
    imports: [BarcodeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p><i>format</i> selects the symbology. Every encoder is part of the component, with no dependency.</p>
            <ul class="leading-normal">
                <li><i>code128</i>: any ASCII text, with automatic switches between the code sets A, B and C for the shortest symbol. Shipping labels, logistics, tickets.</li>
                <li><i>ean13</i> and <i>ean8</i>: retail products, 12 or 7 digits and a check digit.</li>
                <li><i>upca</i> and <i>upce</i>: retail products in North America; UPC-E is the zero-suppressed form of a UPC-A number, with a number system 0 or 1.</li>
                <li><i>code39</i>: upper case letters, digits, space and <i>- . $ / + %</i>, common in industry and on badges.</li>
                <li><i>itf14</i>: shipping cartons, 13 digits and a check digit, with bearer bars above and below.</li>
                <li><i>itf</i>: Interleaved 2 of 5, an even number of digits.</li>
                <li><i>codabar</i>: digits and <i>- $ : / . +</i> between start and stop letters A to D, used by libraries and blood banks.</li>
            </ul>
            <p>Each format has the quiet zone its specification recommends, and its own text layout.</p>
        </app-docsectiontext>
        <div class="card">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center">
                @for (sample of samples; track sample.format) {
                    <figure class="m-0 flex flex-col items-center gap-2">
                        <p-barcode [value]="sample.value" [format]="sample.format" [height]="60" />
                        <figcaption class="text-sm text-muted-color">{{ sample.name }}</figcaption>
                    </figure>
                }
            </div>
        </div>
        <app-code></app-code>
    `
})
export class FormatsDoc {
    samples: { format: BarcodeFormat; name: string; value: string }[] = [
        { format: 'code128', name: 'Code 128', value: 'Exhaustive-128' },
        { format: 'ean13', name: 'EAN-13', value: '400638133393' },
        { format: 'ean8', name: 'EAN-8', value: '9638507' },
        { format: 'upca', name: 'UPC-A', value: '03600029145' },
        { format: 'upce', name: 'UPC-E', value: '0123456' },
        { format: 'code39', name: 'Code 39', value: 'CODE-39' },
        { format: 'itf14', name: 'ITF-14', value: '1540014128876' },
        { format: 'itf', name: 'Interleaved 2 of 5', value: '12345678' },
        { format: 'codabar', name: 'Codabar', value: 'A40156B' }
    ];
}
