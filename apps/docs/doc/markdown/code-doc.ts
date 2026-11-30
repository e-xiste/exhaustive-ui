import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { highlightJs, MarkdownModule } from '@exhaustive-ui/core/markdown';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'code-doc',
    standalone: true,
    imports: [MarkdownModule, ToggleSwitchModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A fenced code block shows its language and a <i>Copy</i> button, which copies the code, shows <i>Copied</i> for two seconds, announces it to screen readers and emits <i>onCopy</i>. Hide the button with <i>[copyButton]="false"</i> and
                show line numbers with <i>lineNumbers</i>.
            </p>
            <p>
                The <i>highlighter</i> input, or <i>provideMarkdownHighlighter</i> for the whole application, highlights the code in the browser. <i>highlightJs</i> loads highlight.js on the first code block; any function that returns HTML for a code
                and a language works too, synchronous or asynchronous, and its HTML is sanitized. The colors come from the <i>markdown.highlight</i> design tokens, so no highlight.js stylesheet is needed and the light and dark schemes both meet the
                WCAG AA contrast ratio.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex items-center gap-2">
                <p-toggle-switch [(ngModel)]="lineNumbers" inputId="md-line-numbers" />
                <label for="md-line-numbers">Line numbers</label>
            </div>
            <p-markdown [value]="text" [highlighter]="highlighter" [lineNumbers]="lineNumbers()" />
        </div>
        <app-code></app-code>
    `
})
export class CodeDoc {
    lineNumbers = signal(false);

    highlighter = highlightJs(() => import('highlight.js/lib/common'));

    text = [
        'Fetch the open orders and total them:',
        '',
        '```ts',
        "import { inject, resource } from '@angular/core';",
        '',
        'interface Order {',
        '    id: number;',
        '    total: number; // in cents',
        '}',
        '',
        'export class OrdersService {',
        '    private readonly url = `/api/orders?status=open`;',
        '',
        '    readonly orders = resource({',
        '        loader: async () => (await fetch(this.url)).json() as Promise<Order[]>',
        '    });',
        '}',
        '```',
        '',
        'Then style the list:',
        '',
        '```css',
        '.orders > li:nth-child(odd) {',
        '    background: var(--p-content-hover-background);',
        '    padding: 0.5rem 1rem;',
        '}',
        '```',
        '',
        '```diff',
        '- const total = orders.reduce((sum, o) => sum + o.total);',
        '+ const total = orders.reduce((sum, o) => sum + o.total, 0);',
        '```'
    ].join('\n');
}
