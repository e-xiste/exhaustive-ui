import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'stable-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The default. A stable API only changes in a breaking way in a major release, and it is deprecated first: the deprecation is announced in the changelog and stays at least until the next major release.</p>
        </app-docsectiontext>
    `
})
export class StableDoc {}
