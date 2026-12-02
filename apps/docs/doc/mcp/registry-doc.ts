import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';

@Component({
    selector: 'mcp-registry-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Each release publishes the server to the <a href="https://registry.modelcontextprotocol.io" target="_blank" rel="noopener noreferrer" class="doc-link">official MCP registry</a> as <i>io.github.e-xiste/exhaustive-ui</i>, so clients
                that browse the registry can install it by name.
            </p>
        </app-docsectiontext>
    `
})
export class McpRegistryDoc {}
