import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'dates-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                The date of the stamp is a calendar day, formatted with the <i>dateFormat</i> patterns of the stamp. A <i>yyyy-MM-dd</i> text has no time zone and is stamped as it is; a date with a time (a <i>Date</i>, an ISO instant or a value of
                the <i>DateAdapter</i>) is stamped with its day in the adapter's display zone, and today and the picked days are read in that zone too. With <i>provideLuxonDateAdapter(&#123; zone: 'Europe/Paris' &#125;)</i>, a date of
                <i>2026-12-09T23:00:00Z</i> is stamped 10/12/2026; a picked day is written as <i>2026-12-10</i>.
            </p>
            <p>The <a [routerLink]="'/guides/i18n'" fragment="dates">Internationalization guide</a> describes the date adapters, the time zones and a complete recipe for dates stored in UTC.</p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
    `
})
export class DatesDoc {
    code: Code = {
        typescript: `// app.config.ts
providers: [provideLuxonDateAdapter({ zone: 'Europe/Paris' })]

// stamped "Received on 10/12/2026"
stamp = { lines: ['PAID'], date: '2026-12-09T23:00:00Z', dateLabel: 'Received on {date}', dateFormat: 'dd/MM/yyyy' };`
    };
}
