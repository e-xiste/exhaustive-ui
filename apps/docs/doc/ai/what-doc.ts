import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AiCards } from '@/pages/ai/ai-blocks';
import { Component } from '@angular/core';

@Component({
    selector: 'ai-what-doc',
    standalone: true,
    imports: [AppDocSectionText, AiCards],
    template: `
        <app-docsectiontext>
            <p>Four sources, all generated from this documentation and the compiled library: the MCP server, the AGENTS.md guide shipped in the package, the Agent Skill, and the Markdown version of every page with llms.txt and the API manifest.</p>
        </app-docsectiontext>
        <app-ai-cards [columns]="2" />
    `,
    styles: `
        :host {
            display: flex;
            flex-direction: column;
            gap: 16px;
        }
    `
})
export class AiWhatDoc {}
