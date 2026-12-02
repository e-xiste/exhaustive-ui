import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'mcp-claudecode-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>Add the server for all your projects:</p>
            <app-code [code]="user" [hideToggleCode]="true"></app-code>
            <p>Or install the plugin, which adds a skill to the server:</p>
            <app-code [code]="plugin" [hideToggleCode]="true"></app-code>
            <p>To set it up for the current project only, which writes <i>.mcp.json</i>, leave out the scope:</p>
            <app-code [code]="project" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class McpClaudeCodeDoc {
    user: Code = {
        command: `claude mcp add exhaustive-ui -s user -- npx -y @exhaustive-ui/mcp`
    };

    plugin: Code = {
        command: `/plugin marketplace add e-xiste/exhaustive-ui
/plugin install exhaustive-ui@exhaustive-ui`
    };

    project: Code = {
        command: `claude mcp add exhaustive-ui -- npx -y @exhaustive-ui/mcp`
    };
}
