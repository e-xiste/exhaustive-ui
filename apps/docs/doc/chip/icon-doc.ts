import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { ChipModule } from '@exhaustive-ui/core/chip';
import { calendar, cog, envelope, home } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'icon-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, ChipModule],
    template: `
        <app-docsectiontext>
            <p>An icon next to the label can be displayed with the <i>icon</i> property.</p>
        </app-docsectiontext>
        <div class="card flex items-center gap-2 flex-wrap">
            <p-chip label="Home" [icon]="home" />
            <p-chip label="Settings" [icon]="cog" />
            <p-chip label="Messages" [icon]="envelope" />
            <p-chip label="Calendar" [icon]="calendar" [removable]="true" />
        </div>
        <app-code></app-code>
    `
})
export class IconDoc {
    home = home;
    cog = cog;
    envelope = envelope;
    calendar = calendar;
}
