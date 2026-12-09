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
                The value is shown with the <a href="https://www.w3.org/WAI/ARIA/apg/patterns/treeview/" target="_blank" rel="noopener noreferrer" class="doc-link">tree view pattern</a>: an element with the <i>tree</i> role, labelled by the
                <i>tree</i> label, <i>ariaLabel</i> or <i>ariaLabelledBy</i>, and a <i>treeitem</i> for each visible node, with <i>aria-level</i>, <i>aria-posinset</i> and <i>aria-setsize</i>, and <i>aria-expanded</i> on the objects, arrays and
                groups that can open. Each node is named by its key and its value, such as <i>email: "ada@example.com"</i>, or the size of an object or an array, and <i>aria-keyshortcuts</i> tells the copy shortcuts.
            </p>
            <p>
                The tree is a single tab stop: the focused node has <i>tabindex="0"</i> and the others <i>-1</i>. The copy and show more buttons stay out of the tab sequence, reached with the mouse, a screen reader or the keyboard shortcuts, and have
                their own accessible name. A polite live region announces the copies, a failed copy, and the number of matches once the search text settles.
            </p>
            <p>
                The search input is labelled by its placeholder, controls the tree with <i>aria-controls</i> and is described by the number of matches. Every text comes from the <i>labels</i> input: the <i>tree</i> name, the search <i>filter</i>,
                <i>matchCount</i>, <i>matchesAnnouncement</i> and <i>noMatches</i> (the <i>emptySearchMessage</i> of the translation configuration by default), the <i>copyValue</i> and <i>copyPath</i> names, the announcements, the summaries
                <i>keys</i> and <i>items</i>, which are ICU plural messages, the <i>range</i> of a group and the parse error texts. For the whole application, set them in the <i>jsonViewer</i> section of the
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
                        <td>Moves the focus into the tree, on the last focused node, or out of it.</td>
                    </tr>
                    <tr>
                        <td><i>down arrow</i> / <i>up arrow</i></td>
                        <td>Moves the focus to the next or the previous visible node.</td>
                    </tr>
                    <tr>
                        <td><i>right arrow</i></td>
                        <td>Expands a collapsed node, moves to the first child of an expanded one, or shows the whole of a long string. In right to left layouts, the left arrow does this.</td>
                    </tr>
                    <tr>
                        <td><i>left arrow</i></td>
                        <td>Collapses an expanded node, or moves to the parent node.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves the focus to the first or the last visible node.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>Expands or collapses the node, and emits <i>onNodeSelect</i>.</td>
                    </tr>
                    <tr>
                        <td><i>space</i></td>
                        <td>Emits <i>onNodeSelect</i>.</td>
                    </tr>
                    <tr>
                        <td><i>*</i></td>
                        <td>Expands the siblings of the focused node.</td>
                    </tr>
                    <tr>
                        <td>Characters</td>
                        <td>Moves the focus to the next node whose key starts with the typed characters.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>c</i> / <i>⌘</i> + <i>c</i></td>
                        <td>Copies the value of the focused node, unless some text is selected.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>shift</i> + <i>c</i> / <i>⌘</i> + <i>shift</i> + <i>c</i></td>
                        <td>Copies the path of the focused node.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Search Input Keyboard Support</h3>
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
                        <td><i>enter</i> / <i>shift</i> + <i>enter</i></td>
                        <td>Makes the next or the previous match the current one, expanding its ancestors and scrolling it into view.</td>
                    </tr>
                    <tr>
                        <td><i>down arrow</i></td>
                        <td>Moves the focus to the current match, or to the tree.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Clears the search.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<p-json-viewer [value]="data" [labels]="{ tree: 'Réponse', filter: 'Rechercher', copyValue: 'Copier la valeur de {0}', copyPath: 'Copier le chemin de {0}', keys: '{count, plural, one {# clé} other {# clés}}', items: '{count, plural, one {# élément} other {# éléments}}' }" filter />

<h2 id="payload-title">Payload</h2>
<p-json-viewer [value]="payload" ariaLabelledBy="payload-title" />`,
        typescript: `provideExhaustive({
    translation: {
        jsonViewer: { tree: 'Réponse', keys: '{count, plural, one {# clé} other {# clés}}', noMatches: 'Aucun résultat' }
    }
});`
    };
}
