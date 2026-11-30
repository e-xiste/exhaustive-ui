import { Component } from '@angular/core';
import { JsonViewerModule } from '@exhaustive-ui/core/jsonviewer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [JsonViewerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                JsonViewer shows the <i>value</i> it is given, any JSON compatible value, as a read-only tree. Strings, numbers, booleans and null have their own colour, and a collapsed object or array shows its size, such as
                <i>{{ '{' }}3 keys{{ '}' }}</i> or <i>[2 items]</i>. Click a node, or use the arrow keys, to expand it; hover a node to copy its value or its path.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-json-viewer [value]="user" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    user = {
        id: 1042,
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        verified: true,
        manager: null,
        roles: ['admin', 'editor'],
        address: { street: '12 St James Square', city: 'London', postcode: 'SW1Y 4JH' },
        lastLogin: '2026-11-28T09:41:00Z'
    };
}
