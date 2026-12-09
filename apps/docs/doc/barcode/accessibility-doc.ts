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
                The SVG has the <i>img</i> role and an accessible name made of the <i>barcode</i> text of <i>labels</i>, the format and the encoded value with its check digit, for example "Barcode EAN-13: 4006381333931", so that a screen reader user
                gets the number without a scanner. <i>ariaLabel</i> replaces it, for example with what the barcode is for, and <i>ariaLabelledBy</i> refers to a visible caption. The bars and the printed digits are inside the image and are not read
                one by one.
            </p>
            <p>
                When the value cannot be encoded, the error state is plain text that tells what is wrong, and a polite live region announces it when the value changes, "Invalid barcode value. Its check digit is wrong.". The warning icon is hidden
                from assistive technologies. Every text can be translated through <i>labels</i>.
            </p>
            <p>The bars stay black on white in dark mode, the contrast scanners need; the error state follows the color scheme.</p>
            <p>
                The texts can also be set for the whole application in the <i>barcode</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, which follows <i>setTranslation</i> while <i>labels</i> still wins:
                <i>provideExhaustive(&#123; translation: &#123; barcode: &#123; barcode: 'Code-barres' &#125; &#125; &#125;)</i>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>The barcode is an image and is not focusable: it has no keyboard interaction.</p>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<p-barcode value="4006381333931" format="ean13" />

<p-barcode [value]="trackingNumber" ariaLabel="Tracking number of the parcel" />

<p-barcode [value]="sku" format="ean13" [labels]="{ barcode: 'Code-barres', invalid: 'Code-barres invalide', invalidCheckDigit: 'La clé de contrôle est fausse.' }" />`
    };
}
