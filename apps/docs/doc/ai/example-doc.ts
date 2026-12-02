import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AgentTranscript } from '@/pages/ai/ai-blocks';
import { Component } from '@angular/core';

@Component({
    selector: 'ai-example-doc',
    standalone: true,
    imports: [AppDocSectionText, AgentTranscript],
    template: `
        <app-docsectiontext>
            <p>
                The agent looks up the component, reads its real API and an example, then checks its template before writing it. The server documents the version installed in your project. The exchange below is an illustration of that sequence of
                tool calls.
            </p>
        </app-docsectiontext>
        <app-agent-transcript />
    `,
    styles: `
        :host {
            display: flex;
            flex-direction: column;
            gap: 16px;
        }
    `
})
export class AiExampleDoc {}
