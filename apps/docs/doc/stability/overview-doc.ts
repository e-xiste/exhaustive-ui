import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'overview-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                ExhaustiveUI follows semantic versioning, and its major versions follow Angular. Most of the API is stable. Some new APIs are released earlier, before their design is final, so that you can try them and give feedback. These APIs carry
                a stability level, the same levels Angular uses: <a href="#developer-preview">developer preview</a> and <a href="#experimental">experimental</a>. Anything without a level is stable.
            </p>
            <p>The level tells you what can change in a minor release: use stable APIs freely, and pin the version when you depend on one that is not.</p>
        </app-docsectiontext>
    `
})
export class OverviewDoc {}
