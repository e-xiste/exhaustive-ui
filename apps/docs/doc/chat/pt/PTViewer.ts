import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { ChatMessage, ChatModule } from '@exhaustive-ui/core/chat';

@Component({
    selector: 'chat-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, ChatModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-chat class="w-full h-[30rem]" [messages]="messages" feedback editable allowAttachments [maxLength]="200" />
        </app-docptviewer>
    `
})
export class PTViewer {
    messages: ChatMessage[] = [
        { id: 1, role: 'system', content: 'The assistant can make mistakes.' },
        { id: 2, role: 'user', content: 'Summarize this file.', createdAt: new Date(2026, 10, 30, 9, 41), attachments: [{ id: 'f', name: 'report.pdf', size: 52000 }] },
        { id: 3, role: 'assistant', content: 'The report covers **three** topics:\n\n- Sales\n- Hiring\n- Roadmap', createdAt: new Date(2026, 10, 30, 9, 41), feedback: 'up' },
        { id: 4, role: 'user', content: 'Translate it to French.' },
        { id: 5, role: 'assistant', content: 'Le rapport', status: 'error' }
    ];

    docs = [{ data: getPTOptions('Chat'), key: 'Chat' }];
}
