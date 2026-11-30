import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ChatMessage, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [ChatModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Chat displays the <i>messages</i>, each with a unique <i>id</i>, a <i>role</i> (<i>user</i>, <i>assistant</i> or <i>system</i>) and a Markdown <i>content</i>. When the user sends a message, <i>send</i> emits its text: add it to the
                messages with an empty assistant message whose <i>status</i> is <i>streaming</i>, then append the tokens of the answer to its content and set its status to <i>done</i> at the end. This demo streams a fake answer, without network.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-chat class="h-[28rem]" [messages]="messages()" placeholder="Ask about ExhaustiveUI" (send)="onSend($event)" (stop)="stop()" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    messages = signal<ChatMessage[]>([{ id: 1, role: 'assistant', content: 'Hi! I am a **demo assistant**: my answers are written in advance and streamed token by token. Ask me anything.' }]);

    private nextId = 2;

    private timer?: ReturnType<typeof setInterval>;

    constructor() {
        inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    }

    onSend({ text }: ChatSendEvent) {
        const answerId = this.nextId + 1;
        this.messages.update((messages) => [...messages, { id: this.nextId, role: 'user', content: text }, { id: answerId, role: 'assistant', content: '', status: 'streaming' }]);
        this.nextId += 2;
        this.stream(answerId, this.answer(text));
    }

    stop() {
        clearInterval(this.timer);
        this.messages.update((messages) => messages.map((message) => (message.status === 'streaming' ? { ...message, status: 'done' } : message)));
    }

    // a fake language model: appends a few characters every 30ms
    private stream(id: number, answer: string) {
        let length = 0;
        clearInterval(this.timer);
        this.timer = setInterval(() => {
            length = Math.min(answer.length, length + 2 + Math.floor(Math.random() * 5));
            const done = length >= answer.length;
            this.messages.update((messages) => messages.map((message) => (message.id === id ? { ...message, content: answer.slice(0, length), status: done ? 'done' : 'streaming' } : message)));
            if (done) {
                clearInterval(this.timer);
            }
        }, 30);
    }

    private answer(question: string) {
        return [
            `You asked: *${question}*. Here is what a streamed answer can hold:`,
            '',
            '- **Markdown**, rendered while it arrives',
            '- `inline code` and code blocks with a copy button',
            '',
            '```ts',
            "messages.update((list) => [...list, { id, role: 'assistant', content: '', status: 'streaming' }]);",
            '```',
            '',
            'Screen readers hear the answer once it is complete, not token by token.'
        ].join('\n');
    }
}
