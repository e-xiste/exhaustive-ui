import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'timezone-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                The dates are read and written through the <i>DateAdapter</i> of the application. The <i>start</i> and <i>end</i> of the events and the <i>date</i> input accept a <i>Date</i>, an ISO 8601 text or a value of the adapter, and are shown
                on the wall clock of its display zone, "today" and the current time line included. The outputs and the <i>date</i> written back carry what the adapter serializes: with the Luxon adapter in Paris, an event at
                <i>2026-12-09T08:00:00Z</i> sits on the 09:00 line, and moving it half an hour later emits <i>start: '2026-12-09T08:30:00.000Z'</i>. On the days of a daylight saving time change, events stay on their hour lines.
            </p>
            <p>The <a [routerLink]="'/guides/i18n'" fragment="dates">Internationalization guide</a> describes the date adapters, the time zones and a complete recipe for dates stored in UTC.</p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class TimeZoneDoc {
    code: Code = {
        typescript: `import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import { SchedulerEvent, SchedulerEventChangeEvent } from '@exhaustive-ui/core/scheduler';

providers: [provideLuxonDateAdapter({ zone: 'Europe/Paris' })]

events: SchedulerEvent<string>[] = [{ id: 1, title: 'Review', start: '2026-12-09T08:00:00Z', end: '2026-12-09T09:00:00Z' }];

onEventChange({ event, start, end }: SchedulerEventChangeEvent<string>) {
    // start and end are ISO instants in UTC, such as '2026-12-09T08:30:00.000Z'
}`
    };
}
