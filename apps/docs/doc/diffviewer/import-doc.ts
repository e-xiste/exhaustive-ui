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
                DiffViewer has no dependency: its Myers diff, the word and character highlights and the JSON normalization are part of ExhaustiveUI and also run during server-side rendering. Syntax highlighting is optional and off by default: it uses
                <a href="https://highlightjs.org" target="_blank" rel="noopener noreferrer" class="doc-link">highlight.js</a> (BSD-3-Clause), the same optional package as Markdown, loaded in the browser only the first time it is needed.
            </p>
        </app-docsectiontext>
        <app-code [code]="install" [hideToggleCode]="true"></app-code>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { DiffViewer } from '@exhaustive-ui/core/diffviewer';`
    };

    install: Code = {
        command: `npm install highlight.js   # optional, for syntax highlighting`
    };
}
