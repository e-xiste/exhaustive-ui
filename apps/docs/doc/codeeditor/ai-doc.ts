import { Component, signal } from '@angular/core';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'ai-doc',
    standalone: true,
    imports: [CodeEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <b>Ask AI</b> sends the selected code, or the whole code when nothing is selected, with the language and what the user asks for. The answer never changes the code by itself: it is shown as removed and added lines, the code cannot be
                edited meanwhile, and only <b>Apply</b> writes it, as a single step that <i>Ctrl+Z</i> undoes. <b>Stop</b> cancels a request, and <b>Discard</b> or <i>Escape</i> drops the proposal. <i>onAIApply</i> and <i>onAIDiscard</i> tell what
                was decided.
            </p>
            <p>
                ExhaustiveUI calls no model: give an adapter to <i>aiAssist</i>, or one for the whole application with <i>provideAIAssist</i>, as in <a href="/inlineaiassist#adapter" class="doc-link">InlineAIAssist</a>. Without an adapter the button
                is not shown. This demo answers offline: whatever you ask, it handles the missing customer.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-code-editor [(value)]="code" language="typescript" [aiAssist]="adapter" ariaLabel="Greeting function" />
        </div>
        <app-code></app-code>
    `
})
export class AiDoc {
    code = signal(`import { findCustomer } from './customers';

export async function greeting(id: number) {
  const customer = await findCustomer(id);
  return 'Hello ' + customer.name;
}
`);

    adapter = fakeAIAssistAdapter({
        respond: ({ text }) => text.replace('greeting(id: number) {', 'greeting(id: number): Promise<string> {').replace("  return 'Hello ' + customer.name;", "  if (!customer) {\n    return 'Hello';\n  }\n  return `Hello ${customer.name}`;")
    });
}
