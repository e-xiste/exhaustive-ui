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
                Every group is an element with the <i>group</i> role named by its number, such as <i>Group 1</i> or <i>Group 1.2</i> for the second sub-group of the root group; name the root group with <i>ariaLabel</i> or <i>ariaLabelledBy</i>. Its
                items are a list, and every rule is also a <i>group</i>, named <i>Rule 2 in group 1</i>. Each control of a rule says which rule it belongs to: <i>Field for rule 2 in group 1</i>, <i>Operator for rule 2 in group 1</i>,
                <i>Value for rule 2 in group 1</i>, and <i>Start value</i> and <i>End value</i> for the two editors of <i>between</i>. The icon buttons are named in the same way, <i>Duplicate rule 2 in group 1</i> and <i>Remove group 1.1</i>, and the
                buttons with a text, <i>Add rule</i> and <i>Add group</i>, keep their text at the start of their name.
            </p>
            <p>
                The logic of a group is a SelectButton named <i>Logic of group 1</i>, whose buttons are pressed or not, and NOT is a toggle button with <i>aria-pressed</i>. The AND and OR words shown between the items repeat the logic and are hidden
                from screen readers.
            </p>
            <p>
                Adding, duplicating and removing a rule or a group is announced by a polite live region, such as <i>Rule 3 added to group 1</i>. The focus then moves to the field of the new rule, or after a removal to the next item, the previous one,
                or the <i>Add rule</i> button of the group when it is empty, so it is never lost. An incomplete rule that the focus left gets <i>aria-invalid</i> on its missing controls and a message linked with <i>aria-describedby</i>. Every text
                can be replaced, or translated, with the <i>labels</i> input, where <i>{{ '{' }}0{{ '}' }}</i> and <i>{{ '{' }}1{{ '}' }}</i> are the numbers of the rule and of the group. The <i>filterBuilder</i> section of the
                <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a> translates every FilterBuilder of the application, operators included, as in <i>{{ translationExample }}</i
                >; <i>labels</i> wins over it.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>FilterBuilder is made of standard controls in reading order, with no keyboard trap: each group gives its NOT toggle, its logic and its buttons, then its rules and sub-groups.</p>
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
                        <td><i>tab</i> / <i>shift</i> + <i>tab</i></td>
                        <td>Moves the focus to the next or the previous control of the tree.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>On a button, adds a rule or a group, duplicates or removes a rule, removes a group, toggles NOT, or selects the AND or OR logic.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i> / <i>down arrow</i></td>
                        <td>On the field, operator or value Select, opens the list of options; <i>up arrow</i> and <i>down arrow</i> move in it, <i>enter</i> selects and <i>escape</i> closes it.</td>
                    </tr>
                    <tr>
                        <td>any character</td>
                        <td>Types in the text and number values; in the date values, the DatePicker also opens its calendar with <i>down arrow</i>.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    translationExample = "provideExhaustive({ translation: { filterBuilder: { and: 'ET', operators: { contains: 'contient' } } } })";

    code: Code = {
        html: `<span id="filter-label">Products to export</span>
<p-filter-builder [(ngModel)]="filter" [fields]="fields" ariaLabelledBy="filter-label" />

<p-filter-builder [(ngModel)]="filter" [fields]="fields" ariaLabel="Filtre" [labels]="{ groupLabel: 'Groupe {0}', fieldLabel: 'Champ de la règle {0} du groupe {1}', addRule: 'Ajouter une règle', addRuleLabel: 'Ajouter une règle au groupe {0}' }" />`
    };
}
