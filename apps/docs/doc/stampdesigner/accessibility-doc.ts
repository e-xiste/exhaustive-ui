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
                <i>p-stamp</i> is an image named with its texts in reading order, "Stamp: ACME SAS, PAID, on 02/12/2026, ACCOUNTS", or by <i>ariaLabel</i>; the SVG inside is hidden. A stamp that only decorates a page takes <i>decorative</i>, which
                hides it from assistive technologies.
            </p>
            <p>
                The designer is a group named "Stamp designer", or by <i>ariaLabel</i> or <i>ariaLabelledBy</i>, made of fieldsets with a legend. Every field has a visible label: the text fields and lists through <i>for</i>, the select buttons,
                sliders and ink colors through <i>aria-labelledby</i>. The ink colors follow the radio group pattern, each named by its color. Every centre line is labelled "Line 1", "Line 2"..., and its buttons "Move line 2 up", "Move line 2 down"
                and "Remove line 2"; a polite live region announces the lines added, removed and moved, the template applied and the file downloaded, and the focus stays on the moved line. The preview is the <i>p-stamp</i> image, whose name follows
                the texts. Every text can be translated with <i>labels</i>, or for the whole application with the <i>stampDesigner</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a> given to
                <i>provideExhaustive</i> or <i>setTranslation</i>, which Stamp reads too.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Centre Lines Keyboard Support</h3>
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
                        <td>Moves focus through the text of each line, its move up, move down and remove buttons, then the add line button.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>In a line, adds an empty line after it and moves focus to it. On a button, runs it.</td>
                    </tr>
                    <tr>
                        <td><i>alt</i> + <i>up arrow</i> / <i>alt</i> + <i>down arrow</i></td>
                        <td>In a line, moves the line up or down, keeping the focus in it.</td>
                    </tr>
                    <tr>
                        <td><i>backspace</i></td>
                        <td>In an empty line, removes it and moves focus to the previous line.</td>
                    </tr>
                    <tr>
                        <td><i>space</i></td>
                        <td>On a move button, moves the line; the focus follows it, on the other move button when the line reaches the top or the bottom.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Ink Colors Keyboard Support</h3>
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
                        <td>Moves focus to the selected ink color, or the first one.</td>
                    </tr>
                    <tr>
                        <td><i>right arrow</i> / <i>down arrow</i></td>
                        <td>Selects the next ink color, reversed for the right arrow in right-to-left layouts.</td>
                    </tr>
                    <tr>
                        <td><i>left arrow</i> / <i>up arrow</i></td>
                        <td>Selects the previous ink color.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Selects the first or the last ink color.</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p>The other fields are ExhaustiveUI components and keep their own keyboard support: SelectButton, Select, Slider, ToggleSwitch, ColorPicker and DatePicker.</p>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<h2 id="stamp-title">Company stamp</h2>
<p-stamp-designer ariaLabelledBy="stamp-title" [labels]="{ topText: 'Texte du haut', addLine: 'Ajouter une ligne', line: 'Ligne {0}' }" />

<p-stamp [value]="paid" ariaLabel="Paid on 2 December 2026" />`,
        typescript: `provideExhaustive({
    translation: {
        stampDesigner: { designer: 'Éditeur de tampon', stamp: 'Tampon', stampName: '{0} : {1}', addLine: 'Ajouter une ligne' }
    }
});`
    };
}
