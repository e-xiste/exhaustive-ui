import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'import-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                Gantt has no dependency: its scheduler, the PNG drawing and the Excel writer are part of ExhaustiveUI. The scheduler is also exported on its own, as <i>scheduleGantt</i>, a pure function that places the tasks after their dependencies
                on a working calendar and computes the slack and the critical path, in a service, a worker or on the server. It works on day numbers, so it never meets time zones.
            </p>
        </app-docsectiontext>
        <app-code [code]="engine" [hideToggleCode]="true"></app-code>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { Gantt } from '@exhaustive-ui/core/gantt';`
    };

    engine: Code = {
        typescript: `import { ganttDateFromDay, ganttDayNumber, GanttWorkCalendar, scheduleGantt } from '@exhaustive-ui/core/gantt';

const start = ganttDayNumber(2027, 3, 1);
const result = scheduleGantt(
    [
        { id: 'design', start, duration: 5 },
        { id: 'build', start, duration: 10 }
    ],
    [{ from: 'design', to: 'build', type: 'FS', lag: 2 }],
    { calendar: new GanttWorkCalendar({ workingDays: [1, 2, 3, 4, 5], holidays: [ganttDayNumber(2027, 3, 19)] }) }
);
const build = result.get('build')!;
ganttDateFromDay(build.start); // Wed Mar 10 2027: 5 working days of design, then a lag of 2
ganttDateFromDay(build.end); // Wed Mar 24 2027: 10 working days, without the weekends and the holiday of March 19
build.critical; // true: no slack`
    };
}
