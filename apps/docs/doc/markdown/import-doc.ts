import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'import-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                Markdown has no dependency: its GitHub flavoured Markdown parser is part of ExhaustiveUI and runs the same way during server-side rendering and in the browser. Syntax highlighting is optional: install
                <a href="https://highlightjs.org" target="_blank" rel="noopener noreferrer" class="doc-link">highlight.js</a> (BSD-3-Clause) and provide it once. It is loaded in the browser only, the first time a code block with a language is
                displayed; without it, or for an unknown language, the code is shown as plain text.
            </p>
        </app-docsectiontext>
        <app-code [code]="install" [hideToggleCode]="true"></app-code>
        <app-code [code]="provider" [hideToggleCode]="true"></app-code>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { Markdown } from '@exhaustive-ui/core/markdown';`
    };

    install: Code = {
        command: `npm install highlight.js`
    };

    provider: Code = {
        typescript: `import { highlightJs, provideMarkdownHighlighter } from '@exhaustive-ui/core/markdown';

export const appConfig: ApplicationConfig = {
    providers: [
        // loaded on the first code block, in the browser only
        provideMarkdownHighlighter(highlightJs(() => import('highlight.js/lib/common')))
    ]
};`
    };
}
