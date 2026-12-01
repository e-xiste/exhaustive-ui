import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'migration-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                The <i>icons-migration</i> schematic moves an application from the <i>&#64;openng/icons</i> font to these icons. It also runs once with <i>ng update</i>, with the default options, and can be run again at any time: a second run changes
                nothing.
            </p>
            <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true" />
            <p>
                An empty <i>&lt;i&gt;</i> or <i>&lt;span&gt;</i> whose static class names one icon becomes <i>svg[pIcon]</i>, in inline and external templates. The other classes and attributes stay, <i>pi-spin</i> becomes <i>spin</i>, <i>pi-fw</i> is
                dropped and <i>aria-label</i> becomes <i>label</i>. The icon is imported and exposed on the component, renamed <i>iconCheck</i> when the component already has a <i>check</i>; <i>SvgIcon</i> is added to the imports of the component, or
                of the NgModule declaring it, and <i>&#64;exhaustive-ui/icons</i> to <i>package.json</i>. The renamed font icons follow <i>data/aliases.json</i>: <i>pi-star-fill</i> becomes <i>starSolid</i>.
            </p>
            <app-code [code]="code2" [hideToggleCode]="true" [hideStackBlitz]="true" />
            <ul class="leading-relaxed">
                <li><i>--style=sharp</i> imports the icons from <i>&#64;exhaustive-ui/icons/sharp</i> instead of <i>round</i>.</li>
                <li>
                    <i>--inputs</i> also rewrites the <i>icon</i> input of the components, <i>icon="pi pi-check"</i> to <i>[icon]="check"</i>, and the <i>'pi pi-check'</i> strings and <i>OpenngIcons</i> constants set as the icon of a TypeScript
                    object, such as a menu item. It requires <i>&#64;exhaustive-ui/core</i> 22.13 or later.
                </li>
                <li><i>--remove-font</i> removes the font stylesheet from <i>angular.json</i> and the global stylesheets, and the <i>&#64;openng/icons</i> dependency, once no <i>pi-</i> class is left.</li>
                <li><i>--path</i> limits the migration to a folder, <i>--skip-install</i> leaves the install to you.</li>
            </ul>
            <p>
                Bound or interpolated class lists (<i>[ngClass]</i>, <i>[class]="'pi pi-' + name"</i>, an interpolation), brand logos, which this set does not draw, and unknown names are left as they are, and listed at the end with their file and
                line, along with what the options would rewrite.
            </p>
        </app-docsectiontext>
    `
})
export class MigrationDoc {
    code: Code = {
        command: `ng generate @exhaustive-ui/core:icons-migration
ng generate @exhaustive-ui/core:icons-migration --style=sharp --inputs --remove-font`
    };

    code2: Code = {
        typescript: `<!-- before -->
<i class="pi pi-check text-xl" aria-hidden="true"></i>
<p-button icon="pi pi-trash" />

<!-- after, the button with --inputs -->
<svg pIcon [icon]="check" class="text-xl" aria-hidden="true"></svg>
<p-button [icon]="trash" />

// the component
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { check, trash } from '@exhaustive-ui/icons/round';

@Component({ imports: [SvgIcon], ... })
export class App {
    protected readonly check = check;
    protected readonly trash = trash;
}`
    };
}
