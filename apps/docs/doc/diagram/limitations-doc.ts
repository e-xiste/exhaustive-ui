import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'limitations-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>This first version focuses on the editing of small and medium flows. It does not have yet:</p>
            <ul>
                <li>undo and redo, copy and paste, or grouping nodes into sub-flows;</li>
                <li>an edge path editor, edge templates, or edges that avoid the nodes: edges are drawn straight, as a curve or with right angles between their handles;</li>
                <li>a layout beyond the layered <i>layout()</i> helper: no force-directed or orthogonal layout, and nodes may overlap after a layout when their sizes vary a lot within a layer;</li>
                <li>rendering of only the visible nodes: every node and edge is in the page, which stays fluid up to about 500 nodes; during a drag, only the edges of the moved nodes get a new path, but larger diagrams are slower to render;</li>
                <li>node resizing by the user, and node rotation;</li>
                <li>arrow keys that follow the writing direction: they move nodes left and right on screen, also in right-to-left pages;</li>
                <li>a structure that screen readers navigate as a graph: they read the nodes, handles and edges in order, and the list of nodes and connections is the reference for the whole flow.</li>
            </ul>
        </app-docsectiontext>
    `
})
export class LimitationsDoc {}
