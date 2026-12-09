import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'dates-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>createdAt</i> of a message can be a <i>Date</i>, an ISO 8601 text, a timestamp or a value of the <i>DateAdapter</i>; its time is formatted with <i>dateFormat</i> on the wall clock of the adapter's display zone. With
                <i>provideLuxonDateAdapter(&#123; zone: 'Europe/Paris' &#125;)</i>, a message created at <i>2026-12-09T23:00:00Z</i> shows 00:00, and its <i>datetime</i> attribute keeps the UTC instant.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
    `
})
export class DatesDoc {
    code: Code = {
        typescript: `// app.config.ts
providers: [provideLuxonDateAdapter({ zone: 'Europe/Paris' })]

// shown as 00:00, with datetime="2026-12-09T23:00:00.000Z"
messages = [{ id: 1, role: 'assistant', content: 'Hello', createdAt: '2026-12-09T23:00:00Z' }];`
    };
}
