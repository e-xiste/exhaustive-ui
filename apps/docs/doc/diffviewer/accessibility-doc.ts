import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, RouterLink],
    template: ` <div>
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                The lines are rendered in a native <i>table</i>, inside a scrollable region with the <i>region</i> role that can be focused to scroll it with the keyboard. The region is named "Changes", or "Changes between" the two titles when both
                are set, or by <i>ariaLabel</i>, and described by the list of its keyboard shortcuts. In the split view, the two column headers carry the titles with <i>scope="colgroup"</i>.
            </p>
            <p>
                Changes are never conveyed by color only: every removed line has a visible <i>−</i> marker and every added line a <i>+</i>, hidden from screen readers and replaced by the words "Removed" and "Added". Inside a modified line, removed
                words are struck through and added words underlined on top of their background, and the highlights become outlines in forced colors mode. The statistics are read as "Lines added: 3, lines removed: 1".
            </p>
            <p>
                The buttons of a collapsed region are named by what they do: "Show 46 unchanged lines" as visible text, "Show 20 more lines at the top" and "Show 20 more lines at the bottom" for the arrow buttons. A polite live region announces the
                lines shown, the change reached, such as "Change 2 of 5: 3 added, 1 removed", and the decisions of the review mode, such as "Change 2 accepted". In review mode the header row of each change is a group named by its position, and its
                <i>Accept</i> and <i>Reject</i> buttons are toggle buttons with <i>aria-pressed</i>, next to a visible status. Translate every text with <i>labels</i>, or for the whole application with the <i>diffViewer</i> section of the
                <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a> given to <i>provideExhaustive</i> or <i>setTranslation</i>. The counts, such as <i>changeCount</i> and <i>expandAll</i>, are ICU plural messages.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>The shortcuts work while the focus is inside the component, and never in a text field. Turn them off with <i>[keyboardShortcuts]="false"</i>.</p>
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
                        <td>Moves focus through the header buttons, the scrollable region, the expand buttons and the accept and reject buttons.</td>
                    </tr>
                    <tr>
                        <td><i>n</i> / <i>F7</i></td>
                        <td>Moves the focus to the next change, scrolls it into view and announces it.</td>
                    </tr>
                    <tr>
                        <td><i>p</i> / <i>shift</i> + <i>F7</i></td>
                        <td>Moves the focus to the previous change and announces it.</td>
                    </tr>
                    <tr>
                        <td><i>a</i></td>
                        <td>In review mode, accepts the current change.</td>
                    </tr>
                    <tr>
                        <td><i>r</i></td>
                        <td>In review mode, rejects the current change.</td>
                    </tr>
                    <tr>
                        <td><i>space</i> / <i>enter</i></td>
                        <td>Activates the focused button: shows collapsed lines, moves to a change, accepts or rejects it.</td>
                    </tr>
                    <tr>
                        <td><i>arrow keys</i></td>
                        <td>Scroll the focused region.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        typescript: `provideExhaustive({
    translation: {
        diffViewer: {
            changeCount: '{count, plural, one {# modification} other {# modifications}}',
            expandAll: '{count, plural, one {Afficher # ligne identique} other {Afficher # lignes identiques}}',
            noChanges: 'Aucune différence'
        }
    }
});`
    };
}
