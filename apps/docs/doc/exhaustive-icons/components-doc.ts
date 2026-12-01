import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MenuModule } from '@exhaustive-ui/core/menu';
import { TagModule } from '@exhaustive-ui/core/tag';
import { check, cog, download, plus, signOut, starSolid } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'components-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, ButtonModule, MenuModule, TagModule],
    template: `
        <app-docsectiontext>
            <p>
                Every <i>icon</i> input and option of the components takes an icon constant as well as a CSS class: <i>icon</i> of Button, Tag, Chip or Message, <i>loadingIcon</i>, <i>dropdownIcon</i>, <i>closeIcon</i>, and the <i>icon</i> of
                <i>MenuItem</i>, <i>TreeNode</i>, <i>ToastMessageOptions</i> or <i>Confirmation</i>. The component draws it as an inline svg with the classes and pass-through options of its icon element, so the theme sizes and spaces it as before. A
                string keeps rendering the class, and the <i>IconValue</i> type of <i>&#64;exhaustive-ui/core/types/icon</i> accepts both.
            </p>
            <p>In a custom template, <i>iconData()</i> and <i>iconClass()</i> of <i>&#64;exhaustive-ui/core/icon</i> tell the two forms apart.</p>
        </app-docsectiontext>
        <div class="card flex flex-wrap items-start justify-center gap-6">
            <div class="flex flex-col items-start gap-3">
                <p-button label="Save" [icon]="check" />
                <p-button label="Download" [icon]="download" severity="secondary" iconPos="right" />
                <p-tag value="Featured" [icon]="starSolid" severity="warn" />
            </div>
            <p-menu [model]="items" />
        </div>
        <app-code [code]="code" [hideStackBlitz]="true" />
    `
})
export class ComponentsDoc {
    check = check;

    download = download;

    starSolid = starSolid;

    items: MenuItem[] = [
        { label: 'New', icon: plus },
        { label: 'Settings', icon: cog },
        { label: 'Sign out', icon: signOut }
    ];

    code: Code = {
        html: `<p-button label="Save" [icon]="check" />
<p-button label="Download" [icon]="download" severity="secondary" iconPos="right" />
<p-tag value="Featured" [icon]="starSolid" severity="warn" />
<p-menu [model]="items" />`,
        typescript: `import { Component } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MenuModule } from '@exhaustive-ui/core/menu';
import { TagModule } from '@exhaustive-ui/core/tag';
import { check, cog, download, plus, signOut, starSolid } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'app-actions',
    imports: [ButtonModule, MenuModule, TagModule],
    template: \`
        <p-button label="Save" [icon]="check" />
        <p-button label="Download" [icon]="download" severity="secondary" iconPos="right" />
        <p-tag value="Featured" [icon]="starSolid" severity="warn" />
        <p-menu [model]="items" />
    \`
})
export class Actions {
    check = check;
    download = download;
    starSolid = starSolid;

    items: MenuItem[] = [
        { label: 'New', icon: plus },
        { label: 'Settings', icon: cog },
        { label: 'Sign out', icon: signOut }
    ];
}`
    };
}
