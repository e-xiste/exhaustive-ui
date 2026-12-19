import { Component, signal } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    selector: 'undoredo-doc',
    standalone: true,
    imports: [GanttModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Every change made in the chart is one step of the history, with the successors it pushed: Ctrl Z undoes it and Ctrl Y or Ctrl Shift Z redoes it, and the <i>undo()</i> and <i>redo()</i> methods do the same from your own buttons. The
                history keeps the last 200 steps; <i>canUndo()</i> and <i>canRedo()</i> are signals. New arrays given to <i>tasks</i> or <i>dependencies</i> from outside clear it, and nothing is undone while the chart is read-only or disabled.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex gap-2">
                <p-button label="Undo" icon="pi pi-undo" severity="secondary" size="small" [disabled]="!gantt.canUndo()" (onClick)="gantt.undo()" />
                <p-button label="Redo" icon="pi pi-refresh" severity="secondary" size="small" [disabled]="!gantt.canRedo()" (onClick)="gantt.redo()" />
            </div>
            <p-gantt #gantt [(tasks)]="tasks" [dependencies]="dependencies" [showToolbar]="false" scrollHeight="14rem" ariaLabel="Undo and redo" />
        </div>
        <app-code></app-code>
    `
})
export class UndoRedoDoc {
    tasks = signal<GanttTask[]>([
        { id: 1, name: 'Shoot', start: this.day(0), duration: 3 },
        { id: 2, name: 'Edit', start: this.day(3), duration: 5 },
        { id: 3, name: 'Premiere', start: this.day(8), type: 'milestone' }
    ]);

    dependencies: GanttDependency[] = [
        { id: 1, from: 1, to: 2 },
        { id: 2, from: 2, to: 3 }
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
