import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { bell, inbox } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'button-doc',
    standalone: true,
    imports: [ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Buttons have built-in support for badges to display a badge inline.</p>
        </app-docsectiontext>

        <div class="card flex justify-center flex-wrap gap-4">
            <p-button label="Emails" [icon]="bell" label="Notifications" badge="2" />
            <p-button label="Inbox" [icon]="inbox" badge="2" badgeSeverity="contrast" outlined />
        </div>

        <app-code></app-code>
    `
})
export class ButtonDoc {
    bell = bell;
    inbox = inbox;
}
