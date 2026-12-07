import { Component } from '@angular/core';
import { TreemapModule, TreemapNode } from '@exhaustive-ui/core/treemap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [TreemapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Treemap draws a hierarchy of nodes as nested rectangles whose areas are proportional to their sizes. The <i>value</i> is a list of nodes with a <i>label</i> and either a <i>value</i> or <i>children</i>: the size of a group is the sum
                of its children. Two levels are displayed at once, the groups with a header; a click on a group displays it on its own, and the breadcrumb above goes back up. Labels and values are hidden in tiles too small for them, and every tile
                shows them in its tooltip.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-treemap [value]="nodes" ariaLabel="Fruit sales" height="20rem" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    nodes: TreemapNode[] = [
        {
            label: 'Citrus',
            children: [
                { label: 'Oranges', value: 420 },
                { label: 'Lemons', value: 180 },
                { label: 'Grapefruits', value: 90 },
                { label: 'Limes', value: 60 }
            ]
        },
        {
            label: 'Berries',
            children: [
                { label: 'Strawberries', value: 310 },
                { label: 'Blueberries', value: 160 },
                { label: 'Raspberries', value: 70 }
            ]
        },
        {
            label: 'Tropical',
            children: [
                { label: 'Bananas', value: 380 },
                { label: 'Pineapples', value: 120 },
                { label: 'Mangoes', value: 110 }
            ]
        },
        { label: 'Apples', value: 290 },
        { label: 'Pears', value: 80 }
    ];
}
