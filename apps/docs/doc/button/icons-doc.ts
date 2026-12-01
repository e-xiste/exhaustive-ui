import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { check, home, refresh, search, user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'icons-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, ButtonModule],
    template: `
        <app-docsectiontext>
            <p>Icon of a button is specified with <i>icon</i> property and position is configured using <i>iconPos</i> attribute.</p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <div class="flex flex-wrap gap-4 justify-center">
                <p-button [icon]="home" ariaLabel="Home" />
                <p-button label="Profile" [icon]="user" />
                <p-button label="Save" [icon]="check" iconPos="right" />
            </div>
            <div class="flex flex-wrap gap-4 justify-center">
                <p-button label="Search" [icon]="search" iconPos="top" />
                <p-button label="Update" [icon]="refresh" iconPos="bottom" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class IconsDoc {
    home = home;
    user = user;
    check = check;
    search = search;
    refresh = refresh;
}
