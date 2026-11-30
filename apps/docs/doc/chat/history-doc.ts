import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ChatMessage, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'history-doc',
    standalone: true,
    imports: [ChatModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A long conversation can be loaded page by page. With <i>hasMoreHistory</i>, scrolling to the start of the conversation emits <i>loadHistory</i> with the oldest message shown: set <i>loadingHistory</i> while older messages load,
                prepend them, and turn <i>hasMoreHistory</i> off at the start of the conversation. The messages in view keep their position while older ones are inserted above them.
            </p>
            <p>
                The list is built on the <i>InfiniteScroll</i> directive: screen readers hear when older messages load and when the start is reached, and Page Up and Page Down move the focus from message to message. The messages loaded this way are
                not announced as new answers.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-chat class="h-96" [messages]="messages()" [hasMoreHistory]="hasMore()" [loadingHistory]="loading()" (loadHistory)="loadOlder()" (send)="onSend($event)" />
        </div>
        <app-code></app-code>
    `
})
export class HistoryDoc {
    // a conversation of 60 messages, of which the 10 newest are shown first
    private archive: ChatMessage[] = Array.from({ length: 60 }, (_, index) => ({
        id: index + 1,
        role: index % 2 ? 'assistant' : 'user',
        content: index % 2 ? `Answer **${(index + 1) / 2}**, loaded from the history.` : `Question ${index / 2 + 1}`,
        createdAt: new Date(2026, 10, 30, 9, index)
    }));

    messages = signal<ChatMessage[]>(this.archive.slice(-10));

    loading = signal(false);

    hasMore = signal(true);

    private nextId = 1000;

    private timer?: ReturnType<typeof setTimeout>;

    constructor() {
        inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    }

    loadOlder() {
        this.loading.set(true);
        // simulates a request for the 10 messages before the oldest one shown
        this.timer = setTimeout(() => {
            const oldest = this.archive.findIndex((message) => message.id === this.messages()[0].id);
            const older = this.archive.slice(Math.max(0, oldest - 10), oldest);
            this.messages.update((messages) => [...older, ...messages]);
            this.hasMore.set(oldest - 10 > 0);
            this.loading.set(false);
        }, 700);
    }

    onSend({ text }: ChatSendEvent) {
        this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'user', content: text, createdAt: new Date() }]);
    }
}
