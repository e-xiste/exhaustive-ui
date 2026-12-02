import { Component } from '@angular/core';
import { DiagramEdge, DiagramModule, DiagramNode } from '@exhaustive-ui/core/diagram';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [DiagramModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A diagram has <i>nodes</i>, each with a unique <i>id</i>, the <i>position</i> of its top left corner in pixels and any <i>data</i>, and <i>edges</i> that connect a <i>source</i> node to a <i>target</i> node. Bind both two-way with
                <i>[(nodes)]</i> and <i>[(edges)]</i>: the diagram replaces the arrays when the user moves, connects or deletes something.
            </p>
            <p>
                Without a template, a node shows its <i>data.label</i> (change the field with <i>nodeLabel</i>), with a target handle on its left and a source handle on its right. Drag a node to move it, drag from a handle to another to connect two
                nodes, drag the background to pan, and hold Ctrl or ⌘ with the wheel, or pinch, to zoom. Click to select, Shift and click to add to the selection, Shift and drag on the background to select with a box, and press Delete to remove the
                selection. Give the diagram a height: 28rem by default.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-diagram [(nodes)]="nodes" [(edges)]="edges" fitViewOnInit ariaLabel="Basic flow" style="height: 22rem" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    nodes: DiagramNode[] = [
        { id: 'start', position: { x: 0, y: 80 }, data: { label: 'Start' } },
        { id: 'review', position: { x: 240, y: 0 }, data: { label: 'Review' } },
        { id: 'publish', position: { x: 240, y: 160 }, data: { label: 'Publish' } },
        { id: 'done', position: { x: 480, y: 80 }, data: { label: 'Done' } }
    ];

    edges: DiagramEdge[] = [
        { id: 'start-review', source: 'start', target: 'review' },
        { id: 'start-publish', source: 'start', target: 'publish' },
        { id: 'review-done', source: 'review', target: 'done' }
    ];
}
