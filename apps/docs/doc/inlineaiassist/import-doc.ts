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
            <p>
                The same entry point exports the <i>InlineAIAssistField</i> directive, <i>pInlineAIAssist</i>. The adapter contract, shared with SmartPasteButton and SmartTextarea, comes from <i>&#64;exhaustive-ui/core/aiassist</i>:
                <i>provideAIAssist</i>, the <i>AI_ASSIST_ADAPTER</i> token, <i>runAIAssist</i> and <i>fakeAIAssistAdapter</i> for demos and tests.
            </p>
        </app-docsectiontext>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { InlineAIAssist, InlineAIAssistField } from '@exhaustive-ui/core/inlineaiassist';
import { provideAIAssist } from '@exhaustive-ui/core/aiassist';`
    };
}
