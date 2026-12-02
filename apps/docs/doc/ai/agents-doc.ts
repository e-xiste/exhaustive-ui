import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'ai-agents-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, RouterModule],
    template: `
        <app-docsectiontext>
            <p>
                <i>&#64;exhaustive-ui/core</i> ships its own guide for AI coding agents: <i>node_modules/&#64;exhaustive-ui/core/AGENTS.md</i> gives the rules that matter when writing code with the library (imports, canonical tags, templates,
                signals, OnPush), and links to a card per component in <i>llms/cards/</i>. Coding agents read <i>node_modules</i>, so this works without any setup, and always matches the installed version. To make sure your agent reads it first,
                mention it in the <i>AGENTS.md</i> or <i>CLAUDE.md</i> of your project; <i>ng add</i> and the <i>ai-config</i> schematic do it for you.
            </p>
            <app-code [code]="instructions" [hideToggleCode]="true"></app-code>
            <p>
                After writing templates, the <i>check</i> command of the MCP package validates every template of the project against the API, with file and line, and exits with 1 on errors. The
                <a [routerLink]="'/llms'" class="doc-link">llms.txt and Markdown</a> page describes the cards and the other files.
            </p>
        </app-docsectiontext>
    `
})
export class AiAgentsDoc {
    instructions: Code = {
        typescript: `<!-- AGENTS.md or CLAUDE.md -->
This project uses ExhaustiveUI. Before writing code with it, read node_modules/@exhaustive-ui/core/AGENTS.md,
then the card of each component you use. After changing templates, run: npx -y @exhaustive-ui/mcp check`
    };
}
