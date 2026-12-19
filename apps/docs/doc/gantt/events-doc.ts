import { Component, signal } from '@angular/core';
import { GanttDependency, GanttModule, GanttSelectionChangeEvent, GanttTask, GanttTaskChangeEvent } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'events-doc',
    standalone: true,
    imports: [GanttModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>taskChange</i> is emitted for each task the chart changes, after the new array of tasks, with the task, its previous version and the cause: <i>drag</i>, <i>resize</i>, <i>progress</i>, <i>keyboard</i>, <i>edit</i> for a new name,
                <i>schedule</i> for a successor moved by the scheduler, <i>undo</i> or <i>redo</i>. <i>taskClick</i>, <i>taskDblClick</i> and <i>selectionChange</i> follow the mouse and the keyboard. Enter or F2 renames the selected task, and
                <i>readonly</i> on a task keeps it as it is, even for the scheduler: move Review later and Contract signed keeps its dates, its dependency is drawn dashed in the colour of the critical path and the change is announced as a dependency
                that is not met.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-gantt [(tasks)]="tasks" [dependencies]="dependencies" [showToolbar]="false" scrollHeight="14rem" ariaLabel="Events" (taskChange)="onChange($event)" (selectionChange)="onSelection($event)" />
            <ul class="m-0 p-0 list-none text-sm text-surface-600 dark:text-surface-300 flex flex-col gap-1" aria-label="Event log">
                @for (entry of log(); track $index) {
                    <li>{{ entry }}</li>
                }
            </ul>
        </div>
        <app-code></app-code>
    `
})
export class EventsDoc {
    tasks = signal<GanttTask[]>([
        { id: 1, name: 'Draft', start: this.day(0), duration: 3 },
        { id: 2, name: 'Review', start: this.day(3), duration: 2 },
        { id: 3, name: 'Contract signed', start: this.day(5), duration: 1, readonly: true }
    ]);

    dependencies: GanttDependency[] = [
        { id: 1, from: 1, to: 2 },
        { id: 2, from: 2, to: 3 }
    ];

    log = signal<string[]>([]);

    onChange(event: GanttTaskChangeEvent) {
        this.add(`taskChange ${event.task.name} (${event.cause})`);
    }

    onSelection(event: GanttSelectionChangeEvent) {
        this.add(`selectionChange ${event.task?.name ?? 'none'}`);
    }

    private add(entry: string) {
        this.log.update((log) => [entry, ...log].slice(0, 5));
    }

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
