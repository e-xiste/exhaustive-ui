import { Component } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'criticalpath-doc',
    standalone: true,
    imports: [GanttModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The critical path is the chain of tasks that sets the end of the project: a delay on any of them delays the launch. <i>showCriticalPath</i>, two-way bindable and toggled by the toolbar, highlights these tasks and their dependencies.
                The slack of a task is the number of working days it can slip without delaying the end; the status bar and the description read by screen readers give it.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-gantt [tasks]="tasks" [dependencies]="dependencies" [(showCriticalPath)]="critical" ariaLabel="Website relaunch, critical path" />
        </div>
        <app-code></app-code>
    `
})
export class CriticalPathDoc {
    critical = true;

    tasks: GanttTask[] = [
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
    ];

    dependencies: GanttDependency[] = [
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
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
