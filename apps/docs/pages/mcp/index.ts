import { AppDoc } from '@/components/doc/app.doc';
import { McpClaudeCodeDoc } from '@/doc/mcp/claudecode-doc';
import { McpCodexDoc } from '@/doc/mcp/codex-doc';
import { McpCursorDoc } from '@/doc/mcp/cursor-doc';
import { McpGeminiDoc } from '@/doc/mcp/gemini-doc';
import { McpInstallDoc } from '@/doc/mcp/install-doc';
import { McpOptionsDoc } from '@/doc/mcp/options-doc';
import { McpOthersDoc } from '@/doc/mcp/others-doc';
import { McpRegistryDoc } from '@/doc/mcp/registry-doc';
import { McpToolsDoc } from '@/doc/mcp/tools-doc';
import { McpVsCodeDoc } from '@/doc/mcp/vscode-doc';
import { Component } from '@angular/core';

@Component({
    selector: 'mcp-demo',
    standalone: true,
    imports: [AppDoc],
    template: `
        <app-doc
            docTitle="MCP server for Angular coding agents - ExhaustiveUI"
            header="MCP server"
            description="@exhaustive-ui/mcp lets coding agents query this documentation and the compiled API instead of guessing."
            [docs]="docs"
            docType="page"
        ></app-doc>
    `
})
export class McpDemo {
    docs = [
        {
            id: 'install',
            label: 'Install',
            component: McpInstallDoc
        },
        {
            id: 'tools',
            label: 'Tools',
            component: McpToolsDoc
        },
        {
            id: 'claude',
            label: 'Claude Code',
            component: McpClaudeCodeDoc
        },
        {
            id: 'cursor',
            label: 'Cursor',
            component: McpCursorDoc
        },
        {
            id: 'vscode',
            label: 'VS Code',
            component: McpVsCodeDoc
        },
        {
            id: 'codex',
            label: 'Codex',
            component: McpCodexDoc
        },
        {
            id: 'gemini',
            label: 'Gemini CLI',
            component: McpGeminiDoc
        },
        {
            id: 'others',
            label: 'Claude Desktop, Docker and others',
            component: McpOthersDoc
        },
        {
            id: 'options',
            label: 'Options and check',
            component: McpOptionsDoc
        },
        {
            id: 'registry',
            label: 'Registry',
            component: McpRegistryDoc
        }
    ];
}
