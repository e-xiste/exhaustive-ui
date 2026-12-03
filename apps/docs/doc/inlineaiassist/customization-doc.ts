import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { InlineAIAssistAction, InlineAIAssistDefaultAction, InlineAIAssistModule } from '@exhaustive-ui/core/inlineaiassist';
import { TextareaModule } from '@exhaustive-ui/core/textarea';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'customization-doc',
    standalone: true,
    imports: [InlineAIAssistModule, TextareaModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>actions</i> lists the actions, in order: the identifiers of the built-in ones, <i>improve</i>, <i>fix</i>, <i>shorten</i>, <i>expand</i>, <i>simplify</i>, <i>professional</i> and <i>friendly</i>, and your own actions with an
                <i>id</i>, a <i>label</i>, the <i>instructions</i> sent to the model and optional search <i>keywords</i>. <i>freePrompt</i> allows typed instructions, <i>shortcut</i> changes the keyboard shortcut (<i>Mod</i> is Ctrl, or ⌘ on Apple
                devices; null disables it), <i>iconOnly</i>, <i>variant</i> and <i>size</i> style the button, and <i>labels</i> translates the texts.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-3">
            <label for="ia-product" class="font-medium">Product description</label>
            <textarea #product id="ia-product" pTextarea [(ngModel)]="text" rows="3" class="w-full"></textarea>
            <div class="flex items-center gap-2">
                <p-inline-ai-assist [for]="product" [adapter]="adapter" [actions]="actions" shortcut="Alt+Shift+A" [iconOnly]="true" variant="text" [labels]="{ trigger: 'Rewrite with AI', promptPlaceholder: 'Describe the change…' }" />
                <span class="text-sm text-surface-600 dark:text-surface-300">Or press Alt+Shift+A in the field.</span>
            </div>
        </div>
        <app-code></app-code>
        <app-code [code]="config" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class CustomizationDoc {
    text = 'Lightweight running shoes with a breathable mesh and a cushioned sole for long distances.';

    actions: (InlineAIAssistDefaultAction | InlineAIAssistAction)[] = [
        'fix',
        'shorten',
        { id: 'seo', label: 'Optimize for search engines', instructions: 'Rewrite the product description for search engines, with the main keywords early, under 160 characters.', keywords: ['seo'] },
        { id: 'french', label: 'Translate into French', instructions: 'Translate the text into French.', keywords: ['translate'] }
    ];

    adapter = fakeAIAssistAdapter({
        respond: (request) => {
            if (request.task !== 'inline') {
                return '';
            }
            const answers: Record<string, string> = {
                fix: request.text,
                shorten: 'Light, breathable running shoes with a cushioned sole.',
                seo: 'Lightweight running shoes: breathable mesh, cushioned sole, made for long-distance running.',
                french: 'Chaussures de course légères avec un mesh respirant et une semelle amortie pour les longues distances.'
            };
            return answers[request.context.action] ?? `${request.text} (${request.context.prompt})`;
        }
    });

    config: Code = {
        typescript: `provideExhaustive({
    translation: {
        aria: {
            aiAssist: 'Demander à l’IA',
            aiAssistant: 'Assistant IA',
            aiPrompt: 'Demander à l’IA de modifier ou d’écrire'
        }
    }
});`
    };
}
