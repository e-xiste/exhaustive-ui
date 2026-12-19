import { Component } from '@angular/core';
import { GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    selector: 'hierarchy-doc',
    standalone: true,
    imports: [GanttModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The tasks are a flat list: <i>parent</i> holds the <i>id</i> of the summary task above. A summary task takes its dates from its children, and its progress is the progress of its children weighted by their durations.
                <i>expanded: false</i> collapses a summary task at first; the chevrons, the toolbar and the left and right arrows expand and collapse them, and <i>expandedChange</i> tells which one changed. <i>expandAll()</i>,
                <i>collapseAll()</i> and <i>select(id)</i>, which also expands the ancestors of the task, are public methods.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-gantt #gantt [tasks]="tasks" [showStatusBar]="false" scrollHeight="20rem" ariaLabel="Office move" (expandedChange)="last = $event.task.name + ($event.expanded ? ' expanded' : ' collapsed')" />
            <div class="flex flex-wrap items-center gap-2">
                <p-button label="Select Network" severity="secondary" size="small" (onClick)="gantt.select('network')" />
                <span class="text-sm text-surface-600 dark:text-surface-300" aria-live="polite">{{ last }}</span>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class HierarchyDoc {
    last = '';

    tasks: GanttTask[] = [
        { id: 'plan', name: 'Planning', start: this.day(0) },
        { id: 'lease', name: 'Sign the lease', parent: 'plan', start: this.day(0), duration: 3, progress: 100 },
        { id: 'layout', name: 'Floor layout', parent: 'plan', start: this.day(3), duration: 4, progress: 50 },
        { id: 'works', name: 'Works', start: this.day(7), expanded: false },
        { id: 'paint', name: 'Painting', parent: 'works', start: this.day(7), duration: 5 },
        { id: 'it', name: 'IT', parent: 'works', start: this.day(9) },
        { id: 'network', name: 'Network', parent: 'it', start: this.day(9), duration: 4 },
        { id: 'desks', name: 'Desks and screens', parent: 'it', start: this.day(12), duration: 3 },
        { id: 'move', name: 'Moving day', start: this.day(16), duration: 1 }
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
