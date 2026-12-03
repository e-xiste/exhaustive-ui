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
                InlineAIAssist sends no request of its own and needs no SDK: an adapter connects it to the model of your choice. Its <i>complete</i> function receives a typed request, with the <i>task</i> (<i>inline</i> here), the selected
                <i>text</i>, ready-made <i>instructions</i>, a <i>context</i> (the action, the free prompt, the text around the selection) and an <i>AbortSignal</i>. It returns the new text, a promise of it, or a stream of chunks: an Observable or an
                AsyncIterable of strings, appended to the preview as they arrive.
            </p>
            <p>
                Give the adapter to one component with <i>adapter</i>, or to all of them with <i>provideAIAssist</i>, in the providers of the application or of a component. The same adapter serves InlineAIAssist, SmartPasteButton and SmartTextarea:
                switch on <i>request.task</i> if your backend needs to.
            </p>
            <p>
                Never put the API key of a model provider in the browser. Call an endpoint of your own application, here <i>/api/ai</i>, that holds the key and streams the answer back. The signal cancels the request when the user stops, retries,
                discards or closes the assistant.
            </p>
        </app-docsectiontext>
        <app-code [code]="client" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
        <app-docsectiontext>
            <p>The endpoint sends the instructions and the text to the model and streams its text back, here with plain fetch calls to an OpenAI-compatible chat completions API; adapt it to your provider.</p>
        </app-docsectiontext>
        <app-code [code]="server" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
        <app-docsectiontext>
            <p>In tests and offline demos, <i>fakeAIAssistAdapter</i> answers with canned texts streamed word by word, or throws to simulate an error.</p>
        </app-docsectiontext>
        <app-code [code]="fake" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class AdapterDoc {
    client: Code = {
        typescript: `// app.config.ts
import { provideAIAssist } from '@exhaustive-ui/core/aiassist';

export const appConfig: ApplicationConfig = {
    providers: [
        provideAIAssist({
            complete: async function* ({ task, text, instructions, context, signal }) {
                const response = await fetch('/api/ai', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ task, text, instructions, context }),
                    signal
                });
                if (!response.ok || !response.body) {
                    throw new Error(\`The server answered \${response.status}\`);
                }
                // each chunk of the body is appended to the preview
                const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
                for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
                    yield chunk.value;
                }
            }
        })
    ]
};`
    };

    server: Code = {
        typescript: `// server.ts (Node.js 20+, Express): the API key stays on the server
app.post('/api/ai', async (req, res) => {
    const { task, text, instructions } = req.body;
    const controller = new AbortController();
    req.on('close', () => controller.abort()); // the user stopped or closed the assistant

    const upstream = await fetch(process.env.MODEL_URL + '/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: \`Bearer \${process.env.MODEL_API_KEY}\` },
        body: JSON.stringify({
            model: process.env.MODEL_NAME,
            stream: task !== 'smart-paste',
            messages: [
                { role: 'system', content: instructions },
                { role: 'user', content: text }
            ]
        }),
        signal: controller.signal
    });

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    if (task === 'smart-paste') {
        const answer = await upstream.json();
        return res.end(answer.choices[0].message.content); // a JSON object as text
    }
    // turn the server-sent events of the provider into plain text chunks
    const decoder = new TextDecoder();
    let buffer = '';
    for await (const bytes of upstream.body) {
        buffer += decoder.decode(bytes, { stream: true });
        const lines = buffer.split('\\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
            const data = line.startsWith('data: ') ? line.slice(6) : '';
            if (data && data !== '[DONE]') {
                res.write(JSON.parse(data).choices[0]?.delta?.content ?? '');
            }
        }
    }
    res.end();
});`
    };

    fake: Code = {
        typescript: `import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';

const adapter = fakeAIAssistAdapter({
    latency: 300, // before the first chunk
    chunkDelay: 40, // between two words
    respond: (request) => (request.task === 'inline' ? request.text.toUpperCase() : '')
});`
    };
}
