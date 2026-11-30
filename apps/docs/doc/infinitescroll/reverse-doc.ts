import { Component, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { InfiniteScroll } from '@exhaustive-ui/core/infinitescroll';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Message {
    id: number;
    author: string;
    text: string;
    mine: boolean;
}

@Component({
    selector: 'reverse-doc',
    standalone: true,
    imports: [InfiniteScroll, FormsModule, ButtonModule, InputTextModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>direction="up"</i>, the list starts at its end and <i>scrolledUp</i> asks for older items when its start comes into view, like the history of a chat. The directive keeps the visible messages in place while older ones are
                inserted above them, so the reader does not lose their position, and keeps the list at its end when a new message arrives while the reader is already there. <i>scrollToEnd()</i> brings the newest message into view, after sending one
                for example.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex flex-col gap-3 max-w-xl mx-auto">
                <div
                    pInfiniteScroll
                    #history="pInfiniteScroll"
                    direction="up"
                    itemSelector="[data-message]"
                    [loading]="loading()"
                    [hasMore]="hasMore()"
                    (scrolledUp)="loadOlder()"
                    role="region"
                    aria-label="Conversation"
                    tabindex="0"
                    class="h-80 overflow-auto border border-surface rounded-border p-3 flex flex-col gap-2"
                >
                    @if (!hasMore()) {
                        <p class="text-center text-sm text-muted-color m-0">Start of the conversation</p>
                    }
                    @if (loading()) {
                        <p class="text-center text-sm text-muted-color m-0">Loading older messages...</p>
                    }
                    @for (message of messages(); track message.id) {
                        <div data-message class="max-w-[80%] px-3 py-2 rounded-border" [class]="message.mine ? 'self-end bg-primary text-primary-contrast' : 'self-start bg-emphasis'">
                            <span class="block text-xs font-semibold">{{ message.author }}</span>
                            {{ message.text }}
                        </div>
                    }
                </div>
                <form class="flex gap-2" (ngSubmit)="send()">
                    <input pInputText name="draft" [(ngModel)]="draft" aria-label="Message" placeholder="Write a message" class="flex-1" />
                    <p-button type="submit" label="Send" [disabled]="!draft.trim()" />
                </form>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class ReverseDoc {
    history = viewChild.required<InfiniteScroll>('history');

    messages = signal<Message[]>(this.page(1000, 15));

    loading = signal(false);

    hasMore = signal(true);

    draft = '';

    loadOlder() {
        this.loading.set(true);
        setTimeout(() => {
            const oldest = this.messages()[0].id;
            this.messages.update((messages) => [...this.page(oldest - 15, 15), ...messages]);
            this.hasMore.set(oldest - 15 > 925);
            this.loading.set(false);
        }, 600);
    }

    send() {
        const text = this.draft.trim();
        if (text) {
            const last = this.messages()[this.messages().length - 1].id;
            this.messages.update((messages) => [...messages, { id: last + 1, author: 'You', text, mine: true }]);
            this.draft = '';
            setTimeout(() => this.history().scrollToEnd());
        }
    }

    page(start: number, size: number): Message[] {
        return Array.from({ length: size }, (_, i) => {
            const id = start + i;
            const mine = id % 3 === 0;
            return { id, author: mine ? 'You' : 'Amy', text: `Message ${id - 924}`, mine };
        });
    }
}
