import { Component } from '@angular/core';
import { MarkdownModule } from '@exhaustive-ui/core/markdown';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [MarkdownModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Markdown renders the Markdown text of <i>value</i>: headings, paragraphs, emphasis, links, images, lists, blockquotes, rules and code. It is rendered with Angular templates rather than an HTML string, so the text can not inject
                markup.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-markdown [value]="text" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    text = [
        '## Release notes',
        '',
        'This release makes the **dashboard** faster and adds an *export* button. Read the [update guide](https://exhaustive-ui.com/migration/update) before you update.',
        '',
        '- Charts load in half the time',
        '- Tables remember their sort order',
        '- The `export` command writes CSV and JSON',
        '',
        '> Settings saved in the previous version are kept.',
        '',
        '---',
        '',
        '1. Update the package',
        '2. Run the migrations',
        '3. Restart the server'
    ].join('\n');
}
