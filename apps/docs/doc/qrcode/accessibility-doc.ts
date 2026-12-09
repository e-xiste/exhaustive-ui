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
                The code, an SVG or a canvas, has the <i>img</i> role and the accessible name "QR code", the <i>qrcode</i> text of <i>labels</i>. <i>ariaLabel</i> replaces it, for example with what the code is for, and <i>ariaLabelledBy</i> refers to
                a visible caption. <i>includeValueInLabel</i> adds the encoded value to the name, "QR code: https://exhaustive-ui.com", so that a screen reader user gets the link without scanning; leave it off for a secret such as an authenticator
                key, or for a long value.
            </p>
            <p>
                The status overlay is announced: a polite live region reads "Loading", "QR code expired" or "Scanned" when the status changes, the code describes itself with the same text through <i>aria-describedby</i> and is marked
                <i>aria-busy</i> while loading. The refresh button of an expired code is labelled by its visible text. When it disappears with the status, the focus moves to the code instead of being lost. The icon and the spinner are hidden from
                assistive technologies. Every text can be translated through <i>labels</i>.
            </p>
            <p>The code keeps dark modules on a light background in dark mode, the contrast scanners need; the overlay follows the color scheme. Its fade in is disabled when the user prefers reduced motion.</p>
            <p>
                The texts can also be set for the whole application in the <i>qrCode</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, which follows <i>setTranslation</i> while <i>labels</i> still wins:
                <i>provideExhaustive(&#123; translation: &#123; qrCode: &#123; refresh: 'Actualiser' &#125; &#125; &#125;)</i>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>The code itself is not focusable. The refresh button of an expired code is in the tab order.</p>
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
                        <td>Moves focus to the refresh button of an expired code.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Activates the refresh button, which emits <i>onRefresh</i>.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<p-qr-code value="https://exhaustive-ui.com" [includeValueInLabel]="true" />

<p-qr-code [value]="otpauthUrl" ariaLabel="Scan with your authenticator app" />

<p-qr-code [value]="url" status="expired" [labels]="{ qrcode: 'Code QR', expired: 'Code expiré', refresh: 'Actualiser' }" />`
    };
}
