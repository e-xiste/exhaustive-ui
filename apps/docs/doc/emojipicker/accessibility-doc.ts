import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: ` <div>
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                The picker is a <i>group</i> named "Emoji picker", or <i>ariaLabel</i>. The emojis form a <i>grid</i> that follows the grid pattern of the WAI-ARIA Authoring Practices: each category is a <i>rowgroup</i> named after it, each emoji a
                <i>gridcell</i> named after the emoji and its skin tone, such as "waving hand: medium skin tone", and the grid gives its number of rows and columns, so the position stays known while only the visible rows are drawn. The emoji
                characters, the headings and the preview are hidden from assistive technologies, which read the names instead.
            </p>
            <p>
                The search field is named "Search emojis" and controls the grid; once the typing pauses, a polite live region announces the number of results, or that nothing was found. The category tabs form a <i>tablist</i>, the tab of the category
                in view being selected. The skin tone button tells whether the tones are shown, and the tones form a <i>radiogroup</i> named after each tone. Every text comes from <i>labels</i> or the <i>emojiPicker</i> translation, such as
                <i>provideExhaustive({{ '{' }} translation: {{ '{' }} emojiPicker: {{ '{' }} search: 'Rechercher un émoji' {{ '}' }} {{ '}' }} {{ '}' }})</i>, and the names of the emojis and categories from the dataset of the locale.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Search Keyboard Support</h3>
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
                        <td><i>down arrow</i></td>
                        <td>Moves the focus to the first emoji of the grid.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>Chooses the first result of the search.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Empties the search. Without search, the key is left to the container, such as a popover that closes.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Grid Keyboard Support</h3>
        <p>The grid has one tab stop, the last focused emoji.</p>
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
                        <td><i>right arrow</i> / <i>left arrow</i></td>
                        <td>Moves the focus to the next or previous emoji, across rows and categories; reversed from right to left.</td>
                    </tr>
                    <tr>
                        <td><i>down arrow</i> / <i>up arrow</i></td>
                        <td>Moves the focus to the emoji below or above; up from the first row goes back to the search field.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves the focus to the first or last emoji of the row.</td>
                    </tr>
                    <tr>
                        <td><i>control</i> + <i>home</i> / <i>control</i> + <i>end</i></td>
                        <td>Moves the focus to the first or last emoji of the grid.</td>
                    </tr>
                    <tr>
                        <td><i>page down</i> / <i>page up</i></td>
                        <td>Moves the focus down or up by the number of rows in view.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Chooses the focused emoji.</td>
                    </tr>
                    <tr>
                        <td>A letter</td>
                        <td>Moves the focus to the search field, which receives the letter.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Tabs Keyboard Support</h3>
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
                        <td><i>right arrow</i> / <i>left arrow</i></td>
                        <td>Moves the focus to the next or previous category tab, wrapping around.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves the focus to the first or last tab.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Scrolls the grid to the category; its first emoji becomes the tab stop of the grid.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Skin Tones Keyboard Support</h3>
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
                        <td><i>enter</i> / <i>space</i> on the button</td>
                        <td>Shows the skin tones in place of the search field, with the focus on the current tone.</td>
                    </tr>
                    <tr>
                        <td><i>arrow keys</i> / <i>home</i> / <i>end</i></td>
                        <td>Moves the focus to another tone and applies it.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i> / <i>escape</i></td>
                        <td>Closes the skin tones and moves the focus back to the button.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<p-emoji-picker ariaLabel="Add a reaction" />

<p-emoji-picker [labels]="{ search: 'Rechercher un émoji', results: '{count, plural, one {# émoji trouvé} other {# émojis trouvés}}' }" />`
    };
}
