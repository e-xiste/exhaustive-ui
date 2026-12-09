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
                A diagram is a visual medium, and no ARIA pattern describes a graph. Diagram gives every action a keyboard way and every state a text, and keeps a plain list as the reference: use it to check what a screen reader user gets, and test
                with your own content.
            </p>
            <p>
                The diagram is a <i>group</i> named by <i>ariaLabel</i>, <i>ariaLabelledBy</i> or "Diagram". Each node is a focusable group with the role description "node", named by its label, with ", selected" added while it is selected, and
                described by the keyboard instructions. The nodes come in the tab order of the <i>nodes</i> array, whatever their place on screen, so order the array the way the flow reads. Each source handle follows its node in the tab order: it is
                a button named "Connect Order received from its right side" that opens the list of the nodes it can connect to. Target handles are hidden from assistive technologies, since they appear in that list. The edges come after the nodes, as
                toggle buttons with the role description "connection", named "From Order received to Check stock" with their label.
            </p>
            <p>
                The list of the nodes and their connections is always in the page for screen readers, and the last button of the controls shows it on screen: for each node, the nodes it connects to and the labels of the edges. A polite live region
                announces the moves, connections, selections, deletions and zoom changes made with the keyboard and the controls. The minimap, the background and the edge labels are hidden from assistive technologies, as they repeat what the list and
                the edge names say. Every text can be translated with <i>labels</i>; name the source handles of a custom node with <i>ariaLabel</i> when the side is not meaningful, such as "Connect Amount over 500 when yes".
            </p>
            <p>
                The dash of animated edges stands still and the transitions are removed when the user prefers reduced motion. The edges and the handles have a contrast of at least 3:1 with the canvas in the four presets. A node that gets the focus is
                panned into view.
            </p>
            <p>
                The texts can also be set for the whole application in the <i>diagram</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, which follows <i>setTranslation</i> while <i>labels</i> still wins:
                <i>provideExhaustive(&#123; translation: &#123; diagram: &#123; zoomIn: 'Agrandir' &#125; &#125; &#125;)</i>. The texts with a number are ICU messages that choose the plural form of the locale, such as
                <i>&#123;count, plural, one &#123;# nœud déplacé&#125; other &#123;# nœuds déplacés&#125;&#125;</i>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Node Keyboard Support</h3>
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
                        <td>Moves focus to the next node, its source handles, then the edges and the controls.</td>
                    </tr>
                    <tr>
                        <td><i>arrow keys</i></td>
                        <td>Move the focused node by keyboardStep pixels, 10 by default, or by the snap grid; when the node is selected, all the selected nodes move. The new position is announced.</td>
                    </tr>
                    <tr>
                        <td><i>shift</i> + <i>arrow keys</i></td>
                        <td>Move five times further.</td>
                    </tr>
                    <tr>
                        <td><i>space</i> / <i>enter</i></td>
                        <td>Selects the focused node, or takes it out of the selection.</td>
                    </tr>
                    <tr>
                        <td><i>shift</i> + <i>space</i></td>
                        <td>Adds the focused node to the selection.</td>
                    </tr>
                    <tr>
                        <td><i>delete</i> / <i>backspace</i></td>
                        <td>Deletes the focused node and its edges, or the whole selection when the node is selected, then moves the focus to the next node.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Empties the selection.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Source Handle and Connect List Keyboard Support</h3>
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
                        <td><i>enter</i> / <i>space</i></td>
                        <td>On a source handle, opens the list of the nodes it can connect to, without the targets refused by isValidConnection, and moves the focus to it. When no node can be connected, it is announced.</td>
                    </tr>
                    <tr>
                        <td><i>down arrow</i> / <i>up arrow</i></td>
                        <td>Moves to the next or previous target of the list.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves to the first or last target.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>In the list, connects the node to the active target, announces it and brings the focus back to the handle.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i> / <i>tab</i></td>
                        <td>Closes the list and brings the focus back to the handle.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Edge Keyboard Support</h3>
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
                        <td><i>space</i> / <i>enter</i></td>
                        <td>Selects the edge or takes it out of the selection; with shift, adds it to the selection.</td>
                    </tr>
                    <tr>
                        <td><i>delete</i> / <i>backspace</i></td>
                        <td>Deletes the edge, or the selection when the edge is selected.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Empties the selection.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Canvas Keyboard Support</h3>
        <p>The canvas gets the focus when its background is clicked; it is not in the tab order.</p>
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
                        <td><i>arrow keys</i></td>
                        <td>Pan the view, further with shift.</td>
                    </tr>
                    <tr>
                        <td><i>+</i> / <i>-</i></td>
                        <td>Zoom in and out.</td>
                    </tr>
                    <tr>
                        <td><i>delete</i> / <i>backspace</i></td>
                        <td>Deletes the selection.</td>
                    </tr>
                    <tr>
                        <td><i>space</i> + drag</td>
                        <td>Pans the view while the pointer is over the diagram, even over a node.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<h2 id="flow-title">Order workflow</h2>
<p-diagram [(nodes)]="nodes" [(edges)]="edges" ariaLabelledBy="flow-title" [labels]="{ moved: '{0} déplacé en {1}, {2}', connected: '{0} relié à {1}' }" />`
    };
}
