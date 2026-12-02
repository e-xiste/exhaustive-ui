import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'mcp-options-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                The server reads the Markdown and JSON files of <i>/llms/</i> from this site at runtime and keeps them in memory for 15 minutes, so it follows the deployed documentation without a new release of the package. A snapshot of the same
                files is bundled in the package and used when the site cannot be reached. Environment variables change this behavior:
            </p>
            <div class="doc-tablewrapper" tabindex="0" role="region" aria-label="Environment variables of the MCP server">
                <table class="doc-table">
                    <thead>
                        <tr>
                            <th>Variable</th>
                            <th>Default</th>
                            <th>Purpose</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><i>EXHAUSTIVE_UI_DOCS_URL</i></td>
                            <td><i>https://exhaustive-ui.com</i></td>
                            <td>Docs site to read from, for instance a local <i>ng serve</i> of the docs app.</td>
                        </tr>
                        <tr>
                            <td><i>EXHAUSTIVE_UI_MCP_CACHE_TTL</i></td>
                            <td><i>900</i></td>
                            <td>Seconds a fetched document is reused before it is fetched again.</td>
                        </tr>
                        <tr>
                            <td><i>EXHAUSTIVE_UI_MCP_FETCH_TIMEOUT</i></td>
                            <td><i>10000</i></td>
                            <td>Milliseconds before a request to the docs site is abandoned.</td>
                        </tr>
                        <tr>
                            <td><i>EXHAUSTIVE_UI_MCP_OFFLINE</i></td>
                            <td>unset</td>
                            <td>Set to <i>1</i> to never contact the site and only use the bundled snapshot.</td>
                        </tr>
                        <tr>
                            <td><i>EXHAUSTIVE_UI_MCP_SNAPSHOT_DIR</i></td>
                            <td>the <i>data/</i> directory of the package</td>
                            <td>Directory of the offline snapshot, a copy of the <i>/llms/</i> directory of the site.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>The package also has a <i>check</i> command for agents and CI: it validates every template of a project against the API, with file and line, from the bundled snapshot, and exits with 1 when it finds an error.</p>
            <app-code [code]="check" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class McpOptionsDoc {
    check: Code = {
        command: `npx -y @exhaustive-ui/mcp check            # the templates under src/
npx -y @exhaustive-ui/mcp check apps libs  # other folders or files
npx -y @exhaustive-ui/mcp check --json     # the issues as JSON`
    };
}
