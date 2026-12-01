import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component, OnInit } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { MessageModule } from '@exhaustive-ui/core/message';
import { send } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'icon-doc',
    standalone: true,
    imports: [MessageModule, AvatarModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The icon of a message is specified with the <i>icon</i> property.</p>
        </app-docsectiontext>
        <div class="card flex justify-center items-center gap-4">
            <p-message severity="info" [icon]="send" class="h-full">Info Message</p-message>
            <p-message severity="success">
                <ng-template #icon>
                    <p-avatar image="https://exhaustive-ui.com/demo/avatar/amyelsner.png" ariaLabel="Amy Elsner" shape="circle" />
                </ng-template>
                <span class="ms-2">How may I help you?</span>
            </p-message>
        </div>
        <app-code></app-code>
    `
})
export class IconDoc implements OnInit {
    send = send;

    ngOnInit() {}
}
