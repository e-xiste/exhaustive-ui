import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { Icon } from '@exhaustive-ui/core/icon';
import { bell, calendar, cog, home, trash, user } from '@exhaustive-ui/icons/round';
import { bell as sharpBell, calendar as sharpCalendar, cog as sharpCog, home as sharpHome, trash as sharpTrash, user as sharpUser } from '@exhaustive-ui/icons/sharp';

@Component({
    selector: 'styles-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, Icon],
    template: `
        <app-docsectiontext>
            <p>
                Both styles have the same icons under the same names. <b>Round</b> has round caps and joins and softened corners, for a friendly interface. <b>Sharp</b> has square caps, miter joins, 45° angles and a cut corner on containers, for a
                technical or editorial look. Pick one per app; the entry point is the only difference.
            </p>
            <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true" />
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4 text-3xl">
            <span class="flex items-center gap-4">
                <span class="w-20 text-sm text-muted-color">Round</span>
                @for (icon of roundIcons; track icon.n) {
                    <p-icon [icon]="icon" />
                }
            </span>
            <span class="flex items-center gap-4">
                <span class="w-20 text-sm text-muted-color">Sharp</span>
                @for (icon of sharpIcons; track icon.n) {
                    <p-icon [icon]="icon" />
                }
            </span>
        </div>
    `
})
export class StylesDoc {
    roundIcons = [home, calendar, bell, trash, cog, user];

    sharpIcons = [sharpHome, sharpCalendar, sharpBell, sharpTrash, sharpCog, sharpUser];

    code: Code = {
        typescript: `import { calendar } from '@exhaustive-ui/icons/round';
// or
import { calendar } from '@exhaustive-ui/icons/sharp';`
    };
}
