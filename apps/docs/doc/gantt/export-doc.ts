import { Component } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    selector: 'export-doc',
    standalone: true,
    imports: [GanttModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The toolbar buttons download the chart. <i>exportPng(fileName)</i> draws the whole plan, every expanded row and the whole time range, in a canvas from the model, without capturing the page, in the colors of the theme.
                <i>exportXlsx(fileName)</i> writes an Excel workbook with the names indented by level, the dates, the durations, the progress and the predecessors with their type and lag; <i>toXlsxSheet()</i> returns that sheet for a workbook of your
                own, and <i>drawCanvas()</i> the canvas.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex gap-2">
                <p-button label="PNG" icon="pi pi-image" severity="secondary" size="small" (onClick)="gantt.exportPng('release-plan')" />
                <p-button label="Excel" icon="pi pi-file-excel" severity="secondary" size="small" (onClick)="gantt.exportXlsx('release-plan')" />
            </div>
            <p-gantt #gantt [tasks]="tasks" [dependencies]="dependencies" [showToolbar]="false" scrollHeight="14rem" ariaLabel="Release plan" />
        </div>
        <app-code></app-code>
    `
})
export class ExportDoc {
    tasks: GanttTask[] = [
        { id: 'p', name: 'Release 3.0', start: this.day(0) },
        { id: 1, name: 'Features', parent: 'p', start: this.day(0), duration: 10, progress: 80 },
        { id: 2, name: 'Documentation', parent: 'p', start: this.day(0), duration: 4, progress: 30 },
        { id: 3, name: 'Release', parent: 'p', start: this.day(0), type: 'milestone' }
    ];

    dependencies: GanttDependency[] = [
        { id: 1, from: 1, to: 2, type: 'FF' },
        { id: 2, from: 2, to: 3 }
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
