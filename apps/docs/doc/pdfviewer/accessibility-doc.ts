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
                The pages are in a scrollable element with the <i>document</i> role, named by the <i>document</i> label, <i>ariaLabel</i> or <i>ariaLabelledBy</i>, which takes the focus so that the keyboard can scroll it. Each page is a
                <i>group</i> named <i>Page 2 of 12</i>. The drawing of a page is hidden from assistive technologies, and the text of the page sits over it in a transparent text layer, in the reading order of the file: screen readers read it, the
                browser search finds it, and it can be selected and copied. The links of the pages are real links, named by the text under them. The text exists for the pages near the visible area, which are drawn as the document scrolls.
            </p>
            <p>
                The controls follow the <a href="https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/" target="_blank" rel="noopener noreferrer" class="doc-link">toolbar pattern</a>: an element with the <i>toolbar</i> role and a label, one tab stop, and
                arrow keys between the controls. Every button has an accessible name from the <i>labels</i> input, or for the whole application from the <i>pdfViewer</i> section of the
                <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, such as <i>provideExhaustive(&#123; translation: &#123; pdfViewer: &#123; nextPage: 'Page suivante' &#125; &#125; &#125;)</i>, which follows
                <i>setTranslation</i>. The buttons that can not act stay focusable with <i>aria-disabled</i>, so the focus is not lost when the last page is reached. The fit to width button is a toggle with <i>aria-pressed</i>, and the search button
                tells with <i>aria-expanded</i> whether the search bar is open.
            </p>
            <p>
                A polite live region announces the loaded document and its number of pages, the current page when it changes, the zoom, and the number of matches of a search. The progress bar has the <i>progressbar</i> role while the document loads,
                an error is an <i>alert</i>, and the password form has a labelled input, with the wrong password announced. Animations stop when the user prefers reduced motion.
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
                        <td>Moves the focus to the toolbar, the search bar, the pages and their links.</td>
                    </tr>
                    <tr>
                        <td><i>right arrow</i> / <i>left arrow</i></td>
                        <td>In the toolbar, moves the focus to the next or the previous control, in the reading direction.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>In the toolbar, moves the focus to the first or the last control. Elsewhere, shows the first or the last page.</td>
                    </tr>
                    <tr>
                        <td><i>page down</i> / <i>page up</i></td>
                        <td>Shows the next or the previous page.</td>
                    </tr>
                    <tr>
                        <td><i>up arrow</i> / <i>down arrow</i></td>
                        <td>Scrolls the pages. In the page number input, shows the previous or the next page.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>In the page number input, shows the typed page. In the search input, moves to the next match, or to the previous one with <i>shift</i>.</td>
                    </tr>
                    <tr>
                        <td><i>+</i> / <i>-</i></td>
                        <td>Zooms in or out, also with <i>ctrl</i> or <i>⌘</i>.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>0</i> / <i>⌘</i> + <i>0</i></td>
                        <td>Goes back to the automatic zoom.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>f</i> / <i>⌘</i> + <i>f</i></td>
                        <td>Opens the search bar, when the focus is in the viewer.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>In the search bar, closes it, removes the highlights and puts the focus back on the search button.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<p-pdf-viewer src="/files/report.pdf" ariaLabel="Annual report" [labels]="{ toolbar: 'Report tools', document: 'Annual report' }" />`
    };
}
