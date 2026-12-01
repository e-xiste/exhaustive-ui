import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'installation-icons-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, RouterModule],
    template: `
        <app-docsectiontext>
            <p>
                ExhaustiveUI components ship their own SVG icons, so an icon library is optional: install one only for the icons you add yourself, through an <i>icon</i> input or a template. Every example in this documentation uses
                <a [routerLink]="'/exhaustive-icons'" class="doc-link">Exhaustive Icons</a>, inline SVG constants with no font and no stylesheet; install the package if you want the demos to look the way they do here.
            </p>
            <app-code [code]="installCode" [hideToggleCode]="true" class="block mb-4"></app-code>
            <p>Then import the icons you use and pass them to the <i>icon</i> input of a component, or draw them with <i>svg[pIcon]</i>. Only the imported icons are bundled. The CSS class of an icon font still works as an <i>icon</i> value.</p>
            <app-code [code]="importCode" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class InstallationIconsDoc {
    installCode: Code = {
        command: `npm install @exhaustive-ui/icons`
    };

    importCode: Code = {
        typescript: `import { SvgIcon } from '@exhaustive-ui/core/icon';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { check, trash } from '@exhaustive-ui/icons/round';

@Component({
    imports: [ButtonModule, SvgIcon],
    template: \`
        <p-button label="Save" [icon]="check" />
        <svg pIcon [icon]="trash"></svg>
    \`
})
export class Example {
    check = check;
    trash = trash;
}`
    };
}
