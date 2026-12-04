import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'wheretofind-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <ul class="list-disc list-inside leading-normal px-10 m-0">
                <li>In the docs menu and the component catalogue, next to the name of an experimental or developer preview component, and at the top of its page, with a note on what it means.</li>
                <li>Next to the title of a demo section, for one feature of a stable component.</li>
                <li>In the API tables of the documentation, next to the name of the input, output or method.</li>
                <li>In the editor: the JSDoc of the API carries an <i>&#64;experimental</i> or <i>&#64;developerPreview</i> tag.</li>
                <li>In the changelog: new experimental and developer preview APIs are labelled as such, and so are their changes.</li>
                <li>In AI assistants: the ExhaustiveUI MCP server warns when generated code uses one of them.</li>
            </ul>
        </app-docsectiontext>
    `
})
export class WhereToFindDoc {}
