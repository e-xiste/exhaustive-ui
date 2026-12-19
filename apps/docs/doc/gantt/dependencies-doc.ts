import { Component, signal } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'dependencies-doc',
    standalone: true,
    imports: [GanttModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A dependency links a predecessor, <i>from</i>, to a successor, <i>to</i>. Its <i>type</i> is <i>FS</i> by default, finish to start: the successor starts after the predecessor finishes. <i>SS</i> starts it after the predecessor starts,
                <i>FF</i> finishes it after the predecessor finishes and <i>SF</i> finishes it after the predecessor starts. <i>lag</i> adds working days, or overlaps the tasks when it is negative.
            </p>
            <p>
                To link two tasks with the mouse, drag the dot at the end of a bar onto another bar: dropped on the start of the target it makes a finish to start dependency, on its end a finish to finish one; from the dot at the start of a bar it
                makes start to start or start to finish ones. With the keyboard, Shift F10 opens the menu of the selected task, and its Link to item opens a dialog to choose the successor, the type and the lag. Click an arrow and press Delete to
                remove it, or use the menu. A dependency that would make a cycle is refused and the reason is announced; <i>dependencyCreate</i> and <i>dependencyDelete</i> can refuse a change with <i>preventDefault()</i>.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-gantt [(tasks)]="tasks" [(dependencies)]="dependencies" [showToolbar]="false" scrollHeight="20rem" ariaLabel="Dependency types" />
        </div>
        <app-code></app-code>
    `
})
export class DependenciesDoc {
    tasks = signal<GanttTask[]>([
        { id: 'a', name: 'Foundations', start: this.day(0), duration: 5 },
        { id: 'b', name: 'Walls (finish to start, lag 2)', start: this.day(0), duration: 4 },
        { id: 'c', name: 'Plumbing (start to start, lag 1)', start: this.day(0), duration: 6 },
        { id: 'd', name: 'Inspection (finish to finish)', start: this.day(0), duration: 2 },
        { id: 'e', name: 'Site security (start to finish)', start: this.day(0), duration: 3 },
        { id: 'f', name: 'Roof (finish to start, lag -1)', start: this.day(0), duration: 3 }
    ]);

    dependencies = signal<GanttDependency[]>([
        { id: 1, from: 'a', to: 'b', type: 'FS', lag: 2 },
        { id: 2, from: 'b', to: 'c', type: 'SS', lag: 1 },
        { id: 3, from: 'c', to: 'd', type: 'FF' },
        { id: 4, from: 'c', to: 'e', type: 'SF' },
        { id: 5, from: 'b', to: 'f', type: 'FS', lag: -1 }
    ]);

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
