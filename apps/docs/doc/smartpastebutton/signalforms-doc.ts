import { Component, signal } from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { MessageModule } from '@exhaustive-ui/core/message';
import { SmartPasteButtonModule } from '@exhaustive-ui/core/smartpastebutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'signalforms-doc',
    standalone: true,
    imports: [SmartPasteButtonModule, InputTextModule, MessageModule, FormField, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <a href="https://angular.dev/guide/forms/signals/overview" target="_blank" rel="noopener noreferrer" class="doc-link">Angular Signal Forms</a>, give the field tree to <i>for</i>. The values are written to the fields, which are
                marked as dirty, so that the validation of the form applies to them as if they had been typed.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <blockquote class="m-0 p-4 rounded-md bg-surface-100 dark:bg-surface-800 text-sm select-all" aria-label="Sample email">{{ sample }}</blockquote>
            <form novalidate class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <label for="sp-sf-name">Name</label>
                    <input pInputText id="sp-sf-name" [formField]="signup.name" autocomplete="off" />
                </div>
                <div class="flex flex-col gap-2">
                    @let address = signup.email();
                    <label for="sp-sf-email">Email</label>
                    <input pInputText id="sp-sf-email" type="email" [formField]="signup.email" autocomplete="off" />
                    @if (address.invalid() && address.dirty()) {
                        <p-message severity="error" size="small" variant="simple">Enter a valid email address.</p-message>
                    }
                </div>
                <div><p-smart-paste-button [for]="signup" [adapter]="adapter" /></div>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class SignalFormsDoc {
    sample = 'Hi, I am Ioni Bowcher, please register me with ioni.bowcher at example dot com.';

    model = signal({ name: '', email: '' });

    signup = form(this.model, (path) => {
        required(path.name);
        required(path.email);
        email(path.email);
    });

    adapter = fakeAIAssistAdapter({
        respond: ({ text }) => {
            const spelled = text.match(/(\S+) at (\S+) dot (\w+)/);
            return {
                name: text.match(/I am ([A-Z]\w+ [A-Z]\w+)/)?.[1],
                email: spelled ? `${spelled[1]}@${spelled[2]}.${spelled[3]}` : undefined
            };
        }
    });
}
