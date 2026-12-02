import { Component, signal } from '@angular/core';
import { ChatMessage, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { SpeechToTextButtonModule } from '@exhaustive-ui/core/speechtotextbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'chat-doc',
    standalone: true,
    imports: [ChatModule, SpeechToTextButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                In a Chat, put the button in the <i>composerActions</i> template, next to the attach button, and bind the same signal to the <i>draft</i> of the Chat and to the <i>transcript</i> of the button: the words appear in the composer as they
                are said, the interim ones replaced, and the user can correct them before sending. <i>disabled</i> comes from the template context, so the button follows the Chat.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-chat class="h-[24rem]" [messages]="messages()" [(draft)]="draft" placeholder="Type or dictate a message" (send)="onSend($event)">
                <ng-template #composerActions let-disabled="disabled">
                    <p-speech-to-text-button [(transcript)]="draft" [disabled]="disabled" [iconOnly]="true" variant="text" [rounded]="true" size="small" ariaLabel="Dictate a message" [tooltip]="true" />
                </ng-template>
            </p-chat>
        </div>
        <app-code></app-code>
    `
})
export class ChatDoc {
    draft = signal('');

    messages = signal<ChatMessage[]>([{ id: 1, role: 'assistant', content: 'Press the microphone and dictate your message, then send it.' }]);

    private nextId = 2;

    onSend({ text }: ChatSendEvent) {
        this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'user', content: text }, { id: this.nextId++, role: 'assistant', content: `You said: *${text}*` }]);
    }
}
