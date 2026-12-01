import { Component } from '@angular/core';
import { MessageModule } from '@exhaustive-ui/core/message';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { check, send, user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'sizes-doc',
    standalone: true,
    imports: [MessageModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Message provides <i>small</i> and <i>large</i> sizes as alternatives to the base.</p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-message size="small" [icon]="send">Small Message</p-message>
            <p-message [icon]="user">Normal Message</p-message>
            <p-message size="large" [icon]="check">Large Message</p-message>
        </div>
        <app-code></app-code>
    `
})
export class SizesDoc {
    send = send;
    user = user;
    check = check;
}
