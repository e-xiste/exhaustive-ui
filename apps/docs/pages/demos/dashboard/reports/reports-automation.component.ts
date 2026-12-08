import { afterNextRender, ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import { MessageService } from '@exhaustive-ui/core/api';
import { Button } from '@exhaustive-ui/core/button';
import { Diagram, DiagramEdge, DiagramModule, DiagramNode, DiagramSelectionChangeEvent, layoutDiagram } from '@exhaustive-ui/core/diagram';
import { sparkles } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

interface Step {
    label: string;
    detail: string;
    kind: 'trigger' | 'ai' | 'human' | 'action';
}

const NODE_SIZE = { width: 200, height: 70 };

@Component({
    selector: 'dashboard-reports-automation',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Button, DiagramModule, SvgIcon],
    styles: `
        .rp-flow-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }
        .rp-flow {
            display: block;
            height: 26rem;
            margin-top: 14px;
            border: 1px solid var(--dash-line);
            border-radius: 14px;
            overflow: hidden;
        }
        .rp-node {
            width: 200px;
            box-sizing: border-box;
            padding: 10px 12px;
            border: 1px solid var(--dash-line-strong);
            border-radius: 12px;
            background: var(--dash-card-solid, var(--p-content-background));
            color: var(--dash-ink);
            font-size: 12.5px;
        }
        .rp-node-selected {
            border-color: var(--dash-primary);
            box-shadow: 0 0 0 2px var(--dash-primary);
        }
        .rp-node-kind {
            font-size: 10.5px;
            font-weight: 700;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            color: var(--dash-muted);
        }
        .rp-node-title {
            font-weight: 700;
            margin-top: 2px;
        }
        .rp-node-check {
            border-style: dashed;
        }
    `,
    template: `
        <article class="dash-card" aria-labelledby="rp-flow-title">
            <div class="dash-card-head">
                <div>
                    <h2 class="dash-card-title" id="rp-flow-title">Low stock reorder</h2>
                    <p class="dash-card-subtitle">Runs every night at 2:00. Drag the steps, connect them, select one for its details.</p>
                </div>
                <div class="rp-flow-actions">
                    <p-button label="Arrange" size="small" severity="secondary" [outlined]="true" (onClick)="arrange()" />
                    <p-button label="Test run" size="small" (onClick)="testRun()" />
                </div>
            </div>
            <p-diagram #diagram class="rp-flow" [(nodes)]="nodes" [(edges)]="edges" defaultEdgeType="step" [fitViewOnInit]="true" (onSelectionChange)="selected($event)" ariaLabel="Low stock reorder automation">
                <ng-template pDiagramNode="step" let-node let-selected="selected">
                    <div class="rp-node" [class.rp-node-selected]="selected">
                        <span pDiagramHandle type="target" position="left"></span>
                        <div class="rp-node-kind" [class.dash-ai-text]="node.data.kind === 'ai'">
                            @if (node.data.kind === 'ai') {
                                <svg pIcon [icon]="sparkles" aria-hidden="true" style="width:.75rem;height:.75rem;vertical-align:-1px"></svg>
                            }
                            {{ kinds[node.data.kind] }}
                        </div>
                        <div class="rp-node-title">{{ node.data.label }}</div>
                        <div class="dash-muted">{{ node.data.detail }}</div>
                        <span pDiagramHandle type="source" position="right"></span>
                    </div>
                </ng-template>
                <ng-template pDiagramNode="check" let-node let-selected="selected">
                    <div class="rp-node rp-node-check" [class.rp-node-selected]="selected">
                        <span pDiagramHandle type="target" position="left"></span>
                        <div class="rp-node-kind">{{ kinds[node.data.kind] }}</div>
                        <div class="rp-node-title">{{ node.data.label }}</div>
                        <div class="dash-muted">{{ node.data.detail }}</div>
                        <span pDiagramHandle type="source" position="right" handleId="yes" style="top: 35%"></span>
                        <span pDiagramHandle type="source" position="bottom" handleId="no"></span>
                    </div>
                </ng-template>
            </p-diagram>
            <p class="dash-muted" style="margin:12px 0 0" aria-live="polite">{{ selection() }}</p>
        </article>
    `
})
export class ReportsAutomation {
    private readonly messages = inject(MessageService);

    readonly diagram = viewChild.required<Diagram>('diagram');
    readonly sparkles = sparkles;
    readonly kinds: Record<Step['kind'], string> = { trigger: 'When', ai: 'AI assistant', human: 'You decide', action: 'Then' };
    readonly selection = signal('Nothing selected');

    edges: DiagramEdge[] = [
        { id: 'low-ai', source: 'low', target: 'ai' },
        { id: 'ai-approval', source: 'ai', target: 'approval' },
        { id: 'approval-po', source: 'approval', sourceHandle: 'yes', target: 'po', label: 'approved' },
        { id: 'approval-snooze', source: 'approval', sourceHandle: 'no', target: 'snooze', label: 'dismissed' },
        { id: 'po-email', source: 'po', target: 'email' }
    ];

    nodes: DiagramNode<Step>[] = layoutDiagram<Step>(
        [
            { id: 'low', type: 'step', position: { x: 0, y: 0 }, data: { label: 'Low stock', detail: 'Stock below the threshold', kind: 'trigger' } },
            { id: 'ai', type: 'step', position: { x: 0, y: 0 }, data: { label: 'Suggest a quantity', detail: 'From sales of the last 60 days', kind: 'ai' } },
            { id: 'approval', type: 'check', position: { x: 0, y: 0 }, data: { label: 'Approval', detail: 'Maud Renaud', kind: 'human' } },
            { id: 'po', type: 'step', position: { x: 0, y: 0 }, data: { label: 'Purchase order', detail: 'Created in the supplier file', kind: 'action' } },
            { id: 'email', type: 'step', position: { x: 0, y: 0 }, data: { label: 'Email the supplier', detail: 'PDF of the order attached', kind: 'action' } },
            { id: 'snooze', type: 'step', position: { x: 0, y: 0 }, data: { label: 'Ask again in 7 days', detail: 'Unless stock runs out', kind: 'action' } }
        ],
        this.edges,
        { layerGap: 70, nodeGap: 40, nodeSize: NODE_SIZE }
    );

    constructor() {
        // the tab panel gets its size after the first render: fit the steps again once it is laid out
        afterNextRender(() => setTimeout(() => this.diagram().fitView(), 120));
    }

    arrange() {
        this.diagram().layout({ layerGap: 70, nodeGap: 40 });
        setTimeout(() => this.diagram().fitView(), 60);
    }

    selected(event: DiagramSelectionChangeEvent<Step>) {
        const names = [...event.nodes.map((node) => node.data!.label), ...event.edges.map((edge) => edge.label ?? `${edge.source} to ${edge.target}`)];
        this.selection.set(names.length ? `Selected: ${names.join(', ')}` : 'Nothing selected');
    }

    testRun() {
        this.messages.add({ severity: 'info', summary: 'Test run', detail: 'Dune vase: 80 units suggested. The approval request is waiting in the assistant.', life: 3500 });
    }
}
