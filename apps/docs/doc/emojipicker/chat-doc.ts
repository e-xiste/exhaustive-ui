import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ChatMessage, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { EmojiPickerModule } from '@exhaustive-ui/core/emojipicker';
import { PopoverModule } from '@exhaustive-ui/core/popover';
import { faceSmile } from '@exhaustive-ui/icons/round';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'chat-doc',
    standalone: true,
    imports: [EmojiPickerModule, ChatModule, ButtonModule, PopoverModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>composerActions</i> template of Chat adds buttons to its composer and gives an <i>insert</i> function, which writes a text at the caret and gives the focus back to the composer. An emoji button in that template opens the picker
                in a popover.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-chat class="h-[26rem]" [messages]="messages()" placeholder="Write a message" (send)="onSend($event)">
                <ng-template #composerActions let-insert="insert" let-disabled="disabled">
                    <p-button [icon]="faceSmile" ariaLabel="Insert emoji" severity="secondary" [text]="true" [rounded]="true" size="small" [disabled]="disabled" (onClick)="op.toggle($event)" />
                    <p-popover #op ariaLabel="Insert emoji">
                        <p-emoji-picker [autofocus]="true" (emojiSelect)="insert($event.unicode); op.hide()" />
                    </p-popover>
                </ng-template>
            </p-chat>
        </div>
        <app-code></app-code>
    `
})
export class ChatDoc {
    faceSmile = faceSmile;

    messages = signal<ChatMessage[]>([{ id: 1, role: 'assistant', content: 'Hello! How did the hike go? 🥾' }]);

    private nextId = 2;

    onSend({ text }: ChatSendEvent) {
        this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'user', content: text }]);
        setTimeout(() => {
            this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'assistant', content: 'Sounds great, thanks for sharing! 🙌' }]);
        }, 500);
    }
}
