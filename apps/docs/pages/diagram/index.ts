import { AccessibilityDoc } from '@/doc/diagram/accessibility-doc';
import { BasicDoc } from '@/doc/diagram/basic-doc';
import { ControlsDoc } from '@/doc/diagram/controls-doc';
import { CustomNodesDoc } from '@/doc/diagram/customnodes-doc';
import { EdgesDoc } from '@/doc/diagram/edges-doc';
import { HandlesDoc } from '@/doc/diagram/handles-doc';
import { ImportDoc } from '@/doc/diagram/import-doc';
import { LimitationsDoc } from '@/doc/diagram/limitations-doc';
import { PersistDoc } from '@/doc/diagram/persist-doc';
import { WorkflowDoc } from '@/doc/diagram/workflow-doc';
import { PTComponent } from '@/doc/diagram/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Diagram Component - ExhaustiveUI"
        header="Diagram"
        description="Diagram is a node-based flow editor for workflows, automations and pipelines: nodes drawn by your templates, connected by edges on a canvas that pans and zooms. Nodes are moved, connected and deleted with the mouse, a finger or the keyboard alone, every change is announced to screen readers, and a list of the nodes and their connections is always available. It renders on the server and has no dependency."
        [docs]="docs"
        [apiDocs]="['Diagram', 'DiagramHandle', 'DiagramNodeTemplate']"
        [ptDocs]="ptComponent"
        themeDocs="diagram"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class DiagramDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'customnodes', label: 'Custom Nodes', component: CustomNodesDoc },
        { id: 'handles', label: 'Handles and Validation', component: HandlesDoc },
        { id: 'edges', label: 'Edge Types and Labels', component: EdgesDoc },
        { id: 'controls', label: 'Controls, Minimap and Background', component: ControlsDoc },
        { id: 'persist', label: 'Save and Restore', component: PersistDoc },
        { id: 'workflow', label: 'Workflow', component: WorkflowDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc },
        { id: 'limitations', label: 'Known Limitations', component: LimitationsDoc }
    ];
}
