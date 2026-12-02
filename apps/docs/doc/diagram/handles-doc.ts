import { Component } from '@angular/core';
import { DiagramConnection, DiagramEdge, DiagramModule, DiagramNode } from '@exhaustive-ui/core/diagram';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'handles-doc',
    standalone: true,
    imports: [DiagramModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A node can have several handles of the same type: name each one with <i>handleId</i>, and an edge picks them with <i>sourceHandle</i> and <i>targetHandle</i>. Without them, an edge uses the first handle of each type. A handle sits on
                the middle of its side; move it along the side with a style, such as <i>top: 30%</i>.
            </p>
            <p>
                <i>isValidConnection</i> receives the <i>source</i>, <i>sourceHandle</i>, <i>target</i> and <i>targetHandle</i> of a connection and tells whether it is allowed. A node is never connected to itself, and the same handles are never
                connected twice. While a connection is dragged, the handle under the pointer turns green or red; the refused targets are not offered in the keyboard list either. Here, a decision can only lead to an action, and its <i>yes</i> and
                <i>no</i> handles to one action each. Turn off <i>autoConnect</i> to add the edges yourself from <i>onConnect</i>, for example after asking for a label.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-diagram [(nodes)]="nodes" [(edges)]="edges" [isValidConnection]="isValid" fitViewOnInit ariaLabel="Approval" style="height: 22rem">
                <ng-template pDiagramNode="decision" let-node>
                    <div class="relative w-44 h-24 flex items-center justify-center rounded-border border border-surface bg-surface-0 dark:bg-surface-900">
                        <span pDiagramHandle type="target" position="left"></span>
                        <span class="font-semibold">{{ node.data.label }}</span>
                        <span class="absolute right-3 text-xs text-muted-color" style="top: 18%">yes</span>
                        <span class="absolute right-3 text-xs text-muted-color" style="top: 62%">no</span>
                        <span pDiagramHandle type="source" position="right" handleId="yes" style="top: 30%" ariaLabel="Connect Amount over 500 when yes"></span>
                        <span pDiagramHandle type="source" position="right" handleId="no" style="top: 72%" ariaLabel="Connect Amount over 500 when no"></span>
                    </div>
                </ng-template>
            </p-diagram>
        </div>
        <app-code></app-code>
    `
})
export class HandlesDoc {
    nodes: DiagramNode[] = [
        { id: 'request', position: { x: 0, y: 40 }, data: { label: 'Expense request' } },
        { id: 'amount', type: 'decision', position: { x: 230, y: 20 }, data: { label: 'Amount over 500?' } },
        { id: 'manager', position: { x: 480, y: -40 }, data: { label: 'Ask the manager' } },
        { id: 'pay', position: { x: 480, y: 120 }, data: { label: 'Pay' } }
    ];

    edges: DiagramEdge[] = [
        { id: 'request-amount', source: 'request', target: 'amount' },
        { id: 'amount-manager', source: 'amount', sourceHandle: 'yes', target: 'manager', label: 'yes' }
    ];

    isValid = (connection: DiagramConnection) => {
        if (connection.source !== 'amount') {
            return true;
        }
        const action = connection.target === 'manager' || connection.target === 'pay';
        const used = this.edges.some((edge) => edge.source === 'amount' && edge.sourceHandle === connection.sourceHandle);
        return action && !used;
    };
}
