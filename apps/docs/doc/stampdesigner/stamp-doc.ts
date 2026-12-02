import { Component } from '@angular/core';
import { StampConfig, StampDesignerModule } from '@exhaustive-ui/core/stampdesigner';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'stamp-doc',
    standalone: true,
    imports: [StampDesignerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>p-stamp</i> draws a stamp from a <i>StampConfig</i>, without the form: show the stamp saved by the designer on an invoice, a quote or a contract. It renders on the server, scales with its width, and is an image named with its texts
                for screen readers.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <div class="w-full max-w-xl rounded-md border border-surface p-6 flex flex-col gap-4 bg-surface-0 dark:bg-surface-900">
                <div class="flex justify-between gap-4 flex-wrap">
                    <div>
                        <p class="m-0 font-semibold text-lg">ACME SAS</p>
                        <p class="m-0 text-sm text-muted-color">1 Example Street, 75000 Paris</p>
                    </div>
                    <div class="text-end">
                        <p class="m-0 font-semibold">Invoice INV-0042</p>
                        <p class="m-0 text-sm text-muted-color">2 December 2026</p>
                    </div>
                </div>
                <table class="w-full text-sm border-collapse">
                    <caption class="sr-only">
                        Invoice lines
                    </caption>
                    <thead>
                        <tr class="border-b border-surface">
                            <th scope="col" class="text-start py-2">Item</th>
                            <th scope="col" class="text-end py-2">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr class="border-b border-surface">
                            <td class="py-2">Consulting, 3 days</td>
                            <td class="text-end py-2">1,800.00</td>
                        </tr>
                        <tr>
                            <td class="py-2 font-semibold">Total</td>
                            <td class="text-end py-2 font-semibold">1,800.00</td>
                        </tr>
                    </tbody>
                </table>
                <div class="flex justify-end">
                    <p-stamp [value]="paid" style="width: 10rem" />
                </div>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class StampDoc {
    paid: StampConfig = {
        shape: 'round',
        topText: 'ACME SAS',
        bottomText: 'ACCOUNTS',
        lines: ['PAID'],
        date: '2026-12-02',
        dateLabel: 'on {date}',
        color: 'red',
        rotation: -8,
        texture: true
    };
}
