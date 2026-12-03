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
            <p>The adapter contract, shared with InlineAIAssist and SmartPasteButton, comes from <i>&#64;exhaustive-ui/core/aiassist</i>.</p>
        </app-docsectiontext>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { SmartTextarea } from '@exhaustive-ui/core/smarttextarea';
import { provideAIAssist } from '@exhaustive-ui/core/aiassist';`
    };
}
