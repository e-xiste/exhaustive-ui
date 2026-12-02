import { Component } from '@angular/core';
import { DiagramEdge, DiagramModule, DiagramNode } from '@exhaustive-ui/core/diagram';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'edges-doc',
    standalone: true,
    imports: [DiagramModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>type</i> of an edge gives its shape: <i>bezier</i>, a curve, <i>step</i>, right angles, or <i>straight</i>. <i>defaultEdgeType</i> sets it for the edges without a type and for the line drawn while connecting. A <i>label</i> is
                shown in the middle of the edge and is part of its accessible name. <i>markerEnd</i> draws a filled arrow, <i>arrowclosed</i> by default, an open <i>arrow</i>, or <i>none</i>; <i>animated</i> moves a dash along the edge to show a
                flow, and stands still when the user prefers reduced motion.
            </p>
            <p>Click an edge or its label to select it, or reach it with Tab after the nodes and press Space; Delete removes it.</p>
        </app-docsectiontext>
        <div class="card">
            <p-diagram [(nodes)]="nodes" [(edges)]="edges" direction="vertical" fitViewOnInit ariaLabel="Edge types" style="height: 22rem" />
        </div>
        <app-code></app-code>
    `
})
export class EdgesDoc {
    nodes: DiagramNode[] = [
        { id: 'source', position: { x: 220, y: 0 }, data: { label: 'Source' } },
        { id: 'bezier', position: { x: 0, y: 200 }, data: { label: 'Bezier' } },
        { id: 'step', position: { x: 220, y: 200 }, data: { label: 'Step' } },
        { id: 'straight', position: { x: 440, y: 200 }, data: { label: 'Straight' } }
    ];

    edges: DiagramEdge[] = [
        { id: 'to-bezier', source: 'source', target: 'bezier', type: 'bezier', label: 'curve' },
        { id: 'to-step', source: 'source', target: 'step', type: 'step', label: 'animated', animated: true },
        { id: 'to-straight', source: 'source', target: 'straight', type: 'straight', label: 'open arrow', markerEnd: 'arrow' }
    ];
}
