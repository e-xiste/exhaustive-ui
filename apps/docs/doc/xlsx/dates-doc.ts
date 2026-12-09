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
                Excel dates have no time zone: a cell holds a date and a time of day. Pass the application's <i>DateAdapter</i> as <i>dateAdapter</i> to write the date and time of its display zone; the cells can then also hold the adapter's values,
                such as a Luxon <i>DateTime</i>. With <i>provideLuxonDateAdapter(&#123; zone: 'Europe/Paris' &#125;)</i>, <i>2026-12-09T23:00:00Z</i> is written as December 10, 2026 00:00. Without it, the dates are written with the clock of the
                device. <i>Table.exportExcel</i> passes the adapter of the application.
            </p>
            <p>The <a [routerLink]="'/guides/i18n'" fragment="dates">Internationalization guide</a> describes the date adapters, the time zones and a complete recipe for dates stored in UTC.</p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
    `
})
export class DatesDoc {
    code: Code = {
        typescript: `const dateAdapter = inject(DateAdapter); // provideLuxonDateAdapter({ zone: 'Europe/Paris' })

await downloadXlsx(
    { sheets: [{ columns: [{ header: 'Placed', type: 'datetime' }], rows: [['2026-12-09T23:00:00Z']] }] },
    'orders',
    { dateAdapter } // the cell shows 2026-12-10 00:00
);`
    };
}
