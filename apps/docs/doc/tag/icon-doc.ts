import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { TagModule } from '@exhaustive-ui/core/tag';
import { check, cog, exclamationTriangle, infoCircle, search, times, user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'icon-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, TagModule],
    template: `
        <app-docsectiontext>
            <p>A font icon next to the value can be displayed with the <i>icon</i> property.</p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-2">
            <p-tag [icon]="user" value="Primary" />
            <p-tag [icon]="search" severity="secondary" value="Secondary" />
            <p-tag [icon]="check" severity="success" value="Success" />
            <p-tag [icon]="infoCircle" severity="info" value="Info" />
            <p-tag [icon]="exclamationTriangle" severity="warn" value="Warn" />
            <p-tag [icon]="times" severity="danger" value="Danger" />
            <p-tag [icon]="cog" severity="contrast" value="Contrast" />
        </div>
        <app-code></app-code>
    `
})
export class IconDoc {
    user = user;
    search = search;
    check = check;
    infoCircle = infoCircle;
    exclamationTriangle = exclamationTriangle;
    times = times;
    cog = cog;
}
