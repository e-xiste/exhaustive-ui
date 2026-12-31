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
                Each group has the <i>group</i> role and the name of its active panel. Its tabs are a <i>tablist</i>, and each panel is a <i>tabpanel</i> named by its tab. A separator has the <i>separator</i> role, a name made of the two panels it
                divides, and its position as a percentage. Name the layout itself with <i>ariaLabel</i> or <i>ariaLabelledBy</i>: it is then a region of the page.
            </p>
            <p>
                Everything the pointer does has an equivalent in the menu of the group: move to a side, split, join the next group, order the tabs, float, dock, minimize, maximize, resize, close, and move or resize a window. A polite live region says
                what happened and where: "Preview moved below order.ts", "Console minimized", "Width: 40%, height: 100%".
            </p>
            <p>
                The panels never move in the document, so an <i>iframe</i> is not reloaded and a field keeps its text, but the Tab key and screen readers follow the layout as it is on screen. The panels behind a tab or a maximized group cannot take
                the focus. When a panel closes, the focus goes to the tab that takes its place, also after a question in a dialog.
            </p>
            <p>
                The place where a panel lands has a border as well as a color. The marks remain visible in forced colors mode, and the transitions stop when the user asks for reduced motion. Every text comes from the labels, or for the whole
                application from the <i>dockLayout</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        @for (table of tables; track table.title) {
            <h3>{{ table.title }}</h3>
            <div class="doc-tablewrapper" tabindex="0">
                <table class="doc-table">
                    <thead>
                        <tr>
                            <th>Key</th>
                            <th>Function</th>
                        </tr>
                    </thead>
                    <tbody>
                        @for (row of table.keys; track row[0]) {
                            <tr>
                                <td>
                                    <i>{{ row[0] }}</i>
                                </td>
                                <td>{{ row[1] }}</td>
                            </tr>
                        }
                    </tbody>
                </table>
            </div>
        }
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<h2 id="workspace">Order form</h2>
<p-dock-layout ariaLabelledBy="workspace">...</p-dock-layout>`
    };

    tables = [
        {
            title: 'Layout Keyboard Support',
            keys: [
                ['tab / shift + tab', 'Move through the active tab, the buttons of its group, its panel, then the separator and the next group.'],
                ['F6 / shift + F6', 'Go to the next or the previous group, from anywhere in the layout. Turn it off with groupNavigation.'],
                ['escape', 'Give a maximized group its size back, or put a minimized panel away and return to its button. A dialog or a list open over the layout closes first. During a drag, cancel it.']
            ]
        },
        {
            title: 'Tab Keyboard Support',
            keys: [
                ['left / right arrow', 'Show the previous or the next panel of the group, swapped in a right-to-left page.'],
                ['home / end', 'Show the first or the last panel of the group.'],
                ['shift + left / right arrow', 'Move the tab in its group.'],
                ['delete', 'Close the panel, if it can be closed.'],
                ['shift + F10 / menu key', 'Open the menu of the group for this panel.']
            ]
        },
        {
            title: 'Group Menu Keyboard Support',
            keys: [
                ['enter / space', 'Open the menu from its button, or choose the entry.'],
                ['up / down arrow', 'Move between the entries.'],
                ['left / right arrow', 'Close or open a submenu: whole group, size, move the window.'],
                ['escape', 'Close the menu and return to the tab.']
            ]
        },
        {
            title: 'Separator Keyboard Support',
            keys: [
                ['left / right arrow', 'Move a vertical separator by 2%.'],
                ['up / down arrow', 'Move a horizontal separator by 2%.'],
                ['home / end', 'Give the first or the second side its smallest size.']
            ]
        },
        {
            title: 'Window Handle Keyboard Support',
            keys: [
                ['arrow keys', 'Resize the floating window by 16 pixels.'],
                ['shift + arrow keys', 'Move the floating window by 16 pixels.']
            ]
        },
        {
            title: 'Minimized Panel Keyboard Support',
            keys: [
                ['enter / space', 'Show the panel over the layout and go to it, or put it away.'],
                ['delete', 'Close the panel, if it can be closed.']
            ]
        }
    ];
}
