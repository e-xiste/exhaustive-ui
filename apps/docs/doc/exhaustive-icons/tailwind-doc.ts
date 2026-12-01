import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { Icon } from '@exhaustive-ui/core/icon';
import { check, download, exclamationTriangle } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'tailwind-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, Icon],
    template: `
        <app-docsectiontext>
            <p>An icon is drawn at <i>1em</i> in <i>currentColor</i>, so the text utilities style it with no icon-specific class:</p>
            <ul>
                <li><b>Size</b>: <i>text-sm</i>, <i>text-2xl</i>... on the icon or its parent. A size utility such as <i>size-8</i> on the icon also works, the icon CSS has zero specificity.</li>
                <li><b>Color</b>: <i>text-green-700</i>, <i>text-primary</i>...</li>
                <li>
                    <b>Weight</b>: with the <a href="https://www.npmjs.com/package/&#64;exhaustive-ui/tailwindcss" target="_blank" rel="noopener noreferrer">&#64;exhaustive-ui/tailwindcss</a> plugin, the font weight utilities also set the stroke
                    weight: <i>font-thin</i>, <i>font-extralight</i> and <i>font-light</i> draw light strokes, <i>font-normal</i> and <i>font-medium</i> regular strokes, <i>font-semibold</i> to <i>font-black</i> bold strokes. A
                    <i>font-semibold</i> button label gets bold icons with no extra work.
                </li>
            </ul>
            <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true" />
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <span class="flex items-center gap-2 text-sm font-light text-green-700 dark:text-green-400"><p-icon [icon]="check" /> Saved</span>
            <span class="flex items-center gap-2 text-xl font-semibold text-orange-700 dark:text-orange-400"><p-icon [icon]="exclamationTriangle" /> Check the form</span>
            <span class="flex items-center gap-2 text-3xl font-black"><p-icon [icon]="download" /> Download</span>
        </div>
    `
})
export class TailwindDoc {
    check = check;

    exclamationTriangle = exclamationTriangle;

    download = download;

    code: Code = {
        typescript: `<span class="text-sm font-light text-green-700 dark:text-green-400"><p-icon [icon]="check" /> Saved</span>
<span class="text-xl font-semibold text-orange-700 dark:text-orange-400"><p-icon [icon]="exclamationTriangle" /> Check the form</span>
<span class="text-3xl font-black"><p-icon [icon]="download" /> Download</span>`
    };
}
