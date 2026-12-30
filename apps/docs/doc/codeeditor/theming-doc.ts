import { Component, signal } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'theming-doc',
    standalone: true,
    imports: [CodeEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Every color comes from the design tokens of the component, in light and dark: those of the code are in <i>syntax</i>, the margin in <i>gutter</i>, the selection, the matches and the lines of an AI proposal in <i>selection</i>,
                <i>search</i>, <i>added</i> and <i>removed</i>. Change them for the whole application in your preset, or for one editor with <i>dt</i>, as here.
            </p>
            <p>
                In the four presets, every syntax color has a contrast of at least 4.5:1 on the background of the editor, on the active line and on the added and removed lines: keep that in your own palette. CodeMirror writes its styles with the
                nonce of the <i>csp</i> option of <i>provideExhaustive</i>. The <i>extensions</i> input takes any other CodeMirror extension.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-code-editor [(value)]="code" language="typescript" [dt]="tokens" ariaLabel="Themed editor" />
        </div>
        <app-code></app-code>
    `
})
export class ThemingDoc {
    code = signal(`// The price of a line, taxes included
interface Line { label: string; price: number }

export const withTax = (line: Line, rate = 0.2) =>
  \`\${line.label}: \${(line.price * (1 + rate)).toFixed(2)}\`;`);

    tokens = {
        code: { fontSize: '0.875rem' },
        colorScheme: {
            light: { syntax: { keywordColor: '{orange.800}', stringColor: '{teal.800}', propertyColor: '{slate.700}', functionColor: '{blue.800}', typeColor: '{violet.800}' } },
            dark: { syntax: { keywordColor: '{orange.300}', stringColor: '{teal.300}', propertyColor: '{slate.200}', functionColor: '{blue.300}', typeColor: '{violet.300}' } }
        }
    };
}
