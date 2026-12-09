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
                Gauge has the <i>meter</i> role with <i>aria-valuenow</i>, <i>aria-valuemin</i> and <i>aria-valuemax</i>, and an <i>aria-valuetext</i> made of the formatted value and the label of its range, for example "72 %, High".
                <i>ariaValueText</i> replaces it. The <i>label</i> caption names the gauge through <i>aria-labelledby</i>; <i>ariaLabel</i> and <i>ariaLabelledBy</i> name it without a visible caption, and the default name is "Gauge", the
                <i>gauge</i> text of <i>labels</i>. A null value has no <i>aria-valuenow</i> and reads "No value".
            </p>
            <p>
                The SVG is hidden from assistive technologies: the meter carries the information. The value is displayed with the label of its range, so that the colors of the ranges are never the only information; when <i>showValue</i> hides them,
                display the value elsewhere. Some older screen readers do not support the <i>meter</i> role yet: <i>role</i> set to <i>img</i> turns the gauge into an image whose accessible name ends with the value text, "CPU: 72 %, High".
            </p>
            <p>
                The gauge does not announce its changes, as a live value would interrupt the user all the time. When reaching a range matters, a critical level for example, announce it with a message or a toast. The transitions of the arc, the needle
                and the pointer are disabled when the user prefers reduced motion.
            </p>
            <p>
                The texts can also be set for the whole application in the <i>gauge</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, which follows <i>setTranslation</i> while <i>labels</i> still wins:
                <i>provideExhaustive(&#123; translation: &#123; gauge: &#123; noValue: 'Aucune valeur' &#125; &#125; &#125;)</i>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>The gauge is read-only and not focusable: screen reader users reach it with their reading keys.</p>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<p-gauge [value]="72" label="CPU" [ranges]="ranges" [valueFormatter]="percent" />

<p-gauge [value]="72" ariaLabel="CPU load" ariaValueText="72 percent" />

<p-gauge [value]="72" role="img" ariaLabel="CPU" />

<p-gauge [value]="null" [labels]="{ gauge: 'Jauge', noValue: 'Aucune valeur' }" />`
    };
}
