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
                The SVG follows the grid pattern: it has the <i>grid</i> role and a <i>row</i> per day of the week, which starts with the name of the day as <i>rowheader</i>, even when the label is not displayed, then one <i>gridcell</i> per day,
                with <i>aria-colindex</i> for its week. The accessible name of each day has its full date and its value, "Sunday, March 15, 2026: 12 contributions", or "no data". The month labels are hidden from assistive technologies, since each day
                has its date.
            </p>
            <p>
                <i>ariaLabel</i> or <i>ariaLabelledBy</i> names the grid, and a visually hidden summary describes it: "365 days from Thursday, January 1, 2026 to Thursday, December 31, 2026, 241 with data, total 1,320, highest 12 on Sunday, March 15,
                2026, 5 color levels, darker for higher values". The dates follow <i>locale</i> and <i>dateFormat</i>, the names of the months and days and the first day of the week come from the translation, and every text can be translated through
                <i>labels</i>. Colors are never the only cue: the value of a day is in its name and in the tooltip, which is hidden from assistive technologies. In forced colors mode the days get a border and the focused one the highlight color.
            </p>
            <p>
                The texts can also be set for the whole application in the <i>calendarHeatmap</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, which follows <i>setTranslation</i> while
                <i>labels</i> still wins: <i>provideExhaustive(&#123; translation: &#123; calendarHeatmap: &#123; less: 'Moins', more: 'Plus' &#125; &#125; &#125;)</i>. The texts with a number are ICU messages that choose the plural form of the
                locale, such as <i>&#123;count, plural, one &#123;# jour&#125; other &#123;# jours&#125;&#125;</i>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>A single day is in the tab order, the last one focused, the last day of the range by default.</p>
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
                        <td>Moves focus to the active day of the calendar, and out of it.</td>
                    </tr>
                    <tr>
                        <td><i>right arrow</i> / <i>left arrow</i></td>
                        <td>Moves to the same day of the next or previous week, swapped in a right to left page.</td>
                    </tr>
                    <tr>
                        <td><i>down arrow</i> / <i>up arrow</i></td>
                        <td>Moves to the next or previous day of the same week.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves to the first or last week of the row, the same day of the week.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>home</i> / <i>ctrl</i> + <i>end</i></td>
                        <td>Moves to the first or last day of the range.</td>
                    </tr>
                    <tr>
                        <td><i>page down</i> / <i>page up</i></td>
                        <td>Moves to the same day of the next or previous month, within the range.</td>
                    </tr>
                    <tr>
                        <td><i>shift</i> + <i>page down</i> / <i>shift</i> + <i>page up</i></td>
                        <td>Moves to the same day of the next or previous year, within the range.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Emits <i>dayClick</i> for the focused day.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Hides the tooltip until the focus moves.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<p-calendar-heatmap [data]="contributions" [year]="2026" ariaLabel="Contributions in 2026" />

<h3 id="activity-title">Activity</h3>
<p-calendar-heatmap [data]="activity" ariaLabelledBy="activity-title" />

<p-calendar-heatmap [data]="activity" locale="fr-FR"
    [labels]="{ empty: 'aucune donnée', less: 'Moins', more: 'Plus', summary: '{count} jours du {start} au {end}', active: '{count} avec des données, total {total}', highest: 'maximum {value} le {date}', scale: '{steps} niveaux de couleur, plus foncés pour les valeurs hautes' }" />`
    };
}
