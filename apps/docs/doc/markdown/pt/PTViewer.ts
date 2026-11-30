import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { MarkdownModule } from '@exhaustive-ui/core/markdown';

@Component({
    selector: 'markdown-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, MarkdownModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-markdown class="w-full" [value]="text" headingAnchors lineNumbers />
        </app-docptviewer>
    `
})
export class PTViewer {
    text = [
        '## Heading',
        '',
        'A paragraph with a [link](https://exhaustive-ui.com) and `inline code`.',
        '',
        '- [x] A task',
        '- An item',
        '',
        '> A quote',
        '',
        '| Column | Value |',
        '| --- | ---: |',
        '| A | 1 |',
        '',
        '```ts',
        'const answer = 42;',
        '```',
        '',
        '---'
    ].join('\n');

    docs = [{ data: getPTOptions('Markdown'), key: 'Markdown' }];
}
