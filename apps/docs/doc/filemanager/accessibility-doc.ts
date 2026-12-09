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
                FileManager is a <i>region</i> named <i>File manager</i>, or by <i>ariaLabel</i> or <i>ariaLabelledBy</i>. Its toolbar has the <i>toolbar</i> role and every icon button an accessible name, the view buttons in a group with
                <i>aria-pressed</i>; the breadcrumb is a navigation landmark named after it, such as <i>Path in File manager</i>, with the current folder marked by <i>aria-current</i>, and the folders are a <i>tree</i> named <i>Folders</i>. Give a
                distinct name to each FileManager of a page, so that their landmarks can be told apart.
            </p>
            <p>
                In the details view, the content is a <i>grid</i> named after the folder, such as <i>Content of Documents</i>, with sortable column headers carrying <i>aria-sort</i>, and a row per entry with <i>aria-selected</i>. The list and grid
                views are a <i>listbox</i> with an option per entry, and <i>aria-multiselectable</i> in the multiple selection mode. The grid or the listbox keeps the focus and points to the active entry with <i>aria-activedescendant</i>, so the
                focus stays on the right entry after a sort, a rename, a deletion or a paste, and a virtual scroll never loses it.
            </p>
            <p>
                A polite live region announces the folder opened and its number of entries, the search results, and each operation: <i>Folder "Reports" created</i>, <i>3 items moved to Archive</i>, <i>"report.pdf" deleted</i>, the start, every
                quarter and the end of the uploads, and the failures. The inline rename field is named <i>New name for report.pdf</i> and its errors are linked with <i>aria-describedby</i>. Every text is replaceable with <i>labels</i> or the
                <i>fileManager</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, such as
                <i>provideExhaustive({{ '{' }} translation: {{ '{' }} fileManager: {{ '{' }} root: 'Accueil' {{ '}' }} {{ '}' }} {{ '}' }})</i>; the texts with a number, such as <i>itemCount</i> or <i>moved</i>, are ICU plural messages.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>The toolbar, the breadcrumb, the tree and the content follow each other in the tab order. In the toolbar, the left and right arrows also move between the buttons.</p>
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
                        <td>Selects the previous or the next entry; in the grid view, the entry above or below.</td>
                    </tr>
                    <tr>
                        <td><i>left arrow</i> / <i>right arrow</i></td>
                        <td>In the grid view, selects the previous or the next entry.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i> / <i>page up</i> / <i>page down</i></td>
                        <td>Selects the first or the last entry, or moves by ten entries.</td>
                    </tr>
                    <tr>
                        <td><i>shift</i> + arrow keys</td>
                        <td>Extends the selection.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + arrow keys, then <i>ctrl</i> + <i>space</i></td>
                        <td>Moves without changing the selection, then adds or removes the entry.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>a</i></td>
                        <td>Selects all the entries.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>Opens a folder, or emits onFileOpen for a file.</td>
                    </tr>
                    <tr>
                        <td><i>backspace</i> / <i>alt</i> + <i>up arrow</i></td>
                        <td>Opens the parent folder, or leaves the search results.</td>
                    </tr>
                    <tr>
                        <td><i>alt</i> + <i>left arrow</i> / <i>alt</i> + <i>right arrow</i></td>
                        <td>Goes back or forward in the history of the folders.</td>
                    </tr>
                    <tr>
                        <td><i>f2</i></td>
                        <td>Renames the active entry; <i>enter</i> applies the new name and <i>escape</i> cancels.</td>
                    </tr>
                    <tr>
                        <td><i>delete</i></td>
                        <td>Deletes the selected entries, after a confirmation.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>x</i> / <i>ctrl</i> + <i>c</i> / <i>ctrl</i> + <i>v</i></td>
                        <td>Cuts or copies the selected entries, and pastes them in the folder shown: the keyboard alternative to drag and drop.</td>
                    </tr>
                    <tr>
                        <td><i>shift</i> + <i>f10</i> / <i>context menu</i></td>
                        <td>Opens the context menu of the selection, or of the folder when nothing is selected.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Empties the clipboard, then clears the selection.</td>
                    </tr>
                    <tr>
                        <td>any character</td>
                        <td>Selects the next entry whose name starts with the typed characters.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<h2 id="files-title">Project files</h2>
<p-file-manager [provider]="provider" ariaLabelledBy="files-title" />

<p-file-manager [provider]="provider" ariaLabel="Gestionnaire de fichiers" [labels]="{ contentLabel: 'Contenu de {0}', renameLabel: 'Nouveau nom de {0}', movedOne: '« {0} » déplacé dans {1}', moved: '{count, plural, one {# élément déplacé} other {# éléments déplacés}} dans {folder}' }" />`
    };
}
