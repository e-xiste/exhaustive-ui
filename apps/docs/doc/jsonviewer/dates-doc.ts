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
                By default, a <i>Date</i> (or a value of the <i>DateAdapter</i>, such as a Luxon <i>DateTime</i>) is shown as its ISO 8601 instant in UTC, and texts stay texts. Set <i>dateFormat</i> to <i>Intl.DateTimeFormat</i> options to format the
                dates in the locale and the adapter's display zone; the ISO 8601 texts are then shown as dates too. With <i>provideLuxonDateAdapter(&#123; zone: 'Europe/Paris' &#125;)</i>, <i>"2026-12-09T23:00:00Z"</i> shows as Dec 10, 2026, 12:00
                AM.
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

// template: at: Dec 10, 2026, 12:00 AM
<p-json-viewer [value]="{ at: '2026-12-09T23:00:00Z' }" [dateFormat]="{ dateStyle: 'medium', timeStyle: 'short' }" />`
    };
}
