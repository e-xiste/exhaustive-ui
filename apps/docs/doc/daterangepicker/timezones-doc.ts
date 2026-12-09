import { Code } from '@/domain/code';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';

@Component({
    selector: 'timezones-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                DateRangePicker reads and writes its range through the <i>DateAdapter</i> of the application. By default, the model holds two <i>Date</i> objects shown in the zone of the device. With <i>provideLuxonDateAdapter</i> from
                <i>&#64;exhaustive-ui/core/date/luxon</i>, the range is shown and typed in the given zone and the model receives ISO instants in UTC. The presets, such as <i>today</i> and <i>last7Days</i>, and the <i>minDate</i>, <i>maxDate</i> and
                <i>disabledDates</i> inputs follow the zone.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
    `
})
export class TimeZonesDoc {
    code: Code = {
        typescript: `// app.config.ts
providers: [provideLuxonDateAdapter({ zone: 'Europe/Paris' })]

// at 00:30 on December 10 in Paris, the "today" preset writes
// ['2026-12-09T23:00:00.000Z', '2026-12-09T23:00:00.000Z']
range = signal<string[] | null>(null);`
    };
}
