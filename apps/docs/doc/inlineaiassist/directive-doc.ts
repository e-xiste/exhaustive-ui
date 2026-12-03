import { Component } from '@angular/core';
import { fakeAIAssistAdapter, provideAIAssist } from '@exhaustive-ui/core/aiassist';
import { InlineAIAssistModule } from '@exhaustive-ui/core/inlineaiassist';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'directive-doc',
    standalone: true,
    imports: [InlineAIAssistModule, InputTextModule, AppCode, AppDocSectionText],
    providers: [
        provideAIAssist(
            fakeAIAssistAdapter({
                respond: (request) => {
                    const fixed = request.text
                        .replace(/\bteh\b/g, 'the')
                        .replace(/\bTeh\b/g, 'The')
                        .replace(/\bwrok\b/g, 'work');
                    return request.task === 'inline' && request.context.action === 'fix' ? fixed : `${fixed.trim()}, reviewed.`;
                }
            })
        )
    ],
    template: `
        <app-docsectiontext>
            <p>
                The <i>pInlineAIAssist</i> directive adds an assistant to an input, a textarea, a <i>contenteditable</i> element or a component that holds one, such as an Editor, with the adapter given to <i>provideAIAssist</i>. It has no button: the
                shortcut and the small button next to a selection open it. To configure it, give it an InlineAIAssist: <i>[pInlineAIAssist]="assist"</i>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-col gap-2">
                <label for="ia-subject" class="font-medium">Subject</label>
                <input pInputText id="ia-subject" pInlineAIAssist value="Teh plan for next week" />
            </div>
            <div class="flex flex-col gap-2">
                <span id="ia-notes-label" class="font-medium">Notes</span>
                <div contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="ia-notes-label" pInlineAIAssist class="min-h-24 rounded-md border border-surface-300 dark:border-surface-600 p-3">
                    <p class="m-0">We need to finish teh wrok on the dashboard before the demo.</p>
                </div>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class DirectiveDoc {}
