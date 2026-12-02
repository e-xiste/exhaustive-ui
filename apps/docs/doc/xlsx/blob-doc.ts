import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { createXlsx } from '@exhaustive-ui/core/xlsx';

@Component({
    selector: 'blob-doc',
    standalone: true,
    imports: [ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>createXlsx(workbook)</i> returns a promise of the file as a <i>Blob</i>, to upload it, attach it to an e-mail or store it instead of downloading it. The file is compressed with the <i>CompressionStream</i> of the browser, and
                stored without compression where it does not exist; <i>&#123; compression: 'store' &#125;</i> skips the compression. <i>createXlsxSync(workbook)</i> creates the uncompressed file synchronously. Both work on the server too, for an
                export endpoint.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-button label="Create 1,000 rows" (onClick)="create()" />
            <p aria-live="polite" class="m-0">{{ result() }}</p>
        </div>
        <app-code></app-code>
    `
})
export class BlobDoc {
    result = signal('');

    async create() {
        const rows = Array.from({ length: 1000 }, (_, index) => ({ id: index + 1, product: `Product ${index + 1}`, price: Math.round(Math.random() * 10000) / 100, date: new Date(2026, 0, 1 + index) }));
        const blob = await createXlsx({ sheets: [{ name: 'Products', rows }] });

        // Upload it, for example: const body = new FormData(); body.append('file', blob, 'products.xlsx');
        this.result.set(`products.xlsx, ${(blob.size / 1024).toFixed(1)} KB`);
    }
}
