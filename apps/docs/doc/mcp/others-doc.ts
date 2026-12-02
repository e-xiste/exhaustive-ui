import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'mcp-others-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                Claude Desktop reads the same <i>mcpServers</i> entry as Cursor, in <i>claude_desktop_config.json</i> (Settings &gt; Developer &gt; Edit Config). Any other client that speaks the Model Context Protocol starts the server with the same
                npx command.
            </p>
            <p>The Docker image runs the published package over stdio:</p>
            <app-code [code]="docker" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class McpOthersDoc {
    docker: Code = {
        command: `docker build -t exhaustive-ui-mcp https://github.com/e-xiste/exhaustive-ui.git#main:packages/mcp
docker run -i --rm exhaustive-ui-mcp`
    };
}
