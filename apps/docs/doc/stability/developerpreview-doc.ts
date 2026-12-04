import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'developerpreview-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The API is complete and tested, and its design is close to final, but it may still change in a minor release while it collects feedback. Any change is listed in the changelog, with how to update your code. It usually becomes stable
                after one or two minor releases.
            </p>
        </app-docsectiontext>
    `
})
export class DeveloperPreviewDoc {}
