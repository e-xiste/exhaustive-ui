import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JsonViewerModule } from '@exhaustive-ui/core/jsonviewer';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'expand-doc',
    standalone: true,
    imports: [JsonViewerModule, FormsModule, SelectButtonModule, ToggleSwitchModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>expandDepth</i> sets how many levels are open at first: 0 shows the root collapsed, 1 (the default) shows its children. <i>toolbar</i> adds the <i>Expand all</i> and <i>Collapse all</i> buttons, also available as the
                <i>expandAll</i> and <i>collapseAll</i> methods, and <i>toggle</i> opens or closes a node by its identifier.
            </p>
            <p>
                <i>sortKeys</i> sorts the keys of the objects, or takes a compare function. <i>rootName</i> names the root, <i>arrayIndexes</i> hides the indexes of the array items when false, and <i>quoteKeys</i> shows the keys between quotes, as in
                JSON.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-6">
                <div class="flex items-center gap-3">
                    <span id="depth-label" class="font-medium">Depth</span>
                    <p-select-button [options]="depths" [(ngModel)]="depth" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="depth-label" />
                </div>
                <div class="flex items-center gap-3">
                    <p-toggle-switch [(ngModel)]="sorted" inputId="sort-keys" />
                    <label for="sort-keys">Sort keys</label>
                </div>
            </div>
            <p-json-viewer [value]="order" [expandDepth]="depth" [sortKeys]="sorted" rootName="order" toolbar />
        </div>
        <app-code></app-code>
    `
})
export class ExpandDoc {
    depth = 1;

    sorted = false;

    depths = [
        { label: '0', value: 0 },
        { label: '1', value: 1 },
        { label: '2', value: 2 },
        { label: '3', value: 3 }
    ];

    order = {
        number: 'SO-2026-0412',
        status: 'shipped',
        total: 148.9,
        currency: 'EUR',
        customer: { name: 'Grace Hopper', email: 'grace@example.com', tier: 'gold' },
        lines: [
            { sku: 'KB-01', title: 'Mechanical keyboard', quantity: 1, price: 119.9 },
            { sku: 'MS-07', title: 'Wireless mouse', quantity: 1, price: 29 }
        ],
        shipping: { carrier: 'DHL', tracking: 'JD014600003SE', eta: '2026-12-02' },
        paid: true,
        coupon: null
    };
}
