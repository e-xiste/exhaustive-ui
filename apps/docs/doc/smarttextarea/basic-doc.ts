import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { SmartTextareaModule } from '@exhaustive-ui/core/smarttextarea';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [SmartTextareaModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                SmartTextarea is a textarea that suggests the end of the sentence being typed, shown as gray ghost text after the caret. <i>Tab</i> accepts it, <i>Escape</i> dismisses it, and typing goes on as usual: a suggestion that matches the
                typed letters stays. The suggestion is asked after a pause in the typing, set by <i>delay</i>, with the text around the caret.
            </p>
            <p>The demos of this page answer offline with <i>fakeAIAssistAdapter</i>; type "Thank you for", "I will send" or "Let me know".</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-2">
            <label for="st-reply" class="font-medium">Reply</label>
            <p-smart-textarea inputId="st-reply" [(ngModel)]="reply" [adapter]="adapter" [rows]="5" fluid />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    reply = '';

    adapter = fakeAIAssistAdapter({
        latency: 150,
        respond: ({ text }) => {
            const endings: [RegExp, string][] = [
                [/thank you for\s*$/i, ' your quick answer.'],
                [/thank you\s*$/i, ' for your patience.'],
                [/i will send\s*$/i, ' you the report by Friday.'],
                [/let me know\s*$/i, ' if you have any questions.'],
                [/looking forward\s*$/i, ' to hearing from you.'],
                [/(^|[.!?]\s+)(hi|hello) \w+,?\s*$/i, ' I hope you are doing well.']
            ];
            return endings.find(([pattern]) => pattern.test(text))?.[1] ?? '';
        }
    });
}
