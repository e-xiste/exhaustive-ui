import { Component } from '@angular/core';
import { TreemapModule, TreemapNode } from '@exhaustive-ui/core/treemap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'colorvalue-doc',
    standalone: true,
    imports: [TreemapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                By default, each group at the top takes a step of the primary palette, from the darkest for the largest group to the lightest, and its descendants share it: an open group shows a light tint of it behind its children, and the smaller
                leaves move a little away from their text color so that neighbours stay apart. <i>colorMode</i> set to value colors the leaves on a primary scale from the lowest to the highest <i>colorValue</i>, else <i>value</i>, and keeps the
                groups neutral. Here the area is the revenue of a store and the color its number of orders per day. Every color comes with its own text color for a 4.5:1 contrast, in light and dark mode.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-treemap [value]="stores" colorMode="value" [valueFormat]="currency" ariaLabel="Revenue by store" height="20rem">
                <ng-template #tooltip let-node let-formatted="formattedValue" let-share="formattedShare">
                    <div class="font-semibold">{{ node.label }}</div>
                    <div>{{ formatted }} revenue, {{ share }} of {{ node.data?.region }}</div>
                    <div>{{ node.colorValue }} orders per day</div>
                </ng-template>
            </p-treemap>
        </div>
        <app-code></app-code>
    `
})
export class ColorValueDoc {
    currency: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR', notation: 'compact' };

    stores: TreemapNode[] = [
        {
            label: 'North',
            children: [
                { label: 'Lille', value: 820000, colorValue: 410, data: { region: 'North' } },
                { label: 'Amiens', value: 310000, colorValue: 120, data: { region: 'North' } },
                { label: 'Rouen', value: 450000, colorValue: 260, data: { region: 'North' } }
            ]
        },
        {
            label: 'South',
            children: [
                { label: 'Marseille', value: 990000, colorValue: 520, data: { region: 'South' } },
                { label: 'Nice', value: 640000, colorValue: 380, data: { region: 'South' } },
                { label: 'Montpellier', value: 520000, colorValue: 200, data: { region: 'South' } },
                { label: 'Toulon', value: 210000, colorValue: 90, data: { region: 'South' } }
            ]
        },
        {
            label: 'West',
            children: [
                { label: 'Nantes', value: 700000, colorValue: 330, data: { region: 'West' } },
                { label: 'Rennes', value: 480000, colorValue: 150, data: { region: 'West' } },
                { label: 'Brest', value: 190000, colorValue: 60, data: { region: 'West' } }
            ]
        },
        {
            label: 'East',
            children: [
                { label: 'Strasbourg', value: 610000, colorValue: 290, data: { region: 'East' } },
                { label: 'Metz', value: 260000, colorValue: 110, data: { region: 'East' } }
            ]
        }
    ];
}
