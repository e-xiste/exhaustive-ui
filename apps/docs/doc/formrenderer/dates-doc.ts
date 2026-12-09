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
                The <i>date</i>, <i>daterange</i> and <i>time</i> fields read their values, defaults, minimum and maximum through the <i>DateAdapter</i> of the application, and the form value holds what the adapter serializes. With
                <i>provideLuxonDateAdapter(&#123; zone: 'Europe/Paris' &#125;)</i>, a value of <i>2026-12-09T23:00:00Z</i> shows December 10 and passes a minimum of <i>2026-12-10</i>, a default of <i>2026-12-24</i> becomes
                <i>2026-12-23T23:00:00.000Z</i>, and the conditions compare the dates by calendar day in Paris.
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

// schema
{ key: 'arrival', type: 'date', label: 'Arrival', minimum: '2026-12-10', default: '2026-12-24' }

// form value
{ arrival: '2026-12-23T23:00:00.000Z' }`
    };
}
