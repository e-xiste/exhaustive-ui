import { AppDoc } from '@/components/doc/app.doc';
import { AiAgentsDoc } from '@/doc/ai/agents-doc';
import { AiExampleDoc } from '@/doc/ai/example-doc';
import { AiSetupDoc } from '@/doc/ai/setup-doc';
import { AiSkillDoc } from '@/doc/ai/skill-doc';
import { AiToolsDoc } from '@/doc/ai/tools-doc';
import { AiWhatDoc } from '@/doc/ai/what-doc';
import { Component } from '@angular/core';

@Component({
    selector: 'ai-demo',
    standalone: true,
    imports: [AppDoc],
    template: `
        <app-doc docTitle="Build with AI - ExhaustiveUI" header="Build with AI" description="Give your coding agent the real ExhaustiveUI API: one command connects the MCP server and the agent instructions." [docs]="docs" docType="page"></app-doc>
    `
})
export class AiDemo {
    docs = [
        {
            id: 'setup',
            label: 'Set up in one command',
            component: AiSetupDoc
        },
        {
            id: 'tools',
            label: 'Supported tools',
            component: AiToolsDoc
        },
        {
            id: 'what',
            label: 'What your agent gets',
            component: AiWhatDoc
        },
        {
            id: 'example',
            label: 'What it looks like',
            component: AiExampleDoc
        },
        {
            id: 'agents',
            label: 'AGENTS.md',
            component: AiAgentsDoc
        },
        {
            id: 'skill',
            label: 'Agent Skill',
            component: AiSkillDoc
        }
    ];
}
