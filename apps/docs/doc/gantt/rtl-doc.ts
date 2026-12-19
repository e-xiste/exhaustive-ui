import { Component, signal } from '@angular/core';
import { GanttDependency, GanttLabels, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'rtl-doc',
    standalone: true,
    imports: [GanttModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                In a right-to-left page the task list is on the right, time runs from right to left, the arrows and the summary brackets are mirrored, and the left and right arrow keys swap, so that the right arrow collapses a summary task and Alt
                with the right arrow moves a task one working day earlier. The dates are formatted in the locale, here Arabic with the weekend on Friday and Saturday, the texts come from the Arabic translation of
                <i>&#64;exhaustive-ui/locale</i> given to <i>labels</i>, and the PNG and Excel exports are mirrored too.
            </p>
        </app-docsectiontext>
        <div class="card" dir="rtl">
            <p-gantt [tasks]="tasks" [dependencies]="dependencies" locale="ar" [labels]="labels()" [showCriticalPath]="true" scrollHeight="16rem" ariaLabel="إطلاق الموقع" />
        </div>
        <app-code></app-code>
    `
})
export class RtlDoc {
    /** The Arabic texts of the chart, loaded with the page; an application usually sets the whole translation with provideExhaustive. */
    labels = signal<Partial<GanttLabels> | undefined>(undefined);

    constructor() {
        import('@exhaustive-ui/locale/ar.json').then((file) => this.labels.set(file.default.ar.gantt as Partial<GanttLabels>));
    }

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

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
