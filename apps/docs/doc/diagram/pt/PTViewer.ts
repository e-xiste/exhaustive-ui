import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { DiagramEdge, DiagramModule, DiagramNode } from '@exhaustive-ui/core/diagram';

@Component({
    selector: 'diagram-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, DiagramModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-diagram class="w-full" [(nodes)]="nodes" [(edges)]="edges" showMinimap fitViewOnInit ariaLabel="Pass through diagram" style="height: 18rem" />
        </app-docptviewer>
    `
})
export class PTViewer {
    nodes: DiagramNode[] = [
        { id: 'a', position: { x: 0, y: 0 }, data: { label: 'Order received' } },
        { id: 'b', position: { x: 240, y: 0 }, data: { label: 'Check stock' } }
    ];

    edges: DiagramEdge[] = [{ id: 'a-b', source: 'a', target: 'b', label: 'new' }];

    docs = [{ data: getPTOptions('Diagram'), key: 'Diagram' }];
}
