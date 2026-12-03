import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { InlineAIAssistModule } from '@exhaustive-ui/core/inlineaiassist';
import { TextareaModule } from '@exhaustive-ui/core/textarea';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [InlineAIAssistModule, TextareaModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Give the field to <i>for</i>. Select some text, or none to work on the whole field, then press the button, the small button that appears next to a selection, or <i>Ctrl+J</i> (<i>⌘J</i> on a Mac) in the field. Pick an action or type
                your own instructions: the answer streams into a preview, to <b>Replace</b> the text, <b>Try again</b> or <b>Discard</b>. The replacement is an edit of the field, undone with <i>Ctrl+Z</i>.
            </p>
            <p>The demos of this page answer offline with <i>fakeAIAssistAdapter</i> and canned rewrites; the <a href="#adapter">Adapter</a> section plugs a real model.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-3">
            <label for="ia-message" class="font-medium">Message</label>
            <textarea #message id="ia-message" pTextarea [(ngModel)]="text" rows="5" class="w-full"></textarea>
            <p-inline-ai-assist [for]="message" [adapter]="adapter" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    text = 'hi team, i wanted to let you know that teh release is delayed to friday because we found a bug in the payment page , sorry for the trouble.';

    adapter = fakeAIAssistAdapter({
        respond: ({ task, text, context }) => {
            if (task !== 'inline') {
                return '';
            }
            const rewrites: Record<string, string> = {
                improve: 'Hi team, the release moves to Friday: we found a bug in the payment page and are fixing it. Sorry for the trouble.',
                fix: 'Hi team, I wanted to let you know that the release is delayed to Friday because we found a bug in the payment page. Sorry for the trouble.',
                shorten: 'Hi team, the release moves to Friday because of a payment page bug.',
                expand: 'Hi team, I wanted to let you know that the release is delayed to Friday. During the final checks we found a bug in the payment page that could charge some customers twice, so we are fixing it and testing again. Sorry for the trouble, and thank you for your patience.',
                simplify: 'Hi team, the release is late. It is now on Friday. We found a bug in the payment page.',
                professional: 'Dear team, please note that the release has been postponed to Friday, as an issue was identified in the payment page. We apologize for any inconvenience.',
                friendly: 'Hey team! Quick heads-up: the release is moving to Friday, we caught a little bug in the payment page. Sorry about that, and thanks for bearing with us!'
            };
            if (context.action === 'prompt') {
                return `${text.trim()} (rewritten for: ${context.prompt})`;
            }
            return context.wholeField ? rewrites[context.action] : this.rewriteSelection(context.action, text.trim());
        }
    });

    /** Canned edits of a selection, for the demo. */
    rewriteSelection(action: string, text: string): string {
        const fixed = text
            .replace(/\bteh\b/g, 'the')
            .replace(/\bi\b/g, 'I')
            .replace(/\s+([,.])/g, '$1');
        const words = fixed.split(/\s+/);
        switch (action) {
            case 'fix':
                return fixed.charAt(0).toUpperCase() + fixed.slice(1);
            case 'shorten':
                return words.slice(0, Math.max(2, Math.ceil(words.length / 2))).join(' ');
            case 'expand':
                return `${fixed}, as we discussed in the last meeting`;
            case 'professional':
                return `please note that ${fixed}`;
            case 'friendly':
                return `${fixed} 🙂`;
            default:
                return fixed;
        }
    }
}
