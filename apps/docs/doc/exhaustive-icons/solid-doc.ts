import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { Icon } from '@exhaustive-ui/core/icon';
import { bell, bellSolid, check, checkSolid, heart, heartSolid, star, starSolid } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'solid-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, Icon],
    template: `
        <app-docsectiontext>
            <p>
                Every icon has a solid variant, a separate constant with the <i>Solid</i> suffix such as <i>starSolid</i>, filled with the current color. Icons made of lines only (arrows, chevrons, check, plus...) have no shape to fill: their
                <i>Solid</i> constant, such as <i>checkSolid</i>, is the same path drawn at the Bold width of its style, whatever the weight of the text. It reuses the path of the stroke constant, so importing both costs only a few bytes.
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
            <p-icon [icon]="check" />
            <p-icon [icon]="checkSolid" />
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

    check = check;

    checkSolid = checkSolid;

    code: Code = {
        typescript: `import { check, checkSolid, star, starSolid } from '@exhaustive-ui/icons/round';

// template
<p-icon [icon]="favorite() ? starSolid : star" />
<p-icon [icon]="done() ? checkSolid : check" />`
    };
}
