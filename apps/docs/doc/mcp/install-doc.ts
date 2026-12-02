import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'mcp-install-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, RouterModule],
    template: `
        <app-docsectiontext>
            <p>
                <a href="https://www.npmjs.com/package/@exhaustive-ui/mcp" target="_blank" rel="noopener noreferrer" class="doc-link">&#64;exhaustive-ui/mcp</a> is a
                <a href="https://modelcontextprotocol.io" target="_blank" rel="noopener noreferrer" class="doc-link">Model Context Protocol</a> server. Your coding tool starts it with npx, over stdio; it needs Node.js 20 or later. The package also
                exposes the <i>exhaustive-ui-mcp</i> bin when it is installed globally.
            </p>
            <app-code [code]="code" [hideToggleCode]="true"></app-code>
            <p>
                <i>ng add &#64;exhaustive-ui/core</i> offers to configure it for Claude Code, Cursor, Gemini CLI, Codex and VS Code, and the <i>ai-config</i> schematic does the same in a project that already uses ExhaustiveUI: see
                <a [routerLink]="'/ai'" class="doc-link">Build with AI</a>. The sections below are the manual setup.
            </p>
        </app-docsectiontext>
    `
})
export class McpInstallDoc {
    code: Code = {
        command: `npx -y @exhaustive-ui/mcp`
    };
}
