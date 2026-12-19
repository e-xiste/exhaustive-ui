import { Component } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'milestones-doc',
    standalone: true,
    imports: [GanttModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A task with <i>type: 'milestone'</i> is a point in time, drawn as a diamond: it has no duration and marks the end of its day. A milestone can be the successor or the predecessor of any task, and it moves with the keyboard and the
                mouse like a bar. <i>color</i> gives a task bar its own color, and <i>cssClass</i> adds a class to its row and its bar.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-gantt [tasks]="tasks" [dependencies]="dependencies" [showToolbar]="false" scrollHeight="16rem" ariaLabel="Product release" />
        </div>
        <app-code></app-code>
    `
})
export class MilestonesDoc {
    tasks: GanttTask[] = [
        { id: 'beta', name: 'Beta', start: this.day(0), duration: 8, progress: 70, color: '#6366f1' },
        { id: 'freeze', name: 'Code freeze', start: this.day(0), type: 'milestone' },
        { id: 'rc', name: 'Release candidate', start: this.day(0), duration: 4 },
        { id: 'release', name: 'Release', start: this.day(0), type: 'milestone' }
    ];

    dependencies: GanttDependency[] = [
        { id: 1, from: 'beta', to: 'freeze' },
        { id: 2, from: 'freeze', to: 'rc' },
        { id: 3, from: 'rc', to: 'release' }
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
