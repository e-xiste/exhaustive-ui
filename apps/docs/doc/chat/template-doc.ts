import { Component, signal } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ChatMessage, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { MarkdownModule } from '@exhaustive-ui/core/markdown';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { book, plus, sparkles } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, ChatModule, AvatarModule, ButtonModule, MarkdownModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>header</i> and <i>footer</i> templates frame the conversation, and the <i>empty</i> template replaces the empty state; it receives a <i>send</i> function. The <i>avatar</i> template receives the message, its <i>role</i> and the
                <i>name</i> of its author, and is shown for the roles of <i>avatars</i>.
            </p>
            <p>
                The <i>message</i> template replaces the content of the messages: it receives the message, its <i>index</i>, <i>last</i> and <i>streaming</i>. The <i>composerActions</i> template adds buttons to the toolbar of the composer, with the
                text being written and an <i>insert</i> function that inserts a text at the caret.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-chat class="h-[30rem]" [messages]="messages()" avatars="all" (send)="onSend($event)">
                <ng-template #header>
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                            <svg pIcon [icon]="sparkles" class="text-primary" aria-hidden="true"></svg>
                            <h3 class="m-0 text-base font-semibold">Recipe assistant</h3>
                        </div>
                        <p-button label="New chat" [icon]="plus" [text]="true" size="small" (onClick)="messages.set([])" />
                    </div>
                </ng-template>
                <ng-template #empty let-send="send">
                    <div class="flex flex-col items-center gap-3">
                        <svg pIcon [icon]="book" class="text-3xl text-primary" aria-hidden="true"></svg>
                        <p class="m-0 text-lg font-semibold">What shall we cook today?</p>
                        <p-button label="Surprise me" [outlined]="true" size="small" (onClick)="send('Suggest a dinner recipe')" />
                    </div>
                </ng-template>
                <ng-template #avatar let-role="role">
                    @if (role === 'user') {
                        <p-avatar label="JD" shape="circle" />
                    } @else {
                        <p-avatar [icon]="sparkles" shape="circle" />
                    }
                </ng-template>
                <ng-template #message let-message let-streaming="streaming">
                    @if (message.role === 'user') {
                        <span class="whitespace-pre-wrap">{{ message.content }}</span>
                    } @else {
                        <p-markdown [value]="message.content" [streaming]="streaming" />
                        <span class="block mt-2 text-xs text-muted-color">Chef model · demo</span>
                    }
                </ng-template>
                <ng-template #composerActions let-insert="insert" let-disabled="disabled">
                    <p-button label="Vegetarian" [icon]="plus" [text]="true" size="small" [disabled]="disabled" (onClick)="insert('vegetarian ')" />
                </ng-template>
                <ng-template #footer>Answers are generated and may be inaccurate.</ng-template>
            </p-chat>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    sparkles = sparkles;
    plus = plus;
    book = book;

    messages = signal<ChatMessage[]>([]);

    private nextId = 1;

    onSend({ text }: ChatSendEvent) {
        this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'user', content: text }]);
        setTimeout(() => {
            const answer = `Here is an idea for *${text}*:\n\n1. **Lemon risotto** with peas\n2. A green salad\n3. Strawberries for dessert`;
            this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'assistant', content: answer }]);
        }, 500);
    }
}
