import { Component, signal } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'formatting-doc',
    standalone: true,
    imports: [CodeEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <b>Format</b>, or <i>Shift+Alt+F</i>, indents JSON with <i>tabSize</i> spaces, as a single step of the undo history. JSON with an error is left as it is, and the status bar says why. For another language, give a <i>formatter</i>
                function, which can be asynchronous and load a formatter such as Prettier on demand; without one, the button is not shown.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-code-editor [(value)]="json" [tabSize]="4" ariaLabel="JSON to format" />
            <p-code-editor [(value)]="css" language="css" [formatter]="formatCss" ariaLabel="CSS to format" />
        </div>
        <app-code></app-code>
    `
})
export class FormattingDoc {
    json = signal('{"id":1042,"customer":{"name":"Ada","tags":["vip","eu"]},"paid":true}');

    css = signal('.card{padding:1rem;color:navy}\n.card h2{margin:0}');

    /** A short formatter for the demo: one declaration per line. */
    formatCss = (code: string, { tabSize }: { tabSize: number }) =>
        code
            .replace(/\s+/g, ' ')
            .replace(/\s*\{\s*/g, ' {\n')
            .replace(/\s*;\s*/g, ';\n')
            .replace(/;?\s*\}\s*/g, ';\n}\n')
            .split('\n')
            .map((line) => (/[{}]/.test(line) || !line ? line : ' '.repeat(tabSize) + line.replace(/:\s*/, ': ')))
            .join('\n')
            .trimEnd();
}
