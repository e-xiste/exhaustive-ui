import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'ai-skill-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                The Markdown documentation is also bundled as an <a href="https://agentskills.io" target="_blank" rel="noopener noreferrer" class="doc-link">Agent Skill</a>, the <i>SKILL.md</i> format supported by coding agents such as Claude Code,
                Codex, Cursor and OpenCode. Once installed, the agent reads the component docs, API tables and guides from disk whenever it works on ExhaustiveUI code, instead of fetching them from this site each time.
            </p>
            <app-code [code]="code" [hideToggleCode]="true"></app-code>
            <p>In Claude Code, the plugin installs a short skill, which reads the docs of the installed version, together with the MCP server:</p>
            <app-code [code]="pluginCode" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class AiSkillDoc {
    code: Code = {
        command: `npx skills add https://exhaustive-ui.com

# update to the latest docs
npx skills update exhaustive-ui`
    };

    pluginCode: Code = {
        command: `/plugin marketplace add e-xiste/exhaustive-ui
/plugin install exhaustive-ui@exhaustive-ui`
    };
}
