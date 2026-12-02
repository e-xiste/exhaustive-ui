import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type TokenKind = 'tag' | 'attr' | 'string' | 'comment' | 'keyword';

const HTML_PATTERN = /('[^']*'|"[^"]*")|(<\/?[\w-]+|\/?>)|([[(]{1,2}[\w.]+[\])]{1,2}(?==)|\b[\w-]+(?==)|\b(?:editable|allowAttachments|inline)\b)/g;
const TS_PATTERN = /(\/\/.*$)|('[^']*'|"[^"]*")|\b(signal|true|false|const)\b/gm;

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** A short snippet as HTML, with a span around each token to highlight: theme-aware, and rendered on the server. */
export function highlight(code: string, language: 'html' | 'ts'): string {
    const pattern = new RegExp(language === 'html' ? HTML_PATTERN : TS_PATTERN);
    let html = '';
    let last = 0;

    for (const match of code.matchAll(pattern)) {
        const kind: TokenKind = language === 'html' ? (match[1] ? 'string' : match[2] ? 'tag' : 'attr') : match[1] ? 'comment' : match[2] ? 'string' : 'keyword';
        html += escape(code.slice(last, match.index)) + `<span class="home-code-${kind}">${escape(match[0])}</span>`;
        last = match.index! + match[0].length;
    }

    return html + escape(code.slice(last));
}

/** A code card of the home page: a file name and a highlighted snippet. */
@Component({
    selector: 'home-code-card',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'home-code' },
    template: `
        @if (fileName()) {
            <div class="home-code-head">{{ fileName() }}</div>
        }
        <pre tabindex="0" [attr.aria-label]="label()"><code [innerHTML]="html()"></code></pre>
    `
})
export class HomeCodeCard {
    /** The file the snippet belongs to, shown as the header of the card. */
    readonly fileName = input<string>();

    readonly code = input.required<string>();

    readonly language = input<'html' | 'ts'>('html');

    readonly label = computed(() => (this.fileName() ? `Code of ${this.fileName()}` : 'Code'));

    readonly html = computed(() => highlight(this.code(), this.language()));
}
