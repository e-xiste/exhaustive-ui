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
                The model answers the calendar day of a date, such as <i>2026-12-10</i>, and gets the date of today in the display zone of the <i>DateAdapter</i>. A field that holds a text, or a native date input, receives that day as
                <i>yyyy-MM-dd</i>; any other date field receives midnight of that day in the display zone, as the adapter serializes it. With <i>provideLuxonDateAdapter(&#123; zone: 'Europe/Paris' &#125;)</i>, December 10 is written as
                <i>2026-12-09T23:00:00.000Z</i> and shown as 12/10/2026 in the preview.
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

// "Deliver on December 10" fills the field with
form.value.deliveryDate; // '2026-12-09T23:00:00.000Z'`
    };
}
