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
                The SVG has the <i>img</i> role and a text summary of the data as accessible name, for example "12 values from 3 to 18, last 15, up 25% from first", "12 results, 8 wins, 4 losses" or "value 68, target 80". <i>ariaLabel</i> names the
                chart and comes first: "Revenue: 12 values from 3 to 18...". <i>ariaLabelledBy</i> refers to a visible title instead, and the summary becomes the description. <i>summaryFormatter</i> writes another summary from the statistics of the
                data, and every text can be translated through <i>labels</i>; <i>locale</i> or <i>valueFormatter</i> format the numbers.
            </p>
            <p>
                With <i>focusable</i>, the chart is in the tab order and lists its keys in <i>aria-keyshortcuts</i>. Each point reached with the keyboard is announced by a polite live region, with its label, its value and its position, "Mar: 15, 3 of
                12". The tooltip is hidden from assistive technologies, which get the same text from the live region. Without <i>focusable</i>, the chart is a plain image with its summary and adds no live region.
            </p>
            <p>The lines, bars and markers keep a 3:1 contrast with the background in the light and dark color schemes. Colors are never the only cue: negative bars are also below the zero line, losses below the middle.</p>
            <p>
                The texts can also be set for the whole application in the <i>sparkline</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, which follows <i>setTranslation</i> while <i>labels</i> still
                wins: <i>provideExhaustive(&#123; translation: &#123; sparkline: &#123; last: 'dernière &#123;last&#125;' &#125; &#125; &#125;)</i>. The texts with a number are ICU messages that choose the plural form of the locale, such as
                <i>&#123;count, plural, one &#123;# valeur&#125; other &#123;# valeurs&#125;&#125;</i>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>The chart is focusable only with <i>focusable</i>. A bullet chart shows its value and target on focus and has no points to move between.</p>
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
                        <td>Moves focus to the chart and activates its last point.</td>
                    </tr>
                    <tr>
                        <td><i>right arrow</i></td>
                        <td>Moves to the next point, skipping the gaps.</td>
                    </tr>
                    <tr>
                        <td><i>left arrow</i></td>
                        <td>Moves to the previous point.</td>
                    </tr>
                    <tr>
                        <td><i>home</i></td>
                        <td>Moves to the first point.</td>
                    </tr>
                    <tr>
                        <td><i>end</i></td>
                        <td>Moves to the last point.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Hides the tooltip and the active point.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<p-sparkline [data]="revenue" ariaLabel="Revenue" />

<h3 id="visits-title">Visits</h3>
<p-sparkline [data]="visits" ariaLabelledBy="visits-title" [focusable]="true" [tooltip]="true" />

<p-sparkline [data]="sales" [labels]="{ range: '{count} valeurs de {min} à {max}', last: 'dernière {last}', up: 'en hausse de {change}', down: 'en baisse de {change}' }" locale="fr-FR" />`
    };
}
