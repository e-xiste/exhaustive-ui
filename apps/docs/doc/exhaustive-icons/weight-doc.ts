import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { Icon } from '@exhaustive-ui/core/icon';
import { cog, cogSolid } from '@exhaustive-ui/icons/round';
import { cog as sharpCog } from '@exhaustive-ui/icons/sharp';

@Component({
    selector: 'weight-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, Icon],
    template: `
        <app-docsectiontext>
            <p>
                Stroke icons come in three weights that share the same drawing: <i>light</i>, <i>regular</i> (the default) and <i>bold</i>. The <i>weight</i> input sets one explicitly; without it, the weight follows the text through two CSS
                variables, see <a href="#tailwind">Tailwind</a> and <a href="#css">CSS variables</a>.
            </p>
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Weight</th>
                        <th>Round stroke</th>
                        <th>Sharp stroke</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>light</td>
                        <td>1.25</td>
                        <td>1.25</td>
                    </tr>
                    <tr>
                        <td>regular</td>
                        <td>1.75</td>
                        <td>1.5</td>
                    </tr>
                    <tr>
                        <td>bold</td>
                        <td>2.25</td>
                        <td>2</td>
                    </tr>
                </tbody>
            </table>
            <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true" />
        </app-docsectiontext>
        <div class="card flex flex-wrap items-center justify-center gap-8 text-3xl">
            <span class="flex gap-3">
                <p-icon [icon]="cog" weight="light" />
                <p-icon [icon]="cog" weight="regular" />
                <p-icon [icon]="cog" weight="bold" />
                <p-icon [icon]="cogSolid" />
            </span>
            <span class="flex gap-3">
                <p-icon [icon]="sharpCog" weight="light" />
                <p-icon [icon]="sharpCog" weight="regular" />
                <p-icon [icon]="sharpCog" weight="bold" />
            </span>
        </div>
    `
})
export class WeightDoc {
    cog = cog;

    cogSolid = cogSolid;

    sharpCog = sharpCog;

    code: Code = {
        typescript: `<p-icon [icon]="cog" weight="light" />
<p-icon [icon]="cog" weight="regular" />
<p-icon [icon]="cog" weight="bold" />
<p-icon [icon]="cogSolid" />`
    };
}
