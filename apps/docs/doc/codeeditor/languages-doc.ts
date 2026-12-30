import { Component, signal } from '@angular/core';
import { CodeEditorLanguage, CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

/** A small language of our own: texts with {{ variables }} and {{# comments }}. */
const TEMPLATE: CodeEditorLanguage = {
    name: 'template',
    label: 'Email template',
    load: () =>
        import('@codemirror/language').then(({ StreamLanguage }) =>
            StreamLanguage.define({
                token(stream) {
                    if (stream.match(/^\{\{#.*?\}\}/)) {
                        return 'comment';
                    }
                    if (stream.match(/^\{\{.*?\}\}/)) {
                        return 'keyword';
                    }
                    stream.next();
                    return null;
                }
            })
        )
};

const SAMPLES: Record<string, string> = {
    json: '{\n  "theme": "dark",\n  "density": 2\n}',
    sql: "SELECT id, email\nFROM customers\nWHERE country = 'FR'\nORDER BY created_at DESC;",
    typescript: 'export function total(lines: Line[]): number {\n  // Taxes are included\n  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);\n}',
    html: '<article class="card">\n  <h2>Order 1042</h2>\n  <p>Thank you!</p>\n</article>',
    css: '.card {\n  padding: 1rem;\n  border-radius: 12px;\n}',
    markdown: '# Release notes\n\n- **Orders:** export to Excel\n- Faster search',
    template: 'Hello {{ customer.firstName }},\n\nYour order {{ order.number }} is on its way.\n{{# The carrier adds the tracking link }}\nThe team',
    text: 'Any text, without colors.'
};

@Component({
    selector: 'languages-doc',
    standalone: true,
    imports: [CodeEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The built-in languages are <i>json</i>, <i>sql</i>, <i>typescript</i>, <i>javascript</i>, <i>html</i>, <i>css</i>, <i>markdown</i> and <i>text</i>. Give several to <i>languages</i> to offer them in the toolbar, and bind
                <i>[(language)]</i> to follow the choice. Each language is loaded when it is first shown.
            </p>
            <p>
                An entry of <i>languages</i> can also be a language of your own, with a <i>name</i>, a <i>label</i> and a <i>load</i> function that returns any CodeMirror language: a package such as <i>&#64;codemirror/lang-python</i>, or a few lines
                like the email template here.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-code-editor [(language)]="language" [languages]="languages" [value]="samples[language()]" (onChange)="samples[language()] = $event.value" minHeight="11rem" ariaLabel="Sample" />
        </div>
        <app-code></app-code>
    `
})
export class LanguagesDoc {
    languages = ['json', 'sql', 'typescript', 'html', 'css', 'markdown', TEMPLATE, 'text'];

    language = signal('typescript');

    samples = SAMPLES;
}
