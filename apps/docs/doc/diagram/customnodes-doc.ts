import { Component } from '@angular/core';
import { DiagramEdge, DiagramModule, DiagramNode } from '@exhaustive-ui/core/diagram';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Step {
    label: string;
    detail: string;
}

@Component({
    selector: 'customnodes-doc',
    standalone: true,
    imports: [DiagramModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A node is drawn by the template of its <i>type</i>: write <i>&lt;ng-template pDiagramNode="trigger" let-node&gt;</i> for the nodes of type <i>trigger</i>, and <i>&lt;ng-template pDiagramNode let-node&gt;</i> for the nodes without a
                type. The template receives the node as the implicit variable, its <i>data</i>, its <i>label</i> and the <i>selected</i> and <i>dragging</i> flags. Give the template a size, or set <i>width</i> and <i>height</i> on the node.
            </p>
            <p>
                Place the connection handles with the <i>pDiagramHandle</i> directive: a <i>source</i> handle starts connections, a <i>target</i> handle receives them, and <i>position</i> puts it on the top, right, bottom or left side. A node without
                handles can not be connected. The buttons, links and fields of a template work as usual and never start a drag; add the <i>p-diagram-nodrag</i> class to any other element that must not drag the node.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-diagram [(nodes)]="nodes" [(edges)]="edges" fitViewOnInit ariaLabel="Automation" style="height: 22rem">
                <ng-template pDiagramNode="trigger" let-node let-selected="selected">
                    <div class="w-56 rounded-border border border-surface bg-surface-0 dark:bg-surface-900 shadow-sm" [class.border-primary]="selected">
                        <div class="px-3 py-1 text-xs font-semibold uppercase tracking-wide bg-primary text-primary-contrast rounded-t-[inherit]">Trigger</div>
                        <div class="px-3 py-2">
                            <div class="font-semibold">{{ node.data.label }}</div>
                            <div class="text-sm text-muted-color">{{ node.data.detail }}</div>
                        </div>
                        <span pDiagramHandle type="source" position="right"></span>
                    </div>
                </ng-template>
                <ng-template pDiagramNode="action" let-node let-selected="selected">
                    <div class="w-56 rounded-border border border-surface bg-surface-0 dark:bg-surface-900 shadow-sm" [class.border-primary]="selected">
                        <span pDiagramHandle type="target" position="left"></span>
                        <div class="px-3 py-1 text-xs font-semibold uppercase tracking-wide bg-surface-100 dark:bg-surface-800 rounded-t-[inherit]">Action</div>
                        <div class="px-3 py-2">
                            <div class="font-semibold">{{ node.data.label }}</div>
                            <div class="text-sm text-muted-color">{{ node.data.detail }}</div>
                        </div>
                        <span pDiagramHandle type="source" position="right"></span>
                    </div>
                </ng-template>
            </p-diagram>
        </div>
        <app-code></app-code>
    `
})
export class CustomNodesDoc {
    nodes: DiagramNode<Step>[] = [
        { id: 'form', type: 'trigger', position: { x: 0, y: 60 }, data: { label: 'Form submitted', detail: 'Contact form' } },
        { id: 'crm', type: 'action', position: { x: 300, y: 0 }, data: { label: 'Create a contact', detail: 'In the CRM' } },
        { id: 'mail', type: 'action', position: { x: 300, y: 140 }, data: { label: 'Send an email', detail: 'Welcome template' } }
    ];

    edges: DiagramEdge[] = [
        { id: 'form-crm', source: 'form', target: 'crm' },
        { id: 'form-mail', source: 'form', target: 'mail' }
    ];
}
