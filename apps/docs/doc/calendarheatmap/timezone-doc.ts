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
                The dates are read through the <i>DateAdapter</i> of the application: each value falls on its calendar day in the display zone, and "today" is today in that zone. With the Luxon adapter in Paris, a value at
                <i>2026-12-09T23:30:00Z</i> counts for December 10, and <i>dayClick</i> gives in <i>day.dateValue</i> the midnight of the day as the adapter writes it, <i>2026-12-09T23:00:00.000Z</i>. The names of the months and days and the first
                day of the week come from the <i>locale</i> unless the translation sets them.
            </p>
            <p>The <a [routerLink]="'/guides/i18n'" fragment="dates">Internationalization guide</a> describes the date adapters, the time zones and a complete recipe for dates stored in UTC.</p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class TimeZoneDoc {
    code: Code = {
        typescript: `import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';

providers: [provideLuxonDateAdapter({ zone: 'Europe/Paris' })]

// <p-calendar-heatmap [data]="[{ date: '2026-12-09T23:30:00Z', value: 4 }]" /> counts 4 on December 10`
    };
}
