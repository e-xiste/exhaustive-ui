import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'ai-setup-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                <i>ng add &#64;exhaustive-ui/core</i> asks which AI coding tools you use and configures them: the MCP server in their settings, and a section pointing to the ExhaustiveUI guide in their instructions. In a project that already uses
                ExhaustiveUI, run the <i>ai-config</i> schematic, with one <i>--tool</i> per tool.
            </p>
            <app-code [code]="code" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class AiSetupDoc {
    code: Code = {
        command: `ng generate @exhaustive-ui/core:ai-config --tool=claude-code --tool=cursor`
    };
}
