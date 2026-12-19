import { Component } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'largedata-doc',
    standalone: true,
    imports: [GanttModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The rows and the timeline are virtualized in a single scroll container: only the visible rows, bars, dates and arrows are in the page, so 10,000 tasks over three years scroll as fast as ten. The scheduler places them in a few
                milliseconds and the arrow keys stay instant. This plan has 1,000 phases of 9 tasks, chained by 9,000 dependencies.
            </p>
        </app-docsectiontext>
        <div class="card">
            @defer (on viewport) {
                <p-gantt [tasks]="tasks" [dependencies]="dependencies" viewMode="month" ariaLabel="Large plan" />
            } @placeholder {
                <div class="h-[32rem]"></div>
            }
        </div>
        <app-code></app-code>
    `
})
export class LargeDataDoc {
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
