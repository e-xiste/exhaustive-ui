import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'import-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>The same entry point exports the <i>CopyToClipboard</i> directive, for any element, and <i>writeToClipboard</i>, the function both use, to copy from your own code.</p>
        </app-docsectiontext>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { CopyButton, CopyToClipboard } from '@exhaustive-ui/core/copybutton';`
    };
}
