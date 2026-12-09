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
                The date match modes of the column filters (<i>dateIs</i>, <i>dateIsNot</i>, <i>dateBefore</i>, <i>dateAfter</i>) compare calendar days in the display zone of the <i>DateAdapter</i>, and read <i>Date</i> objects, ISO 8601 texts and
                the values of the adapter in the rows and in the filter. With <i>provideLuxonDateAdapter(&#123; zone: 'Europe/Paris' &#125;)</i>, a row holding <i>2026-12-09T23:00:00Z</i> matches a <i>dateIs</i> filter on December 10. The
                <i>FilterService</i> used on its own reads the same values but compares the days in the zone of the device.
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

// rows
orders = [{ id: 1, placedAt: '2026-12-09T23:00:00Z' }];

// a filter on December 10 matches order 1
filters = { placedAt: [{ value: '2026-12-10', matchMode: 'dateIs', operator: 'and' }] };`
    };
}
