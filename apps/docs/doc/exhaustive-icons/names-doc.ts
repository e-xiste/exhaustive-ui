import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'names-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                To refer to icons by name, for instance from data or a menu model, register them with <i>provideIcons</i> and use the <i>name</i> input. An icon is registered under its key and its kebab case name, so <i>arrowDownLeft</i> and
                <i>arrow-down-left</i> both work. Only the registered icons are bundled. <i>provideIcons</i> works in the application, route and component providers, and adds to the icons of the parent injectors.
            </p>
            <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true" />
            <p>
                The list of every icon name is exported by <i>&#64;exhaustive-ui/icons/names</i> as <i>ICON_NAMES</i>, with the <i>IconName</i> type. It is a separate entry point so that it never lands in an app bundle by accident: use it for tooling
                or an icon picker, not to register all icons.
            </p>
            <app-code [code]="code2" [hideToggleCode]="true" [hideStackBlitz]="true" />
        </app-docsectiontext>
    `
})
export class NamesDoc {
    code: Code = {
        typescript: `// app.config.ts
import { provideIcons } from '@exhaustive-ui/core/icon';
import { check, pencil, trash } from '@exhaustive-ui/icons/round';

export const appConfig = {
    providers: [provideIcons({ check, pencil, trash })]
};

// any template
<p-icon name="trash" />
<p-icon [name]="item.icon" />`
    };

    code2: Code = {
        typescript: `import { ICON_NAMES, type IconName } from '@exhaustive-ui/icons/names';`
    };
}
