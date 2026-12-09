import { Code } from '@/domain/code';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'timezones-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                DatePicker reads and writes its dates through the <i>DateAdapter</i> of the application. By default, the model holds <i>Date</i> objects shown in the zone of the device. With <i>provideLuxonDateAdapter</i> from
                <i>&#64;exhaustive-ui/core/date/luxon</i> (it needs the <i>luxon</i> package), the dates are shown and typed in the given zone and the model receives ISO instants in UTC. The model can hold a <i>Date</i>, an ISO 8601 text or a Luxon
                <i>DateTime</i>, and so can <i>minDate</i>, <i>maxDate</i>, <i>disabledDates</i> and <i>defaultDate</i>. Today, the presets and the limits follow the zone. With <i>dataType="string"</i>, the model keeps the text of the input.
            </p>
            <p>The names of the months and the days and the first day of the week come from the locale, unless the translation sets them or the <i>firstDayOfWeek</i> input is set.</p>
            <p>The <a [routerLink]="'/guides/i18n'" fragment="dates">Internationalization guide</a> describes the date adapters, the time zones and a complete recipe for dates stored in UTC.</p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
    `
})
export class TimeZonesDoc {
    code: Code = {
        typescript: `// app.config.ts
providers: [provideLuxonDateAdapter({ zone: 'Europe/Paris' })]

// the model holds '2026-12-09T23:00:00.000Z': the input shows 12/10/2026,
// and picking December 15 writes '2026-12-14T23:00:00.000Z'
date = signal<string | null>('2026-12-09T23:00:00.000Z');`
    };
}
