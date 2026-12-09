import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, RouterLink],
    template: ` <div>
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                Markdown renders native elements: headings <i>h1</i> to <i>h6</i>, paragraphs, <i>ul</i> and <i>ol</i> lists, blockquotes, <i>table</i> with <i>th scope="col"</i> header cells, <i>img</i> with the alt text of the Markdown, and
                <i>pre</i> and <i>code</i> for code. Keep the heading levels of the document in line with the page, for example by starting the Markdown at level 2. A task list item has a disabled checkbox, checked or not, labelled by the text of the
                item with <i>aria-labelledby</i>. An image with an unsafe URL is replaced by its alt text, and a link with an unsafe URL by its text.
            </p>
            <p>
                A wide table sits in a scrollable container with the <i>group</i> role, named "Table", that can be focused to scroll it with the keyboard; a code block can be focused for the same reason. The copy button of a code block shows
                <i>Copy</i> and is named "Copy ts code" or "Copy code", which starts with its visible text; once the code is copied it shows and is named <i>Copied</i>, and a polite live region announces "Code copied to the clipboard". The link next
                to a heading is named "Link to section" followed by the heading, and its visible <i>#</i> is hidden from screen readers. Links to other sites keep their text, and <i>linkTarget</i> should come with a visible hint when it opens a new
                tab, which the link template can add.
            </p>
            <p>
                While <i>streaming</i> is on, the root has <i>aria-busy="true"</i> and the caret is hidden from screen readers. The text is not announced token by token: announce the complete answer, or a short status such as "Answer ready", in a
                live region of the application once streaming ends. Translate every text with <i>labels</i>, or for the whole application with the <i>markdown</i> section of the
                <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a> given to <i>provideExhaustive</i> or <i>setTranslation</i>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>Function</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><i>tab</i></td>
                        <td>Moves focus to the next link, heading link, copy button, code block or table region.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>Follows the focused link. A link to a heading of the document scrolls to it and moves the focus to it.</td>
                    </tr>
                    <tr>
                        <td><i>space</i> / <i>enter</i></td>
                        <td>Copies the code of the focused copy button.</td>
                    </tr>
                    <tr>
                        <td><i>arrow keys</i></td>
                        <td>Scroll the focused code block or table region.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        typescript: `<p-markdown [value]="answer()" [streaming]="streaming()" />
<span class="sr-only" aria-live="polite">{{ streaming() ? '' : 'Answer ready' }}</span>

// app.config.ts
provideExhaustive({ translation: { markdown: { copy: 'Copier', copied: 'Copié', table: 'Tableau' } } });`
    };
}
