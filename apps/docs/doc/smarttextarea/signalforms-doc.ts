import { Component, signal } from '@angular/core';
import { form, FormField, maxLength } from '@angular/forms/signals';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { SmartTextareaModule } from '@exhaustive-ui/core/smarttextarea';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'signalforms-doc',
    standalone: true,
    imports: [SmartTextareaModule, FormField, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <a href="https://angular.dev/guide/forms/signals/overview" target="_blank" rel="noopener noreferrer" class="doc-link">Angular Signal Forms</a>, the <i>[formField]</i> directive binds the component to a field, which also sets its
                disabled, read-only and invalid states.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-2">
            <label for="st-bio" class="font-medium">Bio</label>
            <p-smart-textarea inputId="st-bio" [formField]="profile.bio" [adapter]="adapter" role="A web developer writing the bio of a profile" [rows]="3" fluid />
            <small class="text-surface-600 dark:text-surface-300">{{ model().bio.length }} / 200</small>
        </div>
        <app-code></app-code>
    `
})
export class SignalFormsDoc {
    model = signal({ bio: '' });

    profile = form(this.model, (path) => {
        maxLength(path.bio, 200);
    });

    adapter = fakeAIAssistAdapter({
        latency: 150,
        respond: ({ text }) => (/i am\s*$/i.test(text) ? ' a web developer who loves accessible interfaces.' : /i work\s*$/i.test(text) ? ' with Angular and TypeScript every day.' : '')
    });
}
