import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';
import { InputNumberModule } from '@exhaustive-ui/core/inputnumber';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'collapse-doc',
    standalone: true,
    imports: [DiffViewerModule, InputNumberModule, ToggleSwitchModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Long runs of unchanged lines are collapsed into a row that tells how many lines it hides. <i>contextLines</i>, 3 by default, sets how many unchanged lines stay around each change. The row has a button that shows all the hidden lines,
                and, when there are more than <i>expandStep</i> of them (20 by default), two buttons that show the next lines at the top or at the bottom of the region. <i>[collapseUnchanged]="false"</i> shows every line, and the <i>expandAll</i> and
                <i>collapseAll</i> methods do it from code.
            </p>
            <p>
                Large files stay fast: the line diff is the Myers O(ND) algorithm, which falls back to anchoring the lines found once in each text when the texts are very different (<i>maxEditLength</i>, 1000 edits by default). Above
                <i>virtualScrollThreshold</i> rows (300), only the visible rows are rendered, in a region of <i>scrollHeight</i> or 36rem. The demo compares two versions of a 6 000 line file.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-6">
                <div class="flex items-center gap-2">
                    <label for="dv-context">Context lines</label>
                    <p-input-number [(ngModel)]="context" inputId="dv-context" [min]="0" [max]="20" [showButtons]="true" size="small" />
                </div>
                <div class="flex items-center gap-2">
                    <p-toggle-switch [(ngModel)]="collapse" inputId="dv-collapse" />
                    <label for="dv-collapse">Collapse unchanged lines</label>
                </div>
            </div>
            <p-diff-viewer [oldValue]="before" [newValue]="after" [contextLines]="context()" [collapseUnchanged]="collapse()" scrollHeight="400px" oldTitle="catalog-v1.csv" newTitle="catalog-v2.csv" />
        </div>
        <app-code></app-code>
    `
})
export class CollapseDoc {
    context = signal(3);

    collapse = signal(true);

    before = this.catalog(false);

    after = this.catalog(true);

    catalog(updated: boolean): string {
        const rows = ['sku,name,price,stock'];
        for (let index = 1; index <= 6000; index++) {
            const price = (5 + (index % 90) + (index % 7) / 10).toFixed(2);
            const stock = (index * 37) % 500;
            if (updated && index % 400 === 0) {
                rows.push(`SKU-${index},Product ${index},${(Number(price) * 1.1).toFixed(2)},${stock}`);
            } else if (updated && index % 1500 === 7) {
                continue;
            } else {
                rows.push(`SKU-${index},Product ${index},${price},${stock}`);
            }
        }
        if (updated) {
            rows.push('SKU-6001,Product 6001,12.50,40');
        }
        return rows.join('\n');
    }
}
