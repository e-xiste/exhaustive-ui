import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'contributing-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A new API may start as experimental or developer preview: add the <i>&#64;experimental</i> or <i>&#64;developerPreview</i> tag to its JSDoc and say so in its changelog entry. Tagging the main class of a component marks its whole page;
                for one feature of a stable component, also add <i>stability: 'experimental'</i> to its demo section in the <i>docs</i> list of the page. Use experimental when the API relies on a browser feature that is not yet Baseline widely
                available, or when its design is still open. An API is promoted, one level at a time, in a minor release, with a changelog entry.
            </p>
        </app-docsectiontext>
    `
})
export class ContributingDoc {}
