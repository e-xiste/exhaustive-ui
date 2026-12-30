import { Component, signal } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [CodeEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The value is a string, bound with <i>[(value)]</i> or with a form directive, and <i>language</i> is <i>json</i> by default. JSON is checked while you type: remove a comma to see the error in the margin, under the code and in the list
                of problems, where a click goes to it.
            </p>
            <p>The <i>Tab</i> key indents. To leave the editor with the keyboard, press <i>Escape</i>, then <i>Tab</i>: the status bar says so. Set <i>tabBehavior</i> to <i>focus</i> when Tab should move to the next control instead.</p>
        </app-docsectiontext>
        <div class="card">
            <p-code-editor [(value)]="code" ariaLabel="Webhook settings" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    code = signal(`{
  "name": "Order webhook",
  "url": "https://api.example.com/hooks/orders",
  "events": ["order.created", "order.paid"],
  "enabled": true,
  "retry": { "attempts": 3, "timeoutMs": 5000 }
}`);
}
