import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'integration-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Chat does not talk to a model itself: wire <i>send</i>, <i>stop</i> and <i>retry</i> to your backend. Keep the API key of the model provider on the server: the browser calls an endpoint of your application, here <i>/api/chat</i>, that
                forwards the conversation to the model and streams the answer back, for example as plain text chunks or server-sent events.
            </p>
            <p>
                In the browser, <i>fetch</i> reads the response body as a stream and each chunk is appended to the content of the streaming message. An <i>AbortController</i> cancels the request when the stop button is pressed, and a failed request
                sets the <i>error</i> status so that the answer offers to retry. This example is not run on this page: it needs your own endpoint.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
        <app-docsectiontext>
            <p>The endpoint can stream the text of the model as it arrives, for example with Node.js and the SDK of the provider of your choice:</p>
        </app-docsectiontext>
        <app-code [code]="server" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class IntegrationDoc {
    code: Code = {
        typescript: `import { Component, signal } from '@angular/core';
import { ChatMessage, ChatMessageEvent, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';

@Component({
    selector: 'assistant-chat',
    standalone: true,
    imports: [ChatModule],
    template: \`
        <p-chat
            [messages]="messages()"
            placeholder="Ask anything"
            (send)="onSend($event)"
            (stop)="controller?.abort()"
            (retry)="onRetry($event)"
        />
    \`
})
export class AssistantChat {
    messages = signal<ChatMessage[]>([]);

    controller: AbortController | null = null;

    onSend({ text }: ChatSendEvent) {
        this.messages.update((messages) => [...messages, { id: crypto.randomUUID(), role: 'user', content: text }]);
        this.ask();
    }

    onRetry({ message }: ChatMessageEvent) {
        this.messages.update((messages) => messages.filter((item) => item.id !== message.id));
        this.ask();
    }

    private async ask() {
        const id = crypto.randomUUID();
        const history = this.messages().map(({ role, content }) => ({ role, content }));
        this.messages.update((messages) => [...messages, { id, role: 'assistant', content: '', status: 'streaming' }]);
        this.controller = new AbortController();
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: history }),
                signal: this.controller.signal
            });
            if (!response.ok || !response.body) {
                throw new Error(\`The server answered \${response.status}\`);
            }
            const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
            for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
                this.update(id, (message) => ({ content: message.content + chunk.value }));
            }
            this.update(id, () => ({ status: 'done' }));
        } catch (error) {
            const aborted = (error as Error).name === 'AbortError';
            // stopped: keep the text received so far
            this.update(id, () => (aborted ? { status: 'done' } : { status: 'error', error: 'The answer could not be generated. Retry?' }));
        } finally {
            this.controller = null;
        }
    }

    private update(id: string, changes: (message: ChatMessage) => Partial<ChatMessage>) {
        this.messages.update((messages) => messages.map((message) => (message.id === id ? { ...message, ...changes(message) } : message)));
    }
}`
    };

    server: Code = {
        typescript: `// server.ts (Node.js, Express): the API key stays on the server
app.post('/api/chat', async (req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    const stream = await provider.streamText({ messages: req.body.messages }); // the SDK of your model provider
    req.on('close', () => stream.abort?.()); // the user pressed stop
    for await (const text of stream) {
        res.write(text);
    }
    res.end();
});`
    };
}
