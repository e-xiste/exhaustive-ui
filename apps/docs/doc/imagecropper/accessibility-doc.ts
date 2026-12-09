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
                The crop area is a focusable element with the <i>application</i> role, so that screen readers pass the arrow keys to it, and the "image cropper" role description. Its name is "Crop area" by default; give it a better one with
                <i>ariaLabel</i> or <i>ariaLabelledBy</i>. It is described with <i>aria-describedby</i> by the keyboard instructions, which mention resizing when the aspect ratio is free. The image takes its text alternative from <i>alt</i>, empty by
                default. The grid and the resize handles are hidden from assistive technologies.
            </p>
            <p>
                A polite live region announces the result of every key: "Crop area at 25% from the left and 40% from the top", "Zoom 150%", "Rotation 90 degrees" or "Crop area 640 by 480 pixels". The loading message is a status, and the error message
                an alert. Every text can be translated with <i>labels</i>, or for the whole application with the <i>imageCropper</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, such as
                <i>provideExhaustive(&#123; translation: &#123; imageCropper: &#123; empty: 'Aucune image' &#125; &#125; &#125;)</i>; the rotation and size messages are ICU plurals. The arrow keys and the coordinates are physical directions, also in
                right-to-left layouts, since the image itself is not mirrored. Zoom and rotation changes made with the keyboard or the methods are animated, except when the user prefers reduced motion.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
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
                        <td>Moves focus to the crop area. Clicking or touching the image also focuses it.</td>
                    </tr>
                    <tr>
                        <td><i>arrow keys</i></td>
                        <td>Move the crop area over the image by <i>keyboardStep</i> pixels, 8 by default; the image moves the other way and stays over the crop area.</td>
                    </tr>
                    <tr>
                        <td><i>shift</i> + <i>arrow keys</i></td>
                        <td>Move the crop area ten times further.</td>
                    </tr>
                    <tr>
                        <td><i>alt</i> + <i>arrow keys</i></td>
                        <td>With a free aspect ratio, resize the crop area: right and up make it wider and taller, left and down narrower and shorter.</td>
                    </tr>
                    <tr>
                        <td><i>+</i> / <i>page up</i></td>
                        <td>Zooms in by <i>zoomStep</i>, 0.1 by default.</td>
                    </tr>
                    <tr>
                        <td><i>-</i> / <i>page down</i></td>
                        <td>Zooms out by <i>zoomStep</i>.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Zooms out fully or in fully.</td>
                    </tr>
                    <tr>
                        <td><i>[</i> / <i>]</i></td>
                        <td>Rotates the image counterclockwise or clockwise by <i>rotationStep</i>, 90 degrees by default.</td>
                    </tr>
                    <tr>
                        <td><i>shift</i> + <i>[</i> / <i>]</i></td>
                        <td>Rotates the image by one degree.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<label id="avatar-label">Profile picture</label>
<p-image-cropper [src]="file" ariaLabelledBy="avatar-label" alt="Your photo" [labels]="{ zoom: 'Zoom à {0} %', rotation: 'Rotation de {0} degrés' }" />`
    };
}
