import { Component, signal } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [GanttModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Gantt shows the <i>tasks</i> of a project in a tree beside a timeline. A task has an <i>id</i>, a <i>name</i>, a <i>start</i> date and a <i>duration</i> in working days, or an <i>end</i> date; <i>parent</i> places it under a summary
                task, and <i>progress</i> is its percentage done. <i>dependencies</i> link the tasks: here every task starts at the beginning of the project, and the scheduler moves each one after its predecessors.
            </p>
            <p>
                Drag a bar to move it, its end to change its duration and the handle under it to change its progress; the dates snap to working days, and the tasks that follow move with it. <i>[(tasks)]</i> and <i>[(dependencies)]</i> receive a new
                array at each change. The toolbar changes the time scale, shows the critical path and exports the chart; the status bar describes the selected task.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-gantt [(tasks)]="tasks" [(dependencies)]="dependencies" ariaLabel="Website relaunch" fileName="website-relaunch" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    tasks = signal<GanttTask[]>([
        { id: 'discovery', name: 'Discovery', start: this.day(0) },
        { id: 'interviews', name: 'Stakeholder interviews', parent: 'discovery', start: this.day(0), duration: 5, progress: 100 },
        { id: 'audit', name: 'Audit of the current site', parent: 'discovery', start: this.day(0), duration: 4, progress: 100 },
        { id: 'brief', name: 'Brief approved', parent: 'discovery', start: this.day(0), type: 'milestone' },
        { id: 'design', name: 'Design', start: this.day(0) },
        { id: 'wireframes', name: 'Wireframes', parent: 'design', start: this.day(0), duration: 6, progress: 60 },
        { id: 'visual', name: 'Visual design', parent: 'design', start: this.day(0), duration: 8, progress: 10 },
        { id: 'review', name: 'Design review', parent: 'design', start: this.day(0), type: 'milestone' },
        { id: 'build', name: 'Build', start: this.day(0) },
        { id: 'frontend', name: 'Front-end development', parent: 'build', start: this.day(0), duration: 12 },
        { id: 'content', name: 'Content migration', parent: 'build', start: this.day(0), duration: 7, progress: 40 },
        { id: 'qa', name: 'QA and accessibility', parent: 'build', start: this.day(0), duration: 5 },
        { id: 'launch', name: 'Launch', start: this.day(0), type: 'milestone' }
    ]);

    dependencies = signal<GanttDependency[]>([
        { id: 1, from: 'interviews', to: 'audit', type: 'SS', lag: 2 },
        { id: 2, from: 'interviews', to: 'brief' },
        { id: 3, from: 'audit', to: 'brief' },
        { id: 4, from: 'brief', to: 'wireframes' },
        { id: 5, from: 'wireframes', to: 'visual' },
        { id: 6, from: 'visual', to: 'review' },
        { id: 7, from: 'review', to: 'frontend' },
        { id: 8, from: 'brief', to: 'content' },
        { id: 9, from: 'frontend', to: 'qa' },
        { id: 10, from: 'content', to: 'qa' },
        { id: 11, from: 'qa', to: 'launch' }
    ]);

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
