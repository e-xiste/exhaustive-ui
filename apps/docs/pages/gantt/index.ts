import { AccessibilityDoc } from '@/doc/gantt/accessibility-doc';
import { AutoScheduleDoc } from '@/doc/gantt/autoschedule-doc';
import { BasicDoc } from '@/doc/gantt/basic-doc';
import { CalendarDoc } from '@/doc/gantt/calendar-doc';
import { CriticalPathDoc } from '@/doc/gantt/criticalpath-doc';
import { DependenciesDoc } from '@/doc/gantt/dependencies-doc';
import { EventsDoc } from '@/doc/gantt/events-doc';
import { ExportDoc } from '@/doc/gantt/export-doc';
import { HierarchyDoc } from '@/doc/gantt/hierarchy-doc';
import { ImportDoc } from '@/doc/gantt/import-doc';
import { LargeDataDoc } from '@/doc/gantt/largedata-doc';
import { MilestonesDoc } from '@/doc/gantt/milestones-doc';
import { ReadonlyDoc } from '@/doc/gantt/readonly-doc';
import { RtlDoc } from '@/doc/gantt/rtl-doc';
import { SizeDoc } from '@/doc/gantt/size-doc';
import { TemplateDoc } from '@/doc/gantt/template-doc';
import { UndoRedoDoc } from '@/doc/gantt/undoredo-doc';
import { ViewModesDoc } from '@/doc/gantt/viewmodes-doc';
import { PTComponent } from '@/doc/gantt/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Gantt Chart Component - ExhaustiveUI"
        header="Gantt"
        description="Gantt is a keyboard-first project planning chart: a task tree beside a timeline, summary tasks and milestones, the four dependency types with lags, automatic scheduling on a working calendar, the critical path, drag and resize snapped to working days, undo and redo, 10,000 virtualized tasks, and PNG and Excel exports. It has no dependency."
        [docs]="docs"
        [apiDocs]="['Gantt']"
        [ptDocs]="ptComponent"
        themeDocs="gantt"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class GanttDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'hierarchy', label: 'Tasks and Hierarchy', component: HierarchyDoc },
        { id: 'milestones', label: 'Milestones', component: MilestonesDoc },
        { id: 'dependencies', label: 'Dependencies', component: DependenciesDoc },
        { id: 'autoschedule', label: 'Automatic Scheduling', component: AutoScheduleDoc },
        { id: 'calendar', label: 'Working Calendar', component: CalendarDoc },
        { id: 'criticalpath', label: 'Critical Path', component: CriticalPathDoc },
        { id: 'viewmodes', label: 'View Modes', component: ViewModesDoc },
        { id: 'template', label: 'Columns and Templates', component: TemplateDoc },
        { id: 'events', label: 'Editing and Events', component: EventsDoc },
        { id: 'undoredo', label: 'Undo and Redo', component: UndoRedoDoc },
        { id: 'export', label: 'Export', component: ExportDoc },
        { id: 'largedata', label: 'Large Data', component: LargeDataDoc },
        { id: 'readonly', label: 'Readonly and Disabled', component: ReadonlyDoc },
        { id: 'size', label: 'Size', component: SizeDoc },
        { id: 'rtl', label: 'Right to Left', component: RtlDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
