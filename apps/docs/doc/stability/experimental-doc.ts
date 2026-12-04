import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'experimental-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                An early version, to try and give feedback on. It may change or be removed in any minor release. An experimental behavior is always opt-in: nothing changes in your application until you enable it. An API is experimental, for instance,
                when it relies on a browser feature that is not yet
                <a href="https://web.dev/baseline" target="_blank" rel="noopener noreferrer">Baseline widely available</a>.
            </p>
        </app-docsectiontext>
    `
})
export class ExperimentalDoc {}
