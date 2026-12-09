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
                The toolbar has the <i>toolbar</i> role and a single tab stop: the arrow keys move between its buttons, which have a name and a tooltip; the tool buttons are toggle buttons with <i>aria-pressed</i>, and unavailable actions are
                <i>aria-disabled</i> but stay reachable. The image is shown in a focusable stage with the <i>application</i> role and the "image editor" role description, named "Image" by default or by <i>ariaLabel</i> and <i>ariaLabelledBy</i>, and
                described by a text that gives the size of the edited image, the <i>alt</i> text and the list of annotations, and by the keyboard instructions. The canvas itself is hidden from assistive technologies.
            </p>
            <p>
                The tool panel is a group named by its title. Its sliders are labelled and give their value, the crop presets, filters and drawing tools are radio groups moved with the arrow keys, and the annotations are listed as buttons. A polite
                live region announces each change: "Rotated 90°", "Crop 1200 × 800", "Filter Mono", "Arrow added", "Moved to 120, 80", "Undone: Crop" or "Zoom 150%". Every text can be translated with <i>labels</i>, or for the whole application with
                the <i>imageEditor</i> key of the translation, such as <i>provideExhaustive({{ '{' }} translation: {{ '{' }} imageEditor: {{ '{' }} undo: 'Annuler' {{ '}' }} {{ '}' }} {{ '}' }})</i>; <i>annotationsDescription</i> is a plural message
                with <i>{{ '{' }}count{{ '}' }}</i> and <i>{{ '{' }}list{{ '}' }}</i
                >, and the default fonts are named by <i>fontSansSerif</i>, <i>fontSerif</i>, <i>fontMonospace</i> and <i>fontHandwriting</i>. The editor has no animation of its own, and the cropper animates its keyboard changes only when the user
                does not prefer reduced motion.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Toolbar Keyboard Support</h3>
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
                        <td>Moves focus into the toolbar, on the last focused button, then to the image and the tool panel.</td>
                    </tr>
                    <tr>
                        <td><i>right arrow</i> / <i>left arrow</i></td>
                        <td>Moves focus to the next or the previous button, in the reading direction, and wraps around.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves focus to the first or the last button.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Opens or closes a tool, or runs an action.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>In the tool panel, closes it and moves focus back to its toolbar button.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Image Keyboard Support</h3>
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
                        <td><i>+</i> / <i>-</i></td>
                        <td>Zooms in or out.</td>
                    </tr>
                    <tr>
                        <td><i>0</i> / <i>1</i></td>
                        <td>Fits the image in the stage, or shows it at its actual size.</td>
                    </tr>
                    <tr>
                        <td><i>arrow keys</i></td>
                        <td>Move a zoomed image, or the selected annotation by 8 pixels of the screen, ten times further with <i>shift</i>.</td>
                    </tr>
                    <tr>
                        <td><i>alt</i> + <i>arrow keys</i></td>
                        <td>Resize the selected annotation: right and down make it larger, left and up smaller; they move the end of a line or an arrow.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>With the annotate tool, adds a shape of the chosen drawing tool in the middle of the view and selects it.</td>
                    </tr>
                    <tr>
                        <td><i>]</i> / <i>[</i></td>
                        <td>With the annotate tool, selects the next or the previous annotation.</td>
                    </tr>
                    <tr>
                        <td><i>delete</i> / <i>backspace</i></td>
                        <td>Deletes the selected annotation.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Unselects the annotation, or closes the annotate tool.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> / <i>⌘</i> + <i>z</i></td>
                        <td>Undoes the last edit, anywhere in the editor except in a text field.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> / <i>⌘</i> + <i>shift</i> + <i>z</i>, <i>ctrl</i> + <i>y</i></td>
                        <td>Redoes the last undone edit.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Crop Keyboard Support</h3>
        <p>The crop area of the crop tool is an ImageCropper: the arrow keys move it, further with <i>shift</i>, <i>alt</i> with the arrow keys resizes a free crop, and <i>+</i> and <i>-</i> zoom.</p>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<span id="photo-label">Profile photo</span>
<p-image-editor [src]="file" ariaLabelledBy="photo-label" alt="Your photo" [labels]="{ rotated: 'Rotation de {0}°', undo: 'Annuler' }" />`
    };
}
