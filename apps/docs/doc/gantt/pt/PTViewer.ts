import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';

@Component({
    selector: 'gantt-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, GanttModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-gantt class="w-full" [tasks]="tasks" [dependencies]="dependencies" scrollHeight="14rem" ariaLabel="Pass through" />
        </app-docptviewer>
    `
})
export class PTViewer {
    tasks: GanttTask[] = [
        { id: 'p', name: 'Project', start: '2027-03-01' },
        { id: 1, name: 'Design', parent: 'p', start: '2027-03-01', duration: 4, progress: 50 },
        { id: 2, name: 'Build', parent: 'p', start: '2027-03-01', duration: 6 },
        { id: 3, name: 'Release', parent: 'p', start: '2027-03-01', type: 'milestone' }
    ];

    dependencies: GanttDependency[] = [
        { id: 1, from: 1, to: 2 },
        { id: 2, from: 2, to: 3 }
    ];

    docs = [{ data: getPTOptions('Gantt'), key: 'Gantt' }];
}
