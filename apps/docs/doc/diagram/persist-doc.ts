import { Component, viewChild } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { Diagram, DiagramEdge, DiagramFlow, DiagramModule, DiagramNode, DiagramViewport } from '@exhaustive-ui/core/diagram';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

const STORAGE_KEY = 'exhaustive-ui-diagram-demo';

const initialNodes = (): DiagramNode[] => [
    { id: 'idea', position: { x: 0, y: 40 }, data: { label: 'Idea' } },
    { id: 'draft', position: { x: 220, y: 40 }, data: { label: 'Draft' } },
    { id: 'ship', position: { x: 440, y: 40 }, data: { label: 'Ship' } }
];

const initialEdges = (): DiagramEdge[] => [{ id: 'idea-draft', source: 'idea', target: 'draft' }];

@Component({
    selector: 'persist-doc',
    standalone: true,
    imports: [DiagramModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The state of a diagram is plain data: <i>nodes</i>, <i>edges</i> and the <i>viewport</i>. <i>toObject()</i> returns the three together, ready for <i>JSON.stringify</i>; set them back to restore the diagram. Save after
                <i>onNodesChange</i>, <i>onEdgesChange</i> and <i>onViewportChange</i>, which are emitted once a change is done, not during a drag. Keep only the fields you need in <i>data</i>, and merge with your own records when loading.
            </p>
            <p>This demo keeps the diagram in the local storage of the browser: move or connect nodes, save, change them again, then restore.</p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex flex-wrap items-center gap-2 mb-4">
                <p-button label="Save" severity="secondary" size="small" (onClick)="save()" />
                <p-button label="Restore" severity="secondary" size="small" (onClick)="restore()" />
                <p-button label="Reset" severity="secondary" size="small" text (onClick)="reset()" />
                <span class="text-sm text-muted-color" aria-live="polite">{{ status }}</span>
            </div>
            <p-diagram #diagram [(nodes)]="nodes" [(edges)]="edges" [(viewport)]="viewport" ariaLabel="Saved flow" style="height: 16rem" />
            @if (json) {
                <pre class="mt-4 p-3 text-xs rounded-border bg-surface-100 dark:bg-surface-800 overflow-auto max-h-48" tabindex="0" aria-label="Saved JSON">{{ json }}</pre>
            }
        </div>
        <app-code></app-code>
    `
})
export class PersistDoc {
    diagram = viewChild.required<Diagram>('diagram');

    nodes = initialNodes();

    edges = initialEdges();

    viewport: DiagramViewport = { x: 24, y: 72, zoom: 1 };

    status = '';

    json = '';

    save() {
        const flow = this.diagram().toObject();
        this.json = JSON.stringify(flow, null, 2);
        try {
            localStorage.setItem(STORAGE_KEY, this.json);
            this.status = `Saved ${flow.nodes.length} nodes and ${flow.edges.length} edges`;
        } catch {
            this.status = 'The browser does not allow saving';
        }
    }

    restore() {
        try {
            const flow: DiagramFlow | null = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
            if (!flow) {
                this.status = 'Nothing saved yet';
                return;
            }
            this.nodes = flow.nodes;
            this.edges = flow.edges;
            this.viewport = flow.viewport;
            this.status = 'Restored';
        } catch {
            this.status = 'Nothing could be restored';
        }
    }

    reset() {
        this.nodes = initialNodes();
        this.edges = initialEdges();
        this.viewport = { x: 24, y: 72, zoom: 1 };
        this.json = '';
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch {
            // nothing saved
        }
        this.status = 'Reset';
    }
}
