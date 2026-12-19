# Angular Gantt Chart Component

Gantt is a keyboard-first project planning chart: a task tree beside a timeline, summary tasks and milestones, the four dependency types with lags, automatic scheduling on a working calendar, the critical path, drag and resize snapped to working days, undo and redo, 10,000 virtualized tasks, and PNG and Excel exports. It has no dependency.

## Basic

Gantt shows the tasks of a project in a tree beside a timeline. A task has an id , a name , a start date and a duration in working days, or an end date; parent places it under a summary task, and progress is its percentage done. dependencies link the tasks: here every task starts at the beginning of the project, and the scheduler moves each one after its predecessors. Drag a bar to move it, its end to change its duration and the handle under it to change its progress; the dates snap to working days, and the tasks that follow move with it. [(tasks)] and [(dependencies)] receive a new array at each change. The toolbar changes the time scale, shows the critical path and exports the chart; the status bar describes the selected task.

```typescript
import { Component, signal } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';

@Component({
    template: `
        <div class="card">
            <p-gantt [(tasks)]="tasks" [(dependencies)]="dependencies" ariaLabel="Website relaunch" fileName="website-relaunch" />
        </div>
    `,
    standalone: true,
    imports: [GanttModule]
})
export class GanttBasicDemo {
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
```

## Tasks and Hierarchy

The tasks are a flat list: parent holds the id of the summary task above. A summary task takes its dates from its children, and its progress is the progress of its children weighted by their durations. expanded: false collapses a summary task at first; the chevrons, the toolbar and the left and right arrows expand and collapse them, and expandedChange tells which one changed. expandAll() , collapseAll() and select(id) , which also expands the ancestors of the task, are public methods.

```typescript
import { Component } from '@angular/core';
import { GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-gantt #gantt [tasks]="tasks" [showStatusBar]="false" scrollHeight="20rem" ariaLabel="Office move" (expandedChange)="last = $event.task.name + ($event.expanded ? ' expanded' : ' collapsed')" />
            <div class="flex flex-wrap items-center gap-2">
                <p-button label="Select Network" severity="secondary" size="small" (onClick)="gantt.select('network')" />
                <span class="text-sm text-surface-600 dark:text-surface-300" aria-live="polite">{{ last }}</span>
            </div>
        </div>
    `,
    standalone: true,
    imports: [GanttModule, ButtonModule]
})
export class GanttHierarchyDemo {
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
```

## Milestones

A task with type: 'milestone' is a point in time, drawn as a diamond: it has no duration and marks the end of its day. A milestone can be the successor or the predecessor of any task, and it moves with the keyboard and the mouse like a bar. color gives a task bar its own color, and cssClass adds a class to its row and its bar.

```typescript
import { Component } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';

@Component({
    template: `
        <div class="card">
            <p-gantt [tasks]="tasks" [dependencies]="dependencies" [showToolbar]="false" scrollHeight="16rem" ariaLabel="Product release" />
        </div>
    `,
    standalone: true,
    imports: [GanttModule]
})
export class GanttMilestonesDemo {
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
```

## Dependencies

A dependency links a predecessor, from , to a successor, to . Its type is FS by default, finish to start: the successor starts after the predecessor finishes. SS starts it after the predecessor starts, FF finishes it after the predecessor finishes and SF finishes it after the predecessor starts. lag adds working days, or overlaps the tasks when it is negative. To link two tasks with the mouse, drag the dot at the end of a bar onto another bar: dropped on the start of the target it makes a finish to start dependency, on its end a finish to finish one; from the dot at the start of a bar it makes start to start or start to finish ones. With the keyboard, Shift F10 opens the menu of the selected task, and its Link to item opens a dialog to choose the successor, the type and the lag. Click an arrow and press Delete to remove it, or use the menu. A dependency that would make a cycle is refused and the reason is announced; dependencyCreate and dependencyDelete can refuse a change with preventDefault() .

```typescript
import { Component, signal } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';

@Component({
    template: `
        <div class="card">
            <p-gantt [(tasks)]="tasks" [(dependencies)]="dependencies" [showToolbar]="false" scrollHeight="20rem" ariaLabel="Dependency types" />
        </div>
    `,
    standalone: true,
    imports: [GanttModule]
})
export class GanttDependenciesDemo {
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
```

## Automatic Scheduling

With autoSchedule , on by default, a task never starts before its predecessors allow: moving or lengthening a task pushes its successors forward, and the task can not be dragged earlier than its predecessors. Tasks are never pulled back: when a task gets shorter or moves earlier, the tasks after it keep their dates. A task with readonly: true is never moved either: the dependency that would push it is drawn dashed and announced as not met. Each task moved this way is emitted by taskChange with the schedule cause, in the same undo step as the change that moved it. Without it, every task keeps its own dates, and a task that starts before its predecessors finish shows a negative slack in the critical path. The scheduler is exported as scheduleGantt , a pure function to compute the dates on a server or in a worker.

```typescript
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <div class="flex items-center gap-2">
                <p-toggle-switch [(ngModel)]="auto" inputId="gantt-auto" />
                <label for="gantt-auto">Automatic scheduling</label>
            </div>
            <p-gantt [(tasks)]="tasks" [dependencies]="dependencies" [autoSchedule]="auto" [showCriticalPath]="true" [showToolbar]="false" scrollHeight="16rem" ariaLabel="Automatic scheduling" />
        </div>
    `,
    standalone: true,
    imports: [GanttModule, ToggleSwitchModule, FormsModule]
})
export class GanttAutoscheduleDemo {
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
```

## Working Calendar

Durations count working days. calendar sets the workingDays of the week, 0 for Sunday to 6 for Saturday, and the holidays ; the working days default to the days outside the weekend of the locale, so Friday and Saturday are off in Arabic. calendarDays: true counts every day instead. The dates, the week numbers and the first day of the week follow the locale. The first chart is in French, with the bank holidays of the end of the year; the second is in Arabic, from right to left, with a Friday and Saturday weekend. A few texts are given here with labels ; the locale files of @exhaustive-ui/locale translate all of them in 62 languages.

```typescript
import { Component } from '@angular/core';
import { GanttCalendar, GanttLabels, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';

@Component({
    template: `
        <div class="card flex flex-col gap-6">
            <p-gantt [tasks]="tasks" [calendar]="frenchCalendar" locale="fr-FR" viewMode="day" [showToolbar]="false" [listWidth]="260" scrollHeight="14rem" ariaLabel="Planning" [labels]="frenchLabels" />
            <div dir="rtl">
                <p-gantt [tasks]="arabicTasks" locale="ar-EG" viewMode="day" [showToolbar]="false" [listWidth]="260" scrollHeight="14rem" ariaLabel="الخطة" [labels]="arabicLabels" />
            </div>
        </div>
    `,
    standalone: true,
    imports: [GanttModule]
})
export class GanttCalendarDemo {
    frenchLabels: Partial<GanttLabels> = {
        task: 'Tâche',
        start: 'Début',
        duration: 'Durée',
        durationShort: '{count, plural, one {# j} other {# j}}',
        hint: 'Faites glisser une barre pour la déplacer, son extrémité pour changer sa durée. Clavier : Alt avec les flèches.'
    };

    arabicLabels: Partial<GanttLabels> = {
        task: 'المهمة',
        start: 'البداية',
        duration: 'المدة',
        durationShort: '{count, plural, zero {# ي} one {# ي} two {# ي} few {# ي} many {# ي} other {# ي}}',
        hint: 'اسحب شريطًا لنقله، أو طرفه لتغيير مدته. لوحة المفاتيح: Alt مع الأسهم.'
    };

    frenchCalendar: GanttCalendar = {
        holidays: [new Date(new Date().getFullYear(), 11, 25), new Date(new Date().getFullYear() + 1, 0, 1)]
    };

    tasks: GanttTask[] = [
        { id: 1, name: 'Rédaction', start: this.day(0), duration: 6 },
        { id: 2, name: 'Relecture', start: this.day(6), duration: 4 }
    ];

    arabicTasks: GanttTask[] = [
        { id: 1, name: 'التصميم', start: this.day(0), duration: 6 },
        { id: 2, name: 'التطوير', start: this.day(6), duration: 4 }
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
```

## Critical Path

The critical path is the chain of tasks that sets the end of the project: a delay on any of them delays the launch. showCriticalPath , two-way bindable and toggled by the toolbar, highlights these tasks and their dependencies. The slack of a task is the number of working days it can slip without delaying the end; the status bar and the description read by screen readers give it.

```typescript
import { Component } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';

@Component({
    template: `
        <div class="card">
            <p-gantt [tasks]="tasks" [dependencies]="dependencies" [(showCriticalPath)]="critical" ariaLabel="Website relaunch, critical path" />
        </div>
    `,
    standalone: true,
    imports: [GanttModule]
})
export class GanttCriticalpathDemo {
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
```

## View Modes

viewMode sets the time scale: day , week , the default, month or quarter . It is two-way bindable and the toolbar changes it; viewModes chooses the scales the toolbar offers. Changing the scale keeps the selected task, or the middle of the timeline, in view. scrollToDate(date) and scrollToTask(id) scroll the timeline from code.

```typescript
import { Component } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask, GanttViewMode } from '@exhaustive-ui/core/gantt';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-gantt #gantt [tasks]="tasks" [dependencies]="dependencies" [(viewMode)]="viewMode" [viewModes]="['day', 'week', 'month']" [showStatusBar]="false" scrollHeight="18rem" ariaLabel="View modes" />
            <div class="flex flex-wrap items-center gap-2">
                <p-button label="Go to the launch" severity="secondary" size="small" (onClick)="gantt.scrollToTask('launch')" />
                <span class="text-sm text-surface-600 dark:text-surface-300">viewMode: {{ viewMode }}</span>
            </div>
        </div>
    `,
    standalone: true,
    imports: [GanttModule, ButtonModule]
})
export class GanttViewmodesDemo {
    viewMode: GanttViewMode = 'day';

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
```

## Columns and Templates

columns chooses the columns of the task list: the built-in fields name , start , end , duration , progress and predecessors , or any property of the task or of its data , with a header and a width in pixels. The column without a width takes the remaining room, and the splitter between the list and the timeline, or [(listWidth)] , resizes the list. The cell template renders the cells, or only those of a column when given to its template ; taskBar replaces the content of the bars, tooltip the tooltip shown while dragging, and toolbarStart and toolbarEnd add content to the toolbar.

```typescript
import { Component } from '@angular/core';
import { GanttColumn, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';

@Component({
    template: `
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
    `,
    standalone: true,
    imports: [GanttModule]
})
export class GanttTemplateDemo {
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
```

## Editing and Events

taskChange is emitted for each task the chart changes, after the new array of tasks, with the task, its previous version and the cause: drag , resize , progress , keyboard , edit for a new name, schedule for a successor moved by the scheduler, undo or redo . taskClick , taskDblClick and selectionChange follow the mouse and the keyboard. Enter or F2 renames the selected task, and readonly on a task keeps it as it is, even for the scheduler: move Review later and Contract signed keeps its dates, its dependency is drawn dashed in the colour of the critical path and the change is announced as a dependency that is not met.

```typescript
import { Component, signal } from '@angular/core';
import { GanttDependency, GanttModule, GanttSelectionChangeEvent, GanttTask, GanttTaskChangeEvent } from '@exhaustive-ui/core/gantt';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-gantt [(tasks)]="tasks" [dependencies]="dependencies" [showToolbar]="false" scrollHeight="14rem" ariaLabel="Events" (taskChange)="onChange($event)" (selectionChange)="onSelection($event)" />
            <ul class="m-0 p-0 list-none text-sm text-surface-600 dark:text-surface-300 flex flex-col gap-1" aria-label="Event log">
                @for (entry of log(); track $index) {
                    <li>{{ entry }}</li>
                }
            </ul>
        </div>
    `,
    standalone: true,
    imports: [GanttModule]
})
export class GanttEventsDemo {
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
```

## Undo and Redo

Every change made in the chart is one step of the history, with the successors it pushed: Ctrl Z undoes it and Ctrl Y or Ctrl Shift Z redoes it, and the undo() and redo() methods do the same from your own buttons. The history keeps the last 200 steps; canUndo() and canRedo() are signals. New arrays given to tasks or dependencies from outside clear it, and nothing is undone while the chart is read-only or disabled.

```typescript
import { Component, signal } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <div class="flex gap-2">
                <p-button label="Undo" icon="pi pi-undo" severity="secondary" size="small" [disabled]="!gantt.canUndo()" (onClick)="gantt.undo()" />
                <p-button label="Redo" icon="pi pi-refresh" severity="secondary" size="small" [disabled]="!gantt.canRedo()" (onClick)="gantt.redo()" />
            </div>
            <p-gantt #gantt [(tasks)]="tasks" [dependencies]="dependencies" [showToolbar]="false" scrollHeight="14rem" ariaLabel="Undo and redo" />
        </div>
    `,
    standalone: true,
    imports: [GanttModule, ButtonModule]
})
export class GanttUndoredoDemo {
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
```

## Export

The toolbar buttons download the chart. exportPng(fileName) draws the whole plan, every expanded row and the whole time range, in a canvas from the model, without capturing the page, in the colors of the theme. exportXlsx(fileName) writes an Excel workbook with the names indented by level, the dates, the durations, the progress and the predecessors with their type and lag; toXlsxSheet() returns that sheet for a workbook of your own, and drawCanvas() the canvas.

```typescript
import { Component } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <div class="flex gap-2">
                <p-button label="PNG" icon="pi pi-image" severity="secondary" size="small" (onClick)="gantt.exportPng('release-plan')" />
                <p-button label="Excel" icon="pi pi-file-excel" severity="secondary" size="small" (onClick)="gantt.exportXlsx('release-plan')" />
            </div>
            <p-gantt #gantt [tasks]="tasks" [dependencies]="dependencies" [showToolbar]="false" scrollHeight="14rem" ariaLabel="Release plan" />
        </div>
    `,
    standalone: true,
    imports: [GanttModule, ButtonModule]
})
export class GanttExportDemo {
    tasks: GanttTask[] = [
        { id: 'p', name: 'Release 3.0', start: this.day(0) },
        { id: 1, name: 'Features', parent: 'p', start: this.day(0), duration: 10, progress: 80 },
        { id: 2, name: 'Documentation', parent: 'p', start: this.day(0), duration: 4, progress: 30 },
        { id: 3, name: 'Release', parent: 'p', start: this.day(0), type: 'milestone' }
    ];

    dependencies: GanttDependency[] = [
        { id: 1, from: 1, to: 2, type: 'FF' },
        { id: 2, from: 2, to: 3 }
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
```

## Large Data

The rows and the timeline are virtualized in a single scroll container: only the visible rows, bars, dates and arrows are in the page, so 10,000 tasks over three years scroll as fast as ten. The scheduler places them in a few milliseconds and the arrow keys stay instant. This plan has 1,000 phases of 9 tasks, chained by 9,000 dependencies.

```typescript
import { Component } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';

@Component({
    template: `
        <div class="card">
            @defer (on viewport) {
                <p-gantt [tasks]="tasks" [dependencies]="dependencies" viewMode="month" ariaLabel="Large plan" />
            } @placeholder {
                <div class="h-[32rem]"></div>
            }
        </div>
    `,
    standalone: true,
    imports: [GanttModule]
})
export class GanttLargedataDemo {
    tasks: GanttTask[] = [];

    dependencies: GanttDependency[] = [];

    constructor() {
        const today = new Date();
        const start = new Date(today.getFullYear() - 1, 0, 5);
        for (let phase = 0; phase < 1000; phase++) {
            this.tasks.push({ id: `p${phase}`, name: `Phase ${phase + 1}`, start, expanded: phase < 20 });
            for (let k = 0; k < 9; k++) {
                const id = `p${phase}t${k}`;
                this.tasks.push({ id, name: `Task ${phase + 1}.${k + 1}`, parent: `p${phase}`, start: new Date(start.getFullYear(), 0, 5 + phase), duration: 2 + ((phase + k) % 6), progress: (k * 13) % 100 });
                if (k > 0) this.dependencies.push({ id: `l${phase}.${k}`, from: `p${phase}t${k - 1}`, to: id });
            }
        }
    }
}
```

## Readonly and Disabled

readonly keeps the plan as it is while the tasks can still be selected, read, expanded and exported. disabled takes the whole chart out of the tab order. A single task is protected with readonly: true .

```typescript
import { Component } from '@angular/core';
import { GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';

@Component({
    template: `
        <div class="card flex flex-col gap-6">
            <p-gantt [tasks]="tasks" [readonly]="true" [showStatusBar]="false" scrollHeight="12rem" ariaLabel="Read-only plan" />
            <p-gantt [tasks]="tasks" [disabled]="true" [showStatusBar]="false" scrollHeight="12rem" ariaLabel="Disabled plan" />
        </div>
    `,
    standalone: true,
    imports: [GanttModule]
})
export class GanttReadonlyDemo {
    tasks: GanttTask[] = [
        { id: 1, name: 'Collect the data', start: this.day(0), duration: 4, progress: 100 },
        { id: 2, name: 'Analysis', start: this.day(4), duration: 5, progress: 40 },
        { id: 3, name: 'Report', start: this.day(9), type: 'milestone' }
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
```

## Size

size sets the height of the rows: 30 pixels when small , 36 by default and 42 when large , or any height with rowHeight . showToolbar , showStatusBar and showToday hide the parts a compact chart does not need, and scrollHeight limits its height.

```typescript
import { Component } from '@angular/core';
import { GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';

@Component({
    template: `
        <div class="card flex flex-col gap-6">
            <p-gantt [tasks]="tasks" size="small" [showToolbar]="false" [showStatusBar]="false" scrollHeight="10rem" ariaLabel="Small plan" />
            <p-gantt [tasks]="tasks" size="large" [showStatusBar]="false" [showToday]="false" scrollHeight="14rem" ariaLabel="Large plan" />
        </div>
    `,
    standalone: true,
    imports: [GanttModule]
})
export class GanttSizeDemo {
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
```

## Right to Left

In a right-to-left page the task list is on the right, time runs from right to left, the arrows and the summary brackets are mirrored, and the left and right arrow keys swap, so that the right arrow collapses a summary task and Alt with the right arrow moves a task one working day earlier. The dates are formatted in the locale, here Arabic with the weekend on Friday and Saturday, the texts come from the Arabic translation of @exhaustive-ui/locale given to labels , and the PNG and Excel exports are mirrored too.

```typescript
import { Component, signal } from '@angular/core';
import { GanttDependency, GanttLabels, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';

@Component({
    template: `
        <div class="card" dir="rtl">
            <p-gantt [tasks]="tasks" [dependencies]="dependencies" locale="ar" [labels]="labels()" [showCriticalPath]="true" scrollHeight="16rem" ariaLabel="إطلاق الموقع" />
        </div>
    `,
    standalone: true,
    imports: [GanttModule]
})
export class GanttRtlDemo {
    /** The Arabic texts of the chart, loaded with the page; an application usually sets the whole translation with provideExhaustive. */
    labels = signal<Partial<GanttLabels> | undefined>(undefined);

    tasks: GanttTask[] = [
        { id: 'a', name: 'التحليل', start: this.day(0) },
        { id: 'a1', name: 'مقابلات', parent: 'a', start: this.day(0), duration: 4, progress: 100 },
        { id: 'a2', name: 'الموافقة', parent: 'a', start: this.day(0), type: 'milestone' },
        { id: 'b', name: 'التصميم', start: this.day(0), duration: 6, progress: 30 },
        { id: 'c', name: 'التطوير', start: this.day(0), duration: 8 },
        { id: 'd', name: 'الإطلاق', start: this.day(0), type: 'milestone' }
    ];

    dependencies: GanttDependency[] = [
        { id: 1, from: 'a1', to: 'a2' },
        { id: 2, from: 'a2', to: 'b' },
        { id: 3, from: 'b', to: 'c' },
        { id: 4, from: 'c', to: 'd' }
    ];

    constructor() {
        import('@exhaustive-ui/locale/ar.json').then((file) => this.labels.set(file.default.ar.gantt as Partial<GanttLabels>));
    }

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
```

## Accessibility

Screen Reader The task list follows the treegrid pattern of the ARIA Authoring Practices. The scrollable area has the treegrid role, is named by ariaLabel , ariaLabelledBy or "Gantt chart", described by a summary of its keyboard shortcuts, and keeps the focus while aria-activedescendant points to the selected row, so the focus survives the virtualization. aria-rowcount gives the number of visible tasks and every row carries its aria-rowindex , aria-level , aria-posinset , aria-setsize and aria-selected ; summary tasks have aria-expanded . The timeline repeats what the list says, so it is hidden from assistive technologies. Instead, the selected row is described by its type, its dates, its duration, its progress, its predecessors and successors, and, when the critical path is shown, its slack or "On the critical path". A polite live region announces every change, such as "Wireframes moved to Dec 14 – Dec 21, 2 successors rescheduled", the refused dependencies with the tasks of the cycle, and the undos and redos, throttled while a key is held down. Every action of the mouse has a keyboard equivalent: Alt with the arrows moves a task or changes its duration, Alt with Page Up or Page Down changes its progress, and the Link to item of the context menu opens a dialog that creates a dependency. The splitter is a focusable separator with aria-valuenow , and the critical path button is a toggle button with aria-pressed . The critical tasks are not marked by color only: the status bar and the description say it. Every text comes from the labels, or for the whole application from the gantt section of the translation ; the counts are ICU plural messages.

```typescript
provideExhaustive({
    translation: {
        gantt: {
            today: "Aujourd'hui",
            criticalPath: 'Chemin critique',
            taskMoved: '{name} déplacée au {dates}',
            rescheduled: '{count, plural, one {# successeur replanifié} other {# successeurs replanifiés}}'
        }
    }
});
```

## Gantt

Gantt is an accessible, keyboard-first project planning chart: a task tree beside a timeline, with summary tasks and milestones, the four types
of dependencies with lags, automatic scheduling on a working calendar, the critical path, drag and resize snapped to working days, undo and redo,
virtualized rows and timeline for large projects, and PNG and Excel exports.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| dt | object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | GanttPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |
| tasks | GanttTask<T>[] | EMPTY_TASKS | Tasks of the chart: a flat list, the hierarchy given by  `parent` . The chart emits a new array at each change, the unchanged tasks shared, so it can be bound two-way with  `[(tasks)]` . |
| dependencies | GanttDependency[] | EMPTY_DEPENDENCIES | Dependencies between the tasks, two-way bindable: dependencies created or removed in the chart emit a new array. |
| autoSchedule | boolean | true | Whether moving or resizing a task pushes its successors so that every dependency holds, and keeps a task from starting before its predecessors allow. Tasks are never pulled earlier. |
| calendar | GanttCalendar | - | Working calendar: working days of the week, holidays, or calendar days. The working days default to the days outside the weekend of the locale. |
| showCriticalPath | boolean | false | Whether the tasks without slack and their dependencies are highlighted. Two-way bindable: the toolbar toggles it. |
| viewMode | GanttViewMode | 'week' | Time scale of the timeline. Two-way bindable: the toolbar changes it. |
| viewModes | GanttViewMode[] | VIEW_MODES | Time scales offered by the toolbar. |
| columns | GanttColumn[] | DEFAULT_COLUMNS | Columns of the task list. |
| rowHeight | number | - | Height of the rows in pixels; 36 by default, 30 when small, 42 when large. |
| listWidth | number | DEFAULT_LIST_WIDTH | Width of the task list in pixels. Two-way bindable: the splitter changes it. Left at its default, it is fitted once to 36% of a chart narrower than 1170 pixels, with 340 pixels at least. |
| scrollHeight | string | '32rem' | Largest height of the scrollable area, a CSS length. |
| showToolbar | boolean | true | Whether the toolbar is shown. |
| showStatusBar | boolean | true | Whether the status bar is shown. |
| showToday | boolean | true | Whether the line of today is drawn. |
| todayDate | string \| number \| object \| Date | - | Date of today, for the today line and the Today button; the current date of the  `DateAdapter`  by default. |
| readonly | boolean | false | When present, tasks and dependencies can be selected and read but not changed. |
| disabled | boolean | false | When present, the chart can not be used. |
| size | "small" \| "large" | - | Size of the component: rows of 30px when small, 36px by default, 42px when large. |
| locale | string | - | Locale of the dates, the numbers and the weekend. Defaults to the locale of the configuration, then to the browser. |
| labels | Partial<GanttLabels> | - | Texts of the component, merged with the  `gantt`  section of the translation and the English defaults. |
| ariaLabel | string | - | Accessible name of the task list, used instead of the Gantt chart label. |
| ariaLabelledBy | string | - | Identifier of the element that labels the task list. |
| fileName | string | 'gantt' | Name of the exported files, without extension. |

### Emits

| Name | Parameters | Description |
|------|------------|-------------|
| taskChange | event: GanttTaskChangeEvent<T | Callback to invoke for each task the chart changes, after the new array of tasks is emitted. |
| taskClick | event: GanttTaskClickEvent<T | Callback to invoke when a task is clicked, in the list or in the timeline. |
| taskDblClick | event: GanttTaskClickEvent<T | Callback to invoke when a task is double clicked. |
| selectionChange | event: GanttSelectionChangeEvent<T | Callback to invoke when the selected task changes. |
| dependencyCreate | event: GanttDependencyCreateEvent | Callback to invoke before a dependency is added;  `event.preventDefault()`  refuses it. |
| dependencyDelete | event: GanttDependencyDeleteEvent | Callback to invoke before a dependency is removed;  `event.preventDefault()`  keeps it. |
| expandedChange | event: GanttExpandedChangeEvent<T | Callback to invoke when a summary task is expanded or collapsed. |

### Templates

| Name | Type | Description |
|------|------|-------------|
| taskBar | TemplateRef<GanttTaskBarTemplateContext<T>> | Content of the task bars, instead of the progress fill. |
| tooltip | TemplateRef<GanttTooltipTemplateContext<T>> | Content of the tooltip shown while a bar is dragged. |
| cell | TemplateRef<GanttCellTemplateContext<T>> | Cells of the task list, for the columns without their own template. |
| toolbarStart | TemplateRef<void> | Content at the start of the toolbar. |
| toolbarEnd | TemplateRef<void> | Content at the end of the toolbar, before the export buttons. |

### Methods

| Name | Parameters | Return Type | Description |
|------|------------|-------------|-------------|
| scrollToDate | date: string \| number \| object \| Date | void | Scrolls the timeline so that a date is in the middle. |
| scrollToTask | id: GanttId | void | Expands the ancestors of a task, then scrolls its row and its bar into view. |
| expandAll |  | void | Expands every summary task. |
| collapseAll |  | void | Collapses every summary task. |
| select | id: GanttId | void | Selects a task, expanding its ancestors and scrolling it into view. |
| undo |  | void | Undoes the last change of the tasks or the dependencies made in the chart. |
| redo |  | void | Redoes the last undone change. |
| exportPng | fileName: string | void | Draws the whole chart, task list and timeline, in a PNG image and downloads it. |
| exportXlsx | fileName: string | void | Downloads the tasks as an Excel workbook: names indented by level, dates, durations, progress and predecessors. |
| drawCanvas |  | void | Draws the chart in a canvas, as  `exportPng`  does. |
| toXlsxSheet |  | void | The sheet of  `exportXlsx` , for a workbook of your own with  `createXlsx`  from  `@exhaustive-ui/core/xlsx` . |
| createDependency | from: GanttId, to: GanttId, type: GanttDependencyType, lag: number | void | Adds a dependency as the chart does, as one step of the history: refused when it exists, when it would make a cycle or when a  `dependencyCreate`  listener prevents it, with the reason announced. |
| deleteDependency | dependency: GanttDependency | void | Removes a dependency as the chart does, as one step of the history, unless a  `dependencyDelete`  listener prevents it. Tasks are not pulled back. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host element. |
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element. |
| toolbar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the toolbar. |
| toolbarButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the buttons of the toolbar. |
| toolbarIcon | PassThroughOption<SVGElement, I> | Used to pass attributes to the icons of the toolbar buttons. |
| toolbarSeparator | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the separators of the toolbar. |
| pcViewMode | SelectButtonPassThrough | Used to pass attributes to the SelectButton of the time scale. |
| body | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the element around the scrollable area and the splitter. |
| viewport | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the scrollable treegrid that holds the task list and the timeline. |
| listHeader | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the header of the task list. |
| columnHeader | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the column headers of the task list. |
| list | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the task list. |
| row | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the rows of the task list. |
| cell | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the cells of the task list. |
| toggler | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the expand and collapse buttons. |
| nameEditor | PassThroughOption<HTMLInputElement, I> | Used to pass attributes to the name editor. |
| splitter | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the splitter between the list and the timeline. |
| timeline | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the timeline. |
| header | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the header of the timeline. |
| headerCell | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the cells of the header of the timeline. |
| nonWorking | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the shading of the days that are not worked. |
| timelineRow | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the rows of the timeline. |
| bar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the task bars. |
| progress | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the progress fill of the bars. |
| progressHandle | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the progress handle of the bars. |
| resizeHandle | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the resize handle at the end of the bars. |
| linkHandle | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the dots at both ends of the bars that start a dependency. |
| label | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the labels beside the bars. |
| summary | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the bars of the summary tasks. |
| milestone | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the milestones. |
| links | PassThroughOption<SVGElement, I> | Used to pass attributes to the SVG of the dependency arrows. |
| link | PassThroughOption<SVGPathElement, I> | Used to pass attributes to the dependency arrows. |
| today | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the today line. |
| tooltip | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the tooltip shown while dragging. |
| statusBar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the status bar. |
| pcContextMenu | ContextMenuPassThrough | Used to pass attributes to the ContextMenu component of the rows. |
| pcLinkDialog | DialogPassThrough | Used to pass attributes to the Dialog component of the "Link to" action. |
| pcLinkList | ListBoxPassThrough | Used to pass attributes to the Listbox component of the "Link to" dialog. |
| pcLinkType | SelectButtonPassThrough | Used to pass attributes to the SelectButton of the dependency type in the "Link to" dialog. |
| pcLinkLag | InputNumberPassThrough | Used to pass attributes to the InputNumber of the lag in the "Link to" dialog. |
| pcLinkButton | ButtonPassThrough | Used to pass attributes to the Button components of the "Link to" dialog. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-gantt | Class name of the root element |
| p-gantt-toolbar | Class name of the toolbar |
| p-gantt-viewport | Class name of the scrollable treegrid |
| p-gantt-list | Class name of the task list |
| p-gantt-row | Class name of the rows of the task list |
| p-gantt-cell | Class name of the cells of the task list |
| p-gantt-splitter | Class name of the splitter |
| p-gantt-timeline | Class name of the timeline |
| p-gantt-header | Class name of the header of the timeline |
| p-gantt-bar | Class name of the task bars |
| p-gantt-progress | Class name of the progress of the task bars |
| p-gantt-summary | Class name of the bars of the summary tasks |
| p-gantt-milestone | Class name of the milestones |
| p-gantt-link | Class name of the dependency arrows |
| p-gantt-today | Class name of the today line |
| p-gantt-tooltip | Class name of the tooltip |
| p-gantt-status-bar | Class name of the status bar |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| gantt.background | --p-gantt-background | Background of the component |
| gantt.color | --p-gantt-color | Text color of the component |
| gantt.border.color | --p-gantt-border-color | Border color of the component |
| gantt.border.radius | --p-gantt-border-radius | Border radius of the component |
| gantt.font.size | --p-gantt-font-size | Font size of the component |
| gantt.transition.duration | --p-gantt-transition-duration | Transition duration of the component |
| gantt.disabled.opacity | --p-gantt-disabled-opacity | Opacity of the disabled component |
| gantt.focus.ring.width | --p-gantt-focus-ring-width | Width of the focus ring of the component |
| gantt.focus.ring.style | --p-gantt-focus-ring-style | Style of the focus ring of the component |
| gantt.focus.ring.color | --p-gantt-focus-ring-color | Color of the focus ring of the component |
| gantt.focus.ring.offset | --p-gantt-focus-ring-offset | Offset of the focus ring of the component |
| gantt.focus.ring.shadow | --p-gantt-focus-ring-shadow | Shadow of the focus ring of the component |
| gantt.sm.font.size | --p-gantt-sm-font-size | Font size of the small size of the component |
| gantt.lg.font.size | --p-gantt-lg-font-size | Font size of the large size of the component |
| gantt.toolbar.padding | --p-gantt-toolbar-padding | Padding of the toolbar |
| gantt.toolbar.gap | --p-gantt-toolbar-gap | Gap between the items of the toolbar |
| gantt.toolbar.background | --p-gantt-toolbar-background | Background of the toolbar |
| gantt.toolbar.border.color | --p-gantt-toolbar-border-color | Border color of the toolbar |
| gantt.toolbar.button.size | --p-gantt-toolbar-button-size | Size of the buttons of the toolbar |
| gantt.toolbar.button.padding | --p-gantt-toolbar-button-padding | Padding of the buttons of the toolbar |
| gantt.toolbar.button.border.radius | --p-gantt-toolbar-button-border-radius | Border radius of the buttons of the toolbar |
| gantt.toolbar.button.color | --p-gantt-toolbar-button-color | Text color of the buttons of the toolbar |
| gantt.toolbar.button.hover.background | --p-gantt-toolbar-button-hover-background | Background of the hovered buttons of the toolbar |
| gantt.toolbar.button.pressed.background | --p-gantt-toolbar-button-pressed-background | Background of the pressed buttons of the toolbar |
| gantt.toolbar.button.pressed.color | --p-gantt-toolbar-button-pressed-color | Text color of the pressed buttons of the toolbar |
| gantt.header.font.size | --p-gantt-header-font-size | Font size of the header |
| gantt.header.background | --p-gantt-header-background | Background of the header |
| gantt.header.color | --p-gantt-header-color | Text color of the header |
| gantt.header.top.color | --p-gantt-header-top-color | Text color of the top row of the timeline header |
| gantt.header.border.color | --p-gantt-header-border-color | Border color of the header |
| gantt.list.cell.padding | --p-gantt-list-cell-padding | Padding of the cells of the task list |
| gantt.list.summary.font.weight | --p-gantt-list-summary-font-weight | Font weight of the summary tasks |
| gantt.list.background | --p-gantt-list-background | Background of the task list |
| gantt.list.border.color | --p-gantt-list-border-color | Border color between the task list and the timeline |
| gantt.list.muted.color | --p-gantt-list-muted-color | Text color of the dates and durations |
| gantt.row.focus.width | --p-gantt-row-focus-width | Width of the focus ring of the active row |
| gantt.row.focus.color | --p-gantt-row-focus-color | Color of the focus ring of the active row |
| gantt.row.border.color | --p-gantt-row-border-color | Border color between the rows |
| gantt.row.hover.background | --p-gantt-row-hover-background | Background of the hovered rows |
| gantt.row.selected.background | --p-gantt-row-selected-background | Background of the selected row |
| gantt.row.selected.color | --p-gantt-row-selected-color | Text color of the selected row |
| gantt.splitter.size | --p-gantt-splitter-size | Width of the splitter |
| gantt.splitter.hover.background | --p-gantt-splitter-hover-background | Background of the hovered splitter |
| gantt.timeline.non.working.background | --p-gantt-timeline-non-working-background | Background of the days that are not worked |
| gantt.bar.height | --p-gantt-bar-height | Height of the task bars |
| gantt.bar.border.radius | --p-gantt-bar-border-radius | Border radius of the task bars |
| gantt.bar.background | --p-gantt-bar-background | Background of the task bars |
| gantt.bar.border.color | --p-gantt-bar-border-color | Border color of the task bars |
| gantt.bar.progress.background | --p-gantt-bar-progress-background | Background of the progress of the task bars |
| gantt.bar.label.color | --p-gantt-bar-label-color | Text color of the labels beside the bars |
| gantt.bar.selected.color | --p-gantt-bar-selected-color | Color of the ring of the selected bar |
| gantt.bar.handle.color | --p-gantt-bar-handle-color | Color of the progress handle |
| gantt.critical.background | --p-gantt-critical-background | Background of the critical task bars |
| gantt.critical.border.color | --p-gantt-critical-border-color | Border color of the critical task bars |
| gantt.critical.progress.background | --p-gantt-critical-progress-background | Background of the progress of the critical task bars |
| gantt.critical.color | --p-gantt-critical-color | Color of the critical dependencies and texts |
| gantt.summary.height | --p-gantt-summary-height | Height of the bars of the summary tasks |
| gantt.summary.background | --p-gantt-summary-background | Background of the bars of the summary tasks |
| gantt.milestone.size | --p-gantt-milestone-size | Size of the milestones |
| gantt.milestone.background | --p-gantt-milestone-background | Background of the milestones |
| gantt.link.width | --p-gantt-link-width | Width of the dependency arrows |
| gantt.link.color | --p-gantt-link-color | Color of the dependency arrows |
| gantt.link.hover.color | --p-gantt-link-hover-color | Color of the hovered dependency arrows |
| gantt.link.selected.color | --p-gantt-link-selected-color | Color of the selected dependency arrow |
| gantt.today.width | --p-gantt-today-width | Width of the today line |
| gantt.today.color | --p-gantt-today-color | Color of the today line |
| gantt.tooltip.padding | --p-gantt-tooltip-padding | Padding of the tooltip |
| gantt.tooltip.border.radius | --p-gantt-tooltip-border-radius | Border radius of the tooltip |
| gantt.tooltip.font.size | --p-gantt-tooltip-font-size | Font size of the tooltip |
| gantt.tooltip.background | --p-gantt-tooltip-background | Background of the tooltip |
| gantt.tooltip.color | --p-gantt-tooltip-color | Text color of the tooltip |
| gantt.status.bar.padding | --p-gantt-status-bar-padding | Padding of the status bar |
| gantt.status.bar.height | --p-gantt-status-bar-height | Height of the status bar |
| gantt.status.bar.gap | --p-gantt-status-bar-gap | Gap between the items of the status bar |
| gantt.status.bar.font.size | --p-gantt-status-bar-font-size | Font size of the status bar |
| gantt.status.bar.background | --p-gantt-status-bar-background | Background of the status bar |
| gantt.status.bar.border.color | --p-gantt-status-bar-border-color | Border color of the status bar |
| gantt.status.bar.color | --p-gantt-status-bar-color | Text color of the status bar |
| gantt.status.bar.value.color | --p-gantt-status-bar-value-color | Text color of the task name in the status bar |

