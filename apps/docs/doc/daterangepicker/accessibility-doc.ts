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
                The input has the <i>combobox</i> role with <i>aria-haspopup="dialog"</i>, <i>aria-expanded</i> and <i>aria-controls</i>, like the button that opens the panel, whose accessible name is the <i>chooseRangeLabel</i> text. Label the input
                with a <i>label</i> element pointing at <i>inputId</i>, with <i>ariaLabelledBy</i> or with <i>ariaLabel</i>; without any of them it is named by the <i>inputLabel</i> text. Link an error message with <i>ariaDescribedBy</i>;
                <i>aria-invalid</i> follows the <i>invalid</i> state.
            </p>
            <p>
                The panel is a <i>dialog</i> named by the <i>chooseRangeLabel</i> text, a <i>group</i> when the component is inline. The presets are a
                <a href="https://www.w3.org/WAI/ARIA/apg/patterns/listbox/" target="_blank" rel="noopener noreferrer" class="doc-link">listbox</a> named by the <i>presetsLabel</i> text: the preset that matches the range, or the custom range item, has
                <i>aria-selected="true"</i>, the option with the keyboard focus is given by <i>aria-activedescendant</i>, and presets outside of the minimum and maximum dates have <i>aria-disabled="true"</i>. The calendars are the grids of
                DatePicker, each day named by its full date.
            </p>
            <p>
                A polite live region announces the range selected, with the name of the preset when it comes from one, that the start date is picked and the end date is expected, and that the range is cleared. All the texts can be replaced, or
                translated, with the <i>labels</i> input.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Input Keyboard Support</h3>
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
                        <td>any character</td>
                        <td>Types the range; it is selected as soon as both dates are complete and selectable, such as <i>02/12/2026 – 09/12/2026</i>. A hyphen between spaces or <i>to</i> also separates the dates.</td>
                    </tr>
                    <tr>
                        <td><i>down arrow</i></td>
                        <td>Opens the panel and moves the focus to the presets, or to the calendars without presets.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>Closes the panel and shows the selected range in the input.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Closes the panel.</td>
                    </tr>
                    <tr>
                        <td><i>tab</i></td>
                        <td>Moves the focus to the clear button and to the button that opens the panel.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Panel Keyboard Support</h3>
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
                        <td>Moves the focus from the presets to the buttons of the calendars and to the days, and back to the presets from the last element.</td>
                    </tr>
                    <tr>
                        <td><i>shift</i> + <i>tab</i></td>
                        <td>Moves the focus backwards, and to the last element from the presets.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Closes the panel and moves the focus back to the input. A start date picked without an end date is dropped.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Presets Keyboard Support</h3>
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
                        <td><i>up arrow</i> / <i>down arrow</i></td>
                        <td>Moves the focus to the previous or the next preset, skipping the disabled ones.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves the focus to the first or the last preset.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Selects the range of the preset and closes the panel; on the custom range item, moves the focus to the calendars.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Calendars Keyboard Support</h3>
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
                        <td><i>left arrow</i> / <i>right arrow</i></td>
                        <td>Moves the focus to the previous or the next day.</td>
                    </tr>
                    <tr>
                        <td><i>up arrow</i> / <i>down arrow</i></td>
                        <td>Moves the focus to the same day of the previous or the next week.</td>
                    </tr>
                    <tr>
                        <td><i>page up</i> / <i>page down</i></td>
                        <td>Shows the previous or the next month.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves the focus to the first or the last day of the month.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Picks the start date, then the end date: the range is selected and the panel closes.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<label for="period">Period</label>
<p-date-range-picker inputId="period" ariaDescribedBy="period-help" />
<small id="period-help">The figures of the report cover these days.</small>

<p-date-range-picker ariaLabel="Période" [labels]="{ chooseRangeLabel: 'Choisir une période', presetsLabel: 'Périodes', rangeSelectedMessage: 'Du {0} au {1}' }" />`
    };
}
