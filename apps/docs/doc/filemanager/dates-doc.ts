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
                The <i>modified</i> date of an entry, and the dates of its details, can be a <i>Date</i>, an ISO 8601 text, a timestamp or a value of the <i>DateAdapter</i>; they are formatted with the locale in the adapter's display zone. With
                <i>provideLuxonDateAdapter(&#123; zone: 'Europe/Paris' &#125;)</i>, a file modified at <i>2026-12-09T23:00:00Z</i> shows Dec 10, 2026, 12:00 AM.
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

// shown as Dec 10, 2026, 12:00 AM with the en-US locale
provider = createMemoryFileProvider([{ name: 'report.pdf', modified: '2026-12-09T23:00:00Z' }]);`
    };
}
