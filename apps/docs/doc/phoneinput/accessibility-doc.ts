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
                The country is a <a href="https://www.w3.org/WAI/ARIA/apg/patterns/combobox/" target="_blank" rel="noopener noreferrer" class="doc-link">Select</a>: an element with the <i>combobox</i> role and a <i>listbox</i> popup with a search
                field. Its accessible name is the <i>countryLabel</i> followed by the selected country and its dial code, such as <i>Country: France +33</i>, so it contains the dial code shown; the flags are hidden from screen readers and each option
                is read as its name and dial code.
            </p>
            <p>
                The number is an <i>input</i> of type <i>tel</i> with <i>inputmode="tel"</i>, which opens the phone keypad on mobile devices, and <i>autocomplete="tel"</i>, so that the browser can fill in a saved number, whose dial code then selects
                the country. Label it with a <i>label</i> element pointing at <i>inputId</i>, with <i>ariaLabelledBy</i> or with <i>ariaLabel</i>; without any of them it is named by the <i>numberLabel</i> text. Link an error message with
                <i>ariaDescribedBy</i>; <i>aria-invalid</i> follows the <i>invalid</i> state. The number is always written left to right, also in a right-to-left page.
            </p>
            <p>
                A polite live region announces the country selected when it is detected from a number typed or pasted, and that the number is not valid when the focus leaves an invalid number. All these texts can be replaced, or translated, with the
                <i>labels</i> input; an empty <i>invalidMessage</i> turns the announcement off, for example when your error message already has the <i>alert</i> role. For the whole application, set the <i>phoneInput</i> section of the
                <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>: <i>provideExhaustive(&#123; translation: &#123; phoneInput: &#123; countryLabel: 'Pays', searchLabel: 'Rechercher un pays' &#125; &#125; &#125;)</i>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Country Select Keyboard Support</h3>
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
                        <td>Moves the focus from the country Select to the number input, then out of the component.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i> / <i>down arrow</i></td>
                        <td>Opens the list of countries and moves the focus to its search field.</td>
                    </tr>
                    <tr>
                        <td>any character</td>
                        <td>In the search field, filters the countries by name, ISO code or dial code.</td>
                    </tr>
                    <tr>
                        <td><i>up arrow</i> / <i>down arrow</i></td>
                        <td>Moves the active option.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves the active option to the first or the last country.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>Selects the active country and closes the list.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Closes the list and moves the focus back to the Select.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Number Input Keyboard Support</h3>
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
                        <td>digits</td>
                        <td>Are added at the caret; the separators are placed as you type and the caret stays after the same digit. Other characters are dropped.</td>
                    </tr>
                    <tr>
                        <td><i>+</i></td>
                        <td>At the start of the input, starts an international number: once its dial code is complete, the country is selected and the dial code moves to the Select.</td>
                    </tr>
                    <tr>
                        <td><i>backspace</i> / <i>delete</i></td>
                        <td>Deletes the digit before or after the caret, also when the caret is next to a separator.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<label for="phone">Phone</label>
<p-phone-input inputId="phone" ariaDescribedBy="phone-help" />
<small id="phone-help">We send a code to this number.</small>

<p-phone-input ariaLabel="Téléphone" locale="fr" [labels]="{ countryLabel: 'Pays', searchLabel: 'Rechercher un pays', countryDetectedMessage: '{0} sélectionné' }" />`
    };
}
