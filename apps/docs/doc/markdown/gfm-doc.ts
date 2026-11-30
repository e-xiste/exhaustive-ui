import { Component } from '@angular/core';
import { MarkdownModule } from '@exhaustive-ui/core/markdown';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'gfm-doc',
    standalone: true,
    imports: [MarkdownModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The GitHub flavoured Markdown extensions are supported: tables with column alignment, task lists rendered as disabled checkboxes, strikethrough with <i>~~text~~</i> and links found in the text, such as www.example.com or an email
                address. Set <i>breaks</i> to render every line break of a paragraph, as in GitHub comments and chat messages.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-markdown [value]="text" />
        </div>
        <app-code></app-code>
    `
})
export class GfmDoc {
    text = [
        '| Plan | Seats | Price |',
        '| :--- | :---: | ---: |',
        '| Starter | 3 | $0 |',
        '| Team | 20 | $49 |',
        '| Business | Unlimited | $199 |',
        '',
        '- [x] Write the specification',
        '- [x] Build the prototype',
        '- [ ] ~~Hire a designer~~ Use the design tokens',
        '- [ ] Ship it',
        '',
        'Questions? Write to support@example.com or visit www.example.com.'
    ].join('\n');
}
