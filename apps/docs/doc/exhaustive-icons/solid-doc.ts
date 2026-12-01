import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { Icon } from '@exhaustive-ui/core/icon';
import { bell, bellSolid, heart, heartSolid, star, starSolid } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'solid-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, Icon],
    template: `
        <app-docsectiontext>
            <p>
                The solid variant of an icon is a separate constant with the <i>Solid</i> suffix, such as <i>starSolid</i>: it is filled with the current color. Icons made of lines only (arrows, chevrons, check, plus...) have no separate solid
                drawing, their solid look is the stroke at the bold weight: <i>weight="bold"</i>.
            </p>
            <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true" />
        </app-docsectiontext>
        <div class="card flex items-center justify-center gap-6 text-2xl">
            <p-icon [icon]="star" />
            <p-icon [icon]="starSolid" />
            <p-icon [icon]="heart" />
            <p-icon [icon]="heartSolid" />
            <p-icon [icon]="bell" />
            <p-icon [icon]="bellSolid" />
        </div>
    `
})
export class SolidDoc {
    star = star;

    starSolid = starSolid;

    heart = heart;

    heartSolid = heartSolid;

    bell = bell;

    bellSolid = bellSolid;

    code: Code = {
        typescript: `import { star, starSolid } from '@exhaustive-ui/icons/round';

// template
<p-icon [icon]="favorite() ? starSolid : star" />`
    };
}
