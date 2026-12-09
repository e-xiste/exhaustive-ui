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
                The palette opens in a modal <i>dialog</i> labelled by the <i>title</i> label, with the focus trapped inside and given back to the element that had it when the palette closes. The search input follows the
                <a href="https://www.w3.org/WAI/ARIA/apg/patterns/combobox/" target="_blank" rel="noopener noreferrer" class="doc-link">combobox pattern</a> with a listbox popup, while the focus stays in the input: it has the <i>combobox</i> role,
                <i>aria-autocomplete="list"</i>, <i>aria-expanded</i> while there are results, <i>aria-controls</i> pointing to the listbox and <i>aria-activedescendant</i> to the active option, which has <i>aria-selected</i>. Disabled commands have
                <i>aria-disabled</i>, and a command that opens a page has <i>aria-haspopup</i>.
            </p>
            <p>
                Each group is a <i>group</i> element labelled by its heading. A polite live region announces the number of results as the query changes, the empty and loading messages, and the name of a page when it opens. The breadcrumb of the pages
                is a navigation landmark whose current page has <i>aria-current="page"</i>; its buttons are reached with the mouse, while the keyboard goes back with <i>backspace</i>. The key hints of the footer are hidden from screen readers, which
                announce the keys of their own.
            </p>
            <p>
                Every text comes from the <i>labels</i> input: the <i>title</i> of the dialog, the <i>inputLabel</i> of the search input (or <i>ariaLabel</i> and <i>ariaLabelledBy</i>), the <i>listLabel</i> of the listbox, the <i>resultsMessage</i>,
                <i>emptyMessage</i>, <i>loadingMessage</i> and <i>pageMessage</i> of the live region, and the hints. The empty message defaults to the <i>emptySearchMessage</i> of the translation configuration. The <i>commandPalette</i> section of
                the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a> sets them for the whole application, such as
                <i>provideExhaustive(&#123; translation: &#123; commandPalette: &#123; title: 'Palette de commandes' &#125; &#125; &#125;)</i>; <i>resultsMessage</i> is an ICU plural message of <i>count</i>, with a form per plural category of the
                locale.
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
                        <td><i>ctrl</i> + <i>k</i> / <i>⌘</i> + <i>k</i></td>
                        <td>Opens the palette from anywhere on the page, or closes it. Another key is set with <i>shortcut</i>; in the inline mode it gives the focus to the search input.</td>
                    </tr>
                    <tr>
                        <td><i>down arrow</i></td>
                        <td>Activates the next command, from the last one to the first unless <i>loop</i> is false. Disabled commands are skipped.</td>
                    </tr>
                    <tr>
                        <td><i>up arrow</i></td>
                        <td>Activates the previous command, from the first one to the last unless <i>loop</i> is false.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Activates the first or the last command.</td>
                    </tr>
                    <tr>
                        <td><i>page up</i> / <i>page down</i></td>
                        <td>Moves the active command by the number of commands visible in the list.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>Runs the active command, or opens its page.</td>
                    </tr>
                    <tr>
                        <td><i>backspace</i></td>
                        <td>In the empty search input, goes back to the previous page.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Closes the palette and gives the focus back. In the inline mode, clears the query, then goes back to the previous page.</td>
                    </tr>
                    <tr>
                        <td><i>tab</i></td>
                        <td>Stays in the dialog, whose only field is the search input.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<p-command-palette [items]="items" [labels]="{ title: 'Commandes', inputLabel: 'Rechercher une commande', resultsMessage: '{0} résultats' }" />

<span id="launcher-label">Launcher</span>
<p-command-palette inline [items]="items" ariaLabelledBy="launcher-label" />`
    };
}
