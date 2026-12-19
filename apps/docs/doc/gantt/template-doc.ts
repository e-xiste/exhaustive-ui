import { Component } from '@angular/core';
import { GanttColumn, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [GanttModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>columns</i> chooses the columns of the task list: the built-in fields <i>name</i>, <i>start</i>, <i>end</i>, <i>duration</i>, <i>progress</i> and <i>predecessors</i>, or any property of the task or of its <i>data</i>, with a
                <i>header</i> and a <i>width</i> in pixels. The column without a width takes the remaining room, and the splitter between the list and the timeline, or <i>[(listWidth)]</i>, resizes the list.
            </p>
            <p>
                The <i>cell</i> template renders the cells, or only those of a column when given to its <i>template</i>; <i>taskBar</i> replaces the content of the bars, <i>tooltip</i> the tooltip shown while dragging, and <i>toolbarStart</i> and
                <i>toolbarEnd</i> add content to the toolbar.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-gantt [tasks]="tasks" [columns]="columns" [listWidth]="460" [showStatusBar]="false" scrollHeight="18rem" ariaLabel="Templates">
                <ng-template #toolbarStart>
                    <span class="font-semibold me-2">Sprint 14</span>
                </ng-template>
                <ng-template #cell let-task let-column="column" let-text="text">
                    @if (column.field === 'owner') {
                        <span class="inline-flex items-center gap-2">
                            <span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-surface-200 dark:bg-surface-700 text-xs font-semibold" aria-hidden="true">{{ text.charAt(0) }}</span>
                            {{ text }}
                        </span>
                    } @else {
                        {{ text }}
                    }
                </ng-template>
                <ng-template #taskBar let-progress="progress">
                    <span class="absolute inset-x-0 bottom-0 h-1 overflow-hidden rounded-b-[inherit]">
                        <span class="block h-full bg-primary" [style.width.%]="progress"></span>
                    </span>
                    <span class="relative block text-xs font-medium px-2 leading-[18px]">{{ progress }}%</span>
                </ng-template>
            </p-gantt>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    columns: GanttColumn[] = [
        { field: 'name', header: 'Story' },
        { field: 'owner', header: 'Owner', width: 120 },
        { field: 'end', width: 100 },
        { field: 'progress', width: 80 }
    ];

    tasks: GanttTask[] = [
        { id: 1, name: 'Sign in with a passkey', start: this.day(0), duration: 4, progress: 100, data: { owner: 'Amara' } },
        { id: 2, name: 'Export to PDF', start: this.day(2), duration: 6, progress: 50, data: { owner: 'Lucas' } },
        { id: 3, name: 'Dark theme', start: this.day(5), duration: 5, progress: 20, data: { owner: 'Mei' } },
        { id: 4, name: 'Search filters', start: this.day(8), duration: 4, progress: 0, data: { owner: 'Noah' } }
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
