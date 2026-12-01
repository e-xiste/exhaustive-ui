import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MessageModule } from '@exhaustive-ui/core/message';
import { send } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'message-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, MessageModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-message [closable]="true" severity="info" [icon]="send">Info Message</p-message>
        </app-docptviewer>
    `
})
export class PTViewer {
    send = send;

    docs = [
        {
            data: getPTOptions('Message'),
            key: 'Message'
        }
    ];
}
