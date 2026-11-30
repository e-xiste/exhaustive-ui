import { Component, signal } from '@angular/core';
import { ChatMessage, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'attachments-doc',
    standalone: true,
    imports: [ChatModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>allowAttachments</i>, the composer has an attach button that opens the file picker, filtered by <i>accept</i>; files can also be pasted in the textarea. The files to send are listed as chips with a labelled remove button, up
                to <i>maxAttachments</i>, and <i>send</i> emits them with the text, each with its <i>file</i>. A message can then show its <i>attachments</i>, with a link when they have a <i>url</i>. <i>draftAttachments</i> holds the files to send,
                to validate or add them from the application.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-chat class="h-96" [messages]="messages()" allowAttachments accept="image/*,.pdf,.txt,.md" [maxAttachments]="3" placeholder="Attach up to 3 files" (send)="onSend($event)" />
        </div>
        <app-code></app-code>
    `
})
export class AttachmentsDoc {
    messages = signal<ChatMessage[]>([]);

    private nextId = 1;

    onSend({ text, attachments }: ChatSendEvent) {
        // keep the name and size only: upload the files to your server to give them a url
        const files = attachments.map(({ id, name, size, type }) => ({ id, name, size, type }));
        this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'user', content: text, attachments: files }]);
        const names = files.map((file) => `\`${file.name}\``).join(', ');
        setTimeout(() => {
            this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'assistant', content: files.length ? `I received ${files.length} file(s): ${names}.` : 'Attach a file to try it.' }]);
        }, 500);
    }
}
