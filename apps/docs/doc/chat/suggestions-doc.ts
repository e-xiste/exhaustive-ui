import { Component, signal } from '@angular/core';
import { ChatMessage, ChatModule, ChatSendEvent, ChatSuggestion } from '@exhaustive-ui/core/chat';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'suggestions-doc',
    standalone: true,
    imports: [ChatModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>suggestions</i> are prompts shown above the composer while the conversation is empty. A suggestion is a text, or an object with a visible <i>label</i> and the <i>text</i> to send. Choosing one emits <i>send</i> right away. Use
                <i>maxLength</i> to limit the length of a message: a counter appears in the composer.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-chat class="h-96" [messages]="messages()" [suggestions]="suggestions" [maxLength]="500" (send)="onSend($event)" />
        </div>
        <app-code></app-code>
    `
})
export class SuggestionsDoc {
    messages = signal<ChatMessage[]>([]);

    suggestions: (string | ChatSuggestion)[] = ['What is a signal?', 'Write a unit test for a pipe', { label: 'Explain OnPush', text: 'Explain the OnPush change detection strategy in two sentences.' }];

    private nextId = 1;

    onSend({ text }: ChatSendEvent) {
        this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'user', content: text }]);
        setTimeout(() => {
            this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'assistant', content: `Good question! This demo does not call a model, but your app would answer *${text}* here.` }]);
        }, 500);
    }
}
