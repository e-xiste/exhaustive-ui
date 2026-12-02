import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'mcp-codex-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>Add the server with the Codex CLI:</p>
            <app-code [code]="command" [hideToggleCode]="true"></app-code>
            <p>Or add it to <i>~/.codex/config.toml</i>:</p>
            <app-code [code]="toml" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class McpCodexDoc {
    command: Code = {
        command: `codex mcp add exhaustive-ui -- npx -y @exhaustive-ui/mcp`
    };

    toml: Code = {
        typescript: `[mcp_servers.exhaustive-ui]
command = "npx"
args = ["-y", "@exhaustive-ui/mcp"]`
    };
}
