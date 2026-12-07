import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { TreemapModule, TreemapNode } from '@exhaustive-ui/core/treemap';

@Component({
    selector: 'treemap-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, TreemapModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-treemap [value]="nodes" ariaLabel="Team sizes" height="16rem" class="w-full" />
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('Treemap'), key: 'Treemap' }];

    nodes: TreemapNode[] = [
        {
            label: 'Product',
            children: [
                { label: 'Design', value: 8 },
                { label: 'Research', value: 4 }
            ]
        },
        {
            label: 'Engineering',
            children: [
                { label: 'Web', value: 14 },
                { label: 'Mobile', value: 9 },
                { label: 'Data', value: 6 }
            ]
        },
        { label: 'Sales', value: 11 },
        { label: 'Support', value: 5 }
    ];
}
