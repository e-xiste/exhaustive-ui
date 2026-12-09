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
                CopyButton is a native <i>button</i>. Its visible text, "Copy", is its accessible name; with <i>iconOnly</i>, the same text becomes its <i>aria-label</i>. <i>ariaLabel</i> gives a more precise name, such as "Copy the API key"; when
                the text is visible, it has to contain it, so that voice control users can say what they see. The icons are hidden from assistive technologies.
            </p>
            <p>
                The result is announced by a polite live region, "Copied" or "Copy failed", without moving the focus: the button keeps it, even when the fallback has to select a hidden text area to copy. During the feedback, the visible text and the
                name of an icon only button become the result too. The <i>pCopyToClipboard</i> directive announces through the live announcer of the Angular CDK, and gives the <i>button</i> role and a place in the tab order to an element that has
                none, such as a code sample; give it an <i>aria-label</i> that starts with its visible text, or with "Copy" followed by it. The texts are translated with <i>labels</i> or the <i>copyButton</i> section of the
                <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>.
            </p>
            <p>The check and cross icons of text and outlined buttons are green and red with a 3:1 contrast or more in both color schemes, never the only sign of the result; their animation is disabled when the user prefers reduced motion.</p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>The button, and an element with the directive, are in the tab order.</p>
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
                        <td>Moves focus to the button.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Copies the text and announces the result; the focus stays on the button.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Hides the tooltip, when <i>tooltip</i> is enabled.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<p-copy-button value="sk_live_51Hq" [iconOnly]="true" ariaLabel="Copy the API key" [tooltip]="true" />

<p-copy-button value="sk_live_51Hq" ariaLabel="Copy the API key" />

<code pCopyToClipboard aria-label="Copy npm install">npm install</code>`
    };
}
