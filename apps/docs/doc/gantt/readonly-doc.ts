import { Component } from '@angular/core';
import { GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'readonly-doc',
    standalone: true,
    imports: [GanttModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p><i>readonly</i> keeps the plan as it is while the tasks can still be selected, read, expanded and exported. <i>disabled</i> takes the whole chart out of the tab order. A single task is protected with <i>readonly: true</i>.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <p-gantt [tasks]="tasks" [readonly]="true" [showStatusBar]="false" scrollHeight="12rem" ariaLabel="Read-only plan" />
            <p-gantt [tasks]="tasks" [disabled]="true" [showStatusBar]="false" scrollHeight="12rem" ariaLabel="Disabled plan" />
        </div>
        <app-code></app-code>
    `
})
export class ReadonlyDoc {
    tasks: GanttTask[] = [
        { id: 1, name: 'Collect the data', start: this.day(0), duration: 4, progress: 100 },
        { id: 2, name: 'Analysis', start: this.day(4), duration: 5, progress: 40 },
        { id: 3, name: 'Report', start: this.day(9), type: 'milestone' }
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
