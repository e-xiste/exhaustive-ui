import { ChooseDoc } from '@/doc/dashboardgrid/choose-doc';
import { AccessibilityDoc } from '@/doc/dashboardgrid/accessibility-doc';
import { AddRemoveDoc } from '@/doc/dashboardgrid/addremove-doc';
import { BasicDoc } from '@/doc/dashboardgrid/basic-doc';
import { DragHandleDoc } from '@/doc/dashboardgrid/draghandle-doc';
import { ImportDoc } from '@/doc/dashboardgrid/import-doc';
import { PersistDoc } from '@/doc/dashboardgrid/persist-doc';
import { ResizeDoc } from '@/doc/dashboardgrid/resize-doc';
import { ResponsiveDoc } from '@/doc/dashboardgrid/responsive-doc';
import { StaticDoc } from '@/doc/dashboardgrid/static-doc';
import { PTComponent } from '@/doc/dashboardgrid/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Dashboard Grid Component - ExhaustiveUI"
        header="DashboardGrid"
        description="DashboardGrid lays out tiles on a grid. In edit mode the tiles are dragged and resized with the mouse, a finger or the keyboard, the other tiles make room, and every move is announced to screen readers. The layout adapts to the width of the grid, renders on the server and has no dependency."
        [docs]="docs"
        [apiDocs]="['DashboardGrid']"
        [ptDocs]="ptComponent"
        themeDocs="dashboardgrid"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class DashboardGridDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'draghandle', label: 'Drag Handle', component: DragHandleDoc },
        { id: 'resize', label: 'Resize and Compaction', component: ResizeDoc },
        { id: 'static', label: 'Static Tiles', component: StaticDoc },
        { id: 'responsive', label: 'Responsive', component: ResponsiveDoc },
        { id: 'addremove', label: 'Add and Remove', component: AddRemoveDoc },
        { id: 'persist', label: 'Saving the Layout', component: PersistDoc },
        {
            id: 'choose',
            label: 'Which One to Choose',
            component: ChooseDoc
        },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
