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
                The date values of the rules are read and written through the <i>DateAdapter</i> of the application. With <i>provideLuxonDateAdapter(&#123; zone: 'Europe/Paris' &#125;)</i>, a rule holding <i>2026-12-09T23:00:00Z</i> shows December
                10, and a date picked in the editor is written to the expression as the ISO instant in UTC the adapter serializes. Pass the adapter to the utilities as <i>dateAdapter</i> so that <i>filterBuilderToPredicate</i> compares the calendar
                days and <i>filterBuilderToText</i> formats them in the same zone.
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

// A rule picked on December 10 in Paris
{ field: 'created', operator: 'equals', value: '2026-12-09T23:00:00.000Z' }

// Filter and summarize in the same zone
const dateAdapter = inject(DateAdapter);
items.filter(filterBuilderToPredicate(expression, fields, { dateAdapter }));
filterBuilderToText(expression, fields, { dateAdapter, locale: 'en-US' }); // Created is Dec 10, 2026`
    };
}
