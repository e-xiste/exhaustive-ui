import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppDocSectionText, RouterLink],
    template: ` <div>
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                The button is a native <i>button</i> named by its text, "Ask AI", which becomes its <i>aria-label</i> with <i>iconOnly</i>; <i>aria-expanded</i> and <i>aria-controls</i> tell that it opens the assistant. The field gets an
                <i>aria-keyshortcuts</i> attribute with the shortcut, so that screen readers can announce it. The small button shown next to a selection is a pointer shortcut only: it is hidden from assistive technologies and out of the tab order,
                and the keyboard shortcut does the same.
            </p>
            <p>
                The assistant is a non-modal <i>dialog</i> named "AI assistant". Its prompt is a <i>combobox</i> that controls a <i>listbox</i> of actions: the active action is given by <i>aria-activedescendant</i>, so the focus stays in the prompt
                while the arrows move through the list, and typing filters it. While the answer is written, the result region is <i>aria-busy</i> and the focus is on the stop button; once it is ready, the focus moves to the replace button, which is
                described by the preview, and a polite live region announces "Suggestion ready". The replacement, the discard and the stop are announced the same way, without moving the focus.
            </p>
            <p>
                Closing the assistant gives the focus back to the field with the same selection, and after a replacement the new text is selected. The replacement is a native edit of the field, so <i>Ctrl+Z</i> undoes it. The texts are translated
                with <i>labels</i>, or for the whole application with the <i>inlineAiAssist</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, such as
                <i>provideExhaustive(&#123; translation: &#123; inlineAiAssist: &#123; trigger: 'Demander à l’IA', improve: 'Améliorer le texte' &#125; &#125; &#125;)</i>; the <i>aiAssist</i>, <i>aiAssistant</i> and <i>aiPrompt</i> keys of the
                <i>aria</i> translation still apply when the section does not set them.
            </p>
        </app-docsectiontext>

        <h3>Field Keyboard Support</h3>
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
                        <td><i>ctrl</i> + <i>j</i> (<i>⌘</i> + <i>j</i> on Apple devices)</td>
                        <td>Opens the assistant on the selection, or on the whole field when nothing is selected. The <i>shortcut</i> property changes it.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>z</i></td>
                        <td>Undoes a replacement.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Assistant Keyboard Support</h3>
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
                        <td><i>down arrow</i> / <i>up arrow</i></td>
                        <td>Moves to the next or previous action of the list, wrapping around.</td>
                    </tr>
                    <tr>
                        <td><i>page down</i> / <i>page up</i></td>
                        <td>Moves to the last or first action.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>Runs the active action, or the typed instructions.</td>
                    </tr>
                    <tr>
                        <td><i>tab</i></td>
                        <td>Moves through the prompt, the preview and the buttons of the result.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Stops the request, closes the assistant without changing the text and gives the focus back to the field.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {}
