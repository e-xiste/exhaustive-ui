import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ChatEditEvent, ChatFeedbackEvent, ChatMessage, ChatMessageEvent, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'actions-doc',
    standalone: true,
    imports: [ChatModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Every complete message has a copy button, hidden with <i>copyButton</i> false: it copies the Markdown of the message, shows <i>Copied</i>, announces it and emits <i>messageCopy</i>. The last answer has a regenerate button that emits
                <i>retry</i>, hidden with <i>retryButton</i> false.
            </p>
            <p>
                With <i>feedback</i>, the answers have thumbs up and down toggle buttons: <i>feedbackChange</i> emits the new value, store it in the <i>feedback</i> of the message. With <i>editable</i>, the last user message has an edit button that
                opens it in a textarea: Enter saves and emits <i>edit</i> with the new text, Escape cancels.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-chat class="h-[30rem]" [messages]="messages()" feedback editable (send)="onSend($event)" (stop)="stop()" (retry)="onRetry($event)" (feedbackChange)="onFeedback($event)" (edit)="onEdit($event)" />
        </div>
        <app-code></app-code>
    `
})
export class ActionsDoc {
    messages = signal<ChatMessage[]>([
        { id: 1, role: 'user', content: 'Give me a name for a cat.' },
        { id: 2, role: 'assistant', content: 'How about **Pixel**? It is short, modern and easy to call.' }
    ]);

    private nextId = 3;

    private names = ['Miso', 'Biscuit', 'Nimbus', 'Pepper', 'Mochi', 'Ziggy'];

    private timer?: ReturnType<typeof setInterval>;

    constructor() {
        inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    }

    onSend({ text }: ChatSendEvent) {
        this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'user', content: text }]);
        this.answer();
    }

    onRetry({ message }: ChatMessageEvent) {
        // regenerate: replace the answer with a new one
        this.messages.update((messages) => messages.filter((item) => item.id !== message.id));
        this.answer();
    }

    onFeedback({ message, value }: ChatFeedbackEvent) {
        this.messages.update((messages) => messages.map((item) => (item.id === message.id ? { ...item, feedback: value } : item)));
    }

    onEdit({ message, text }: ChatEditEvent) {
        // keep the conversation up to the edited message, then answer it again
        const index = this.messages().findIndex((item) => item.id === message.id);
        this.messages.update((messages) => [...messages.slice(0, index), { ...message, content: text }]);
        this.answer();
    }

    stop() {
        clearInterval(this.timer);
        this.messages.update((messages) => messages.map((message) => (message.status === 'streaming' ? { ...message, status: 'done' } : message)));
    }

    private answer() {
        const id = this.nextId++;
        const name = this.names[Math.floor(Math.random() * this.names.length)];
        const answer = `What about **${name}**? Press the regenerate button for another idea, or rate this one.`;
        this.messages.update((messages) => [...messages, { id, role: 'assistant', content: '', status: 'streaming' }]);
        let length = 0;
        clearInterval(this.timer);
        this.timer = setInterval(() => {
            length = Math.min(answer.length, length + 3);
            const done = length >= answer.length;
            this.messages.update((messages) => messages.map((message) => (message.id === id ? { ...message, content: answer.slice(0, length), status: done ? 'done' : 'streaming' } : message)));
            if (done) {
                clearInterval(this.timer);
            }
        }, 30);
    }
}
