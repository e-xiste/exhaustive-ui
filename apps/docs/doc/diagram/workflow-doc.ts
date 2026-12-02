import { Component, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { Diagram, DiagramEdge, DiagramModule, DiagramNode, DiagramSelectionChangeEvent, layoutDiagram } from '@exhaustive-ui/core/diagram';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Task {
    label: string;
    owner: string;
}

@Component({
    selector: 'workflow-doc',
    standalone: true,
    imports: [DiagramModule, ButtonModule, ToggleSwitchModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                An order workflow with two node types, a branch on the stock and a loop back after a reorder. <i>layout()</i> places the nodes in layers that follow the edges, from left to right or from top to bottom with <i>direction</i>, using
                their measured sizes; the edges that close a loop are ignored. The same layered layout is exported as <i>layoutDiagram(nodes, edges, options)</i> to place nodes before the first render, on the server too.
            </p>
            <p>
                New steps are added by updating <i>nodes</i>; <i>onSelectionChange</i> gives the selected nodes and edges, here shown under the diagram. With <i>readonly</i>, the diagram can still be panned, zoomed and read, but nodes can not be
                moved, connected or deleted.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex flex-wrap items-center gap-2 mb-4">
                <p-button label="Arrange" severity="secondary" size="small" (onClick)="arrange()" />
                <p-button label="Add a step" severity="secondary" size="small" [disabled]="readonly" (onClick)="add()" />
                <div class="flex items-center gap-2 ml-2">
                    <p-toggle-switch [(ngModel)]="readonly" inputId="diagram-workflow-readonly" />
                    <label for="diagram-workflow-readonly">Read only</label>
                </div>
            </div>
            <p-diagram #diagram [(nodes)]="nodes" [(edges)]="edges" [readonly]="readonly" defaultEdgeType="step" fitViewOnInit showMinimap (onSelectionChange)="selected($event)" ariaLabel="Order workflow" style="height: 28rem">
                <ng-template pDiagramNode="task" let-node let-selected="selected">
                    <div class="w-48 rounded-border border bg-surface-0 dark:bg-surface-900 px-3 py-2" [class.border-surface]="!selected" [class.border-primary]="selected">
                        <span pDiagramHandle type="target" position="left"></span>
                        <div class="font-semibold">{{ node.data.label }}</div>
                        <div class="text-sm text-muted-color">{{ node.data.owner }}</div>
                        <span pDiagramHandle type="source" position="right"></span>
                    </div>
                </ng-template>
                <ng-template pDiagramNode="check" let-node let-selected="selected">
                    <div class="w-40 rounded-border border-2 border-dashed bg-surface-0 dark:bg-surface-900 px-3 py-2 text-center" [class.border-surface]="!selected" [class.border-primary]="selected">
                        <span pDiagramHandle type="target" position="left"></span>
                        <div class="font-semibold">{{ node.data.label }}</div>
                        <span pDiagramHandle type="source" position="right" handleId="yes" style="top: 30%"></span>
                        <span pDiagramHandle type="source" position="bottom" handleId="no"></span>
                    </div>
                </ng-template>
            </p-diagram>
            <p class="mt-4 mb-0 text-sm text-muted-color" aria-live="polite">{{ selection }}</p>
        </div>
        <app-code></app-code>
    `
})
export class WorkflowDoc {
    diagram = viewChild.required<Diagram>('diagram');

    readonly = false;

    selection = 'Nothing selected';

    count = 0;

    nodes: DiagramNode<Task>[] = [
        { id: 'received', type: 'task', position: { x: 0, y: 0 }, data: { label: 'Order received', owner: 'Shop' } },
        { id: 'stock', type: 'check', position: { x: 0, y: 0 }, data: { label: 'In stock?', owner: 'Warehouse' } },
        { id: 'pack', type: 'task', position: { x: 0, y: 0 }, data: { label: 'Pick and pack', owner: 'Warehouse' } },
        { id: 'ship', type: 'task', position: { x: 0, y: 0 }, data: { label: 'Ship', owner: 'Carrier' } },
        { id: 'notify', type: 'task', position: { x: 0, y: 0 }, data: { label: 'Notify the customer', owner: 'Shop' } },
        { id: 'reorder', type: 'task', position: { x: 0, y: 0 }, data: { label: 'Reorder from supplier', owner: 'Purchasing' } }
    ];

    edges: DiagramEdge[] = [
        { id: 'received-stock', source: 'received', target: 'stock' },
        { id: 'stock-pack', source: 'stock', sourceHandle: 'yes', target: 'pack', label: 'in stock' },
        { id: 'stock-reorder', source: 'stock', sourceHandle: 'no', target: 'reorder', label: 'out of stock' },
        { id: 'reorder-stock', source: 'reorder', target: 'stock', type: 'bezier', animated: true },
        { id: 'pack-ship', source: 'pack', target: 'ship' },
        { id: 'ship-notify', source: 'ship', target: 'notify' }
    ];

    constructor() {
        // the positions come from the layered layout, measured nodes are placed again with arrange()
        this.nodes = layoutNodes(this.nodes, this.edges);
    }

    arrange() {
        this.diagram().layout({ layerGap: 70, nodeGap: 40 });
        requestAnimationFrame(() => this.diagram().fitView());
    }

    add() {
        const id = `step-${++this.count}`;
        const view = this.diagram().viewport();
        this.nodes = [...this.nodes, { id, type: 'task', position: { x: (40 - view.x) / view.zoom, y: (40 - view.y) / view.zoom }, data: { label: `New step ${this.count}`, owner: 'Unassigned' } }];
    }

    selected(event: DiagramSelectionChangeEvent<Task>) {
        const names = [...event.nodes.map((node) => node.data!.label), ...event.edges.map((edge) => edge.label ?? `${edge.source} to ${edge.target}`)];
        this.selection = names.length ? `Selected: ${names.join(', ')}` : 'Nothing selected';
    }
}

function layoutNodes(nodes: DiagramNode<Task>[], edges: DiagramEdge[]) {
    return layoutDiagram(nodes, edges, { layerGap: 70, nodeGap: 40, nodeSize: (node) => (node.type === 'check' ? { width: 160, height: 48 } : { width: 192, height: 62 }) });
}
