import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AiToolChips } from '@/pages/ai/ai-blocks';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'ai-tools-doc',
    standalone: true,
    imports: [AppDocSectionText, AiToolChips, RouterModule],
    template: `
        <app-docsectiontext>
            <p>
                The schematic writes the configuration of Claude Code, Cursor, Gemini CLI, Codex and VS Code (values of <i>--tool</i>: <i>claude-code</i>, <i>cursor</i>, <i>gemini-cli</i>, <i>open-ai-codex</i>, <i>vscode</i>). Any other client that
                speaks the Model Context Protocol, such as Claude Desktop or OpenCode, starts the server with the same command: the <a [routerLink]="'/mcp'" class="doc-link">MCP server</a> page has the manual setup.
            </p>
        </app-docsectiontext>
        <app-ai-tool-chips />
    `,
    styles: `
        :host {
            display: flex;
            flex-direction: column;
            gap: 16px;
        }
    `
})
export class AiToolsDoc {}
