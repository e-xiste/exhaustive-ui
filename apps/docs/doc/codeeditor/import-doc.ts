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
                CodeEditor is built on <a href="https://codemirror.net" target="_blank" rel="noopener noreferrer" class="doc-link">CodeMirror 6</a>, MIT licensed. Its packages are optional peer dependencies of ExhaustiveUI: only the applications that
                use CodeEditor install them. The first command installs what every editor needs, with JSON; then add the package of each other language you use. Plain text needs none, and JavaScript and TypeScript share one.
            </p>
        </app-docsectiontext>
        <app-code [code]="install" [hideToggleCode]="true"></app-code>
        <app-code [code]="languages" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                CodeMirror is loaded in the browser when the first editor is rendered, in chunks of its own, and each language when it is first used, so none of it is in the initial bundle. During server-side rendering, and until it is loaded, the
                code is shown as plain text of the same size. If CodeMirror cannot be loaded, the value can still be edited in a plain text field: the console names the missing package, or, when the network failed, a button tries again. A language
                that cannot be loaded is shown as plain text.
            </p>
        </app-docsectiontext>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { CodeEditor } from '@exhaustive-ui/core/codeeditor';`
    };

    install: Code = {
        command: `npm install @codemirror/state @codemirror/view @codemirror/language @codemirror/commands @codemirror/autocomplete @codemirror/lint @codemirror/search @lezer/highlight @codemirror/lang-json`
    };

    languages: Code = {
        command: `npm install @codemirror/lang-sql
npm install @codemirror/lang-javascript
npm install @codemirror/lang-html
npm install @codemirror/lang-css
npm install @codemirror/lang-markdown`
    };
}
