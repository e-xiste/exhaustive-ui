import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'mcp-gemini-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>Add the server to the <i>mcpServers</i> of <i>.gemini/settings.json</i> in a project, the file the <i>ai-config</i> schematic writes for <i>--tool=gemini-cli</i>:</p>
            <app-code [code]="code" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class McpGeminiDoc {
    code: Code = {
        typescript: `{
  "mcpServers": {
    "exhaustive-ui": {
      "command": "npx",
      "args": ["-y", "@exhaustive-ui/mcp"]
    }
  }
}`
    };
}
