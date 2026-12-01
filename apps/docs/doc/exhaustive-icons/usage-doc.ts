import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { Icon, SvgIcon } from '@exhaustive-ui/core/icon';
import { check, search, times, user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'usage-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, Icon, SvgIcon],
    template: `
        <app-docsectiontext>
            <p>
                Import the icons from <i>&#64;exhaustive-ui/icons/round</i> or <i>&#64;exhaustive-ui/icons/sharp</i> and pass them to the <i>icon</i> input. Each icon is a constant named after the icon in camel case: <i>arrow-down-left</i> is
                <i>arrowDownLeft</i>. Only the imported icons end up in the bundle.
            </p>
            <p><i>&lt;p-icon&gt;</i> renders an svg inside the p-icon element. On an svg element, <i>pIcon</i> renders the svg alone, with one path: the smallest markup, recommended for lists and tables with many icons.</p>
            <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true" />
        </app-docsectiontext>
        <div class="card flex items-center justify-center gap-6 text-2xl">
            <p-icon [icon]="check" />
            <p-icon [icon]="times" />
            <svg pIcon [icon]="search"></svg>
            <svg pIcon [icon]="user"></svg>
        </div>
    `
})
export class UsageDoc {
    check = check;

    times = times;

    search = search;

    user = user;

    code: Code = {
        typescript: `import { Component } from '@angular/core';
import { Icon, SvgIcon } from '@exhaustive-ui/core/icon';
import { check, search, times, user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'app-toolbar',
    imports: [Icon, SvgIcon],
    template: \`
        <p-icon [icon]="check" />
        <p-icon [icon]="times" />
        <svg pIcon [icon]="search"></svg>
        <svg pIcon [icon]="user"></svg>
    \`
})
export class Toolbar {
    check = check;
    times = times;
    search = search;
    user = user;
}`
    };
}
