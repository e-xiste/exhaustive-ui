import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatMessage, ChatMessageEvent, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'streaming-doc',
    standalone: true,
    imports: [ChatModule, FormsModule, ToggleSwitchModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                While a message has the <i>streaming</i> status, or while <i>generating</i> is set, the send button becomes a stop button that emits <i>stop</i>: cancel the request there, keep the text received so far and set the status to
                <i>done</i>. The conversation is <i>aria-busy</i> and the answer shows a caret. Enter does not send another message until the answer is complete.
            </p>
            <p>
                A request that fails sets the <i>error</i> status, with an optional <i>error</i> text: the answer shows the error and a <i>Retry</i> button that emits <i>retry</i>. The conversation stays at its newest message while the answer grows,
                only if the reader is already there: scroll up during an answer and a <i>Jump to latest</i> button appears instead.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex items-center gap-2">
                <p-toggle-switch inputId="chat-fail" [(ngModel)]="fail" />
                <label for="chat-fail">Fail the next answer</label>
            </div>
            <p-chat class="h-[28rem]" [messages]="messages()" placeholder="Ask for a long answer" (send)="onSend($event)" (stop)="stop()" (retry)="onRetry($event)" />
        </div>
        <app-code></app-code>
    `
})
export class StreamingDoc {
    messages = signal<ChatMessage[]>([]);

    fail = false;

    private nextId = 1;

    private timer?: ReturnType<typeof setInterval>;

    constructor() {
        inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    }

    onSend({ text }: ChatSendEvent) {
        this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'user', content: text }]);
        this.ask();
    }

    onRetry({ message }: ChatMessageEvent) {
        // drop the failed answer and ask again
        this.messages.update((messages) => messages.filter((item) => item.id !== message.id));
        this.ask();
    }

    stop() {
        clearInterval(this.timer);
        this.messages.update((messages) => messages.map((message) => (message.status === 'streaming' ? { ...message, status: 'done' } : message)));
    }

    private ask() {
        const id = this.nextId++;
        const fail = this.fail;
        this.fail = false;
        this.messages.update((messages) => [...messages, { id, role: 'assistant', content: '', status: 'streaming' }]);
        const answer = Array.from({ length: 24 }, (_, index) => `${index + 1}. A **step** of a long answer, streamed token by token so that you have time to stop it.`).join('\n');
        let length = 0;
        clearInterval(this.timer);
        this.timer = setInterval(() => {
            length = Math.min(answer.length, length + 3 + Math.floor(Math.random() * 4));
            if (fail && length > answer.length / 3) {
                clearInterval(this.timer);
                this.update(id, { status: 'error', error: 'The connection was lost. Your question was not lost: retry it.' });
                return;
            }
            const done = length >= answer.length;
            this.update(id, { content: answer.slice(0, length), status: done ? 'done' : 'streaming' });
            if (done) {
                clearInterval(this.timer);
            }
        }, 30);
    }

    private update(id: number, changes: Partial<ChatMessage>) {
        this.messages.update((messages) => messages.map((message) => (message.id === id ? { ...message, ...changes } : message)));
    }
}
