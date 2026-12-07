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
                The animated digits, the prefix and the suffix are hidden from assistive technologies with <i>aria-hidden</i>. A visually hidden text next to them always holds the final formatted value, with the prefix and the suffix, so a screen
                reader never reads an intermediate digit or a rolling reel. This text is left out when the page text is copied.
            </p>
            <p>
                A change of the value is not announced by default: a number that changes often, such as a live counter, would interrupt the user all the time. <i>announce</i> turns the hidden text into a polite live region that announces the new
                value; use it for a value the user waits for, such as a total after a change in a cart. Give the number its context with a visible label next to it, or a <i>prefix</i> and a <i>suffix</i>.
            </p>
            <p>
                The animation is skipped when the user prefers reduced motion: the new value is shown at once. A number that changes on its own for more than five seconds, such as a live counter or a price list, needs a control to pause it. The up
                and down colors of <i>trendColors</i> keep a 4.5:1 contrast in light and dark mode; do not rely on the color alone, pair it with an arrow or a sign.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>Not applicable, the component is not interactive and is not in the tab order.</p>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<span>Cart total</span>
<p-animated-number [value]="total" [format]="{ style: 'currency', currency: 'EUR' }" [announce]="true" />`
    };
}
