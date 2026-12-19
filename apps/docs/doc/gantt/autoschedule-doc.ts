import { Component, signal } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { FormsModule } from '@angular/forms';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';

@Component({
    selector: 'autoschedule-doc',
    standalone: true,
    imports: [GanttModule, ToggleSwitchModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>autoSchedule</i>, on by default, a task never starts before its predecessors allow: moving or lengthening a task pushes its successors forward, and the task can not be dragged earlier than its predecessors. Tasks are never
                pulled back: when a task gets shorter or moves earlier, the tasks after it keep their dates. A task with <i>readonly: true</i> is never moved either: the dependency that would push it is drawn dashed and announced as not met. Each
                task moved this way is emitted by <i>taskChange</i> with the <i>schedule</i> cause, in the same undo step as the change that moved it.
            </p>
            <p>
                Without it, every task keeps its own dates, and a task that starts before its predecessors finish shows a negative slack in the critical path. The scheduler is exported as <i>scheduleGantt</i>, a pure function to compute the dates on
                a server or in a worker.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex items-center gap-2">
                <p-toggle-switch [(ngModel)]="auto" inputId="gantt-auto" />
                <label for="gantt-auto">Automatic scheduling</label>
            </div>
            <p-gantt [(tasks)]="tasks" [dependencies]="dependencies" [autoSchedule]="auto" [showCriticalPath]="true" [showToolbar]="false" scrollHeight="16rem" ariaLabel="Automatic scheduling" />
        </div>
        <app-code></app-code>
    `
})
export class AutoScheduleDoc {
    auto = true;

    tasks = signal<GanttTask[]>([
        { id: 'spec', name: 'Specification', start: this.day(0), duration: 4 },
        { id: 'api', name: 'API', start: this.day(4), duration: 5 },
        { id: 'ui', name: 'Interface', start: this.day(4), duration: 3 },
        { id: 'tests', name: 'End-to-end tests', start: this.day(11), duration: 3 }
    ]);

    dependencies: GanttDependency[] = [
        { id: 1, from: 'spec', to: 'api' },
        { id: 2, from: 'spec', to: 'ui' },
        { id: 3, from: 'api', to: 'tests' },
        { id: 4, from: 'ui', to: 'tests' }
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
