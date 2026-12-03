import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'adapter-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                SmartTextarea sends no request of its own: an adapter connects it to the model of your choice, through an endpoint of your application that holds the API key. Never put the key in the browser. The request has the
                <i>completion</i> task, the <i>text</i> before the caret, <i>instructions</i> built from <i>role</i>, <i>context</i> and <i>phrases</i>, and a <i>context</i> with them, the text <i>after</i> the caret and <i>maxWords</i>.
            </p>
            <p>
                The answer is the words that come next, as a string, a promise or a stream of chunks, shown as they arrive. A request is cancelled with its <i>AbortSignal</i> as soon as the user types, moves the caret or leaves the field, so a fast
                and small model fits this task best. Give the adapter with <i>adapter</i>, or to all the components with <i>provideAIAssist</i>; the same endpoint serves InlineAIAssist and SmartPasteButton.
            </p>
        </app-docsectiontext>
        <app-code [code]="client" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class AdapterDoc {
    client: Code = {
        typescript: `import { provideAIAssist } from '@exhaustive-ui/core/aiassist';

provideAIAssist({
    complete: async function* ({ task, text, instructions, context, signal }) {
        const response = await fetch('/api/ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ task, text, instructions, context }),
            signal // aborted when the user types on
        });
        if (!response.ok || !response.body) {
            throw new Error(\`The server answered \${response.status}\`);
        }
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
            yield chunk.value;
        }
    }
});`
    };
}
