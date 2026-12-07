import { Component } from '@angular/core';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';
import { highlightJs } from '@exhaustive-ui/core/markdown';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'highlight-doc',
    standalone: true,
    imports: [DiffViewerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Syntax highlighting is off by default. Give a <i>highlighter</i> and a <i>language</i> to turn it on: <i>highlightJs</i> from <i>&#64;exhaustive-ui/core/markdown</i> loads highlight.js on demand, in the browser only. Each text is
                highlighted as a whole, so comments and strings that span several lines keep their colors, then split into lines that keep the word highlights of the diff. The HTML of the highlighter is never inserted: only its <i>span</i> classes
                are read, and the text is rendered by Angular. The colors come from the <i>diffviewer.highlight</i> design tokens, with the WCAG AA contrast ratio in the light and dark schemes.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-diff-viewer [oldValue]="before" [newValue]="after" [highlighter]="highlighter" language="typescript" oldTitle="price.ts" newTitle="price.ts" />
        </div>
        <app-code></app-code>
    `
})
export class HighlightDoc {
    highlighter = highlightJs(() => import('highlight.js/lib/common'));

    before = `/**
 * Price with tax, rounded to the cent.
 */
export function priceWithTax(price: number, rate = 0.2): number {
    // the rate is a fraction, 0.2 for 20 %
    return Math.round(price * (1 + rate) * 100) / 100;
}`;

    after = `/**
 * Price with tax, rounded to the cent.
 * Throws for a negative price.
 */
export function priceWithTax(price: number, rate = 0.2): number {
    if (price < 0) {
        throw new RangeError(\`Invalid price: \${price}\`);
    }
    // the rate is a fraction, 0.2 for 20 %
    return Math.round(price * (1 + rate) * 100) / 100;
}`;
}
