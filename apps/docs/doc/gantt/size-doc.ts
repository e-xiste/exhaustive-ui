import { Component } from '@angular/core';
import { GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'size-doc',
    standalone: true,
    imports: [GanttModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>size</i> sets the height of the rows: 30 pixels when <i>small</i>, 36 by default and 42 when <i>large</i>, or any height with <i>rowHeight</i>. <i>showToolbar</i>, <i>showStatusBar</i> and <i>showToday</i> hide the parts a compact
                chart does not need, and <i>scrollHeight</i> limits its height.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <p-gantt [tasks]="tasks" size="small" [showToolbar]="false" [showStatusBar]="false" scrollHeight="10rem" ariaLabel="Small plan" />
            <p-gantt [tasks]="tasks" size="large" [showStatusBar]="false" [showToday]="false" scrollHeight="14rem" ariaLabel="Large plan" />
        </div>
        <app-code></app-code>
    `
})
export class SizeDoc {
    tasks: GanttTask[] = [
        { id: 1, name: 'Kick-off', start: this.day(0), duration: 1, progress: 100 },
        { id: 2, name: 'Prototype', start: this.day(1), duration: 6, progress: 50 },
        { id: 3, name: 'User tests', start: this.day(7), duration: 3 }
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
