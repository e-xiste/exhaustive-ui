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
                The SVG follows the grid pattern: it has the <i>grid</i> role, a row of <i>columnheader</i> labels and a <i>row</i> per y category that starts with its <i>rowheader</i>, then one <i>gridcell</i> per value, with
                <i>aria-rowindex</i> and <i>aria-colindex</i>. The accessible name of each cell has its labels and its value, "Tue, 10h: 42", or "no data" for an empty cell. <i>ariaLabel</i> or <i>ariaLabelledBy</i> names the grid, and a visually
                hidden summary describes it: "7 rows by 24 columns, values from 4 to 110, 5 color levels, darker for higher values".
            </p>
            <p>
                Every text can be translated through <i>labels</i>, and <i>locale</i> or <i>valueFormatter</i> format the numbers. The tooltip is hidden from assistive technologies, which get the same text from the cell. Colors are never the only
                cue: the value is in the name of every cell and in the tooltip, and <i>showValues</i> displays it. Axis labels and values keep a 4.5:1 contrast in the light and dark color schemes, and in forced colors mode the cells get a border and
                the focused one the highlight color.
            </p>
            <p>
                The texts can also be set for the whole application in the <i>heatmap</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, which follows <i>setTranslation</i> while <i>labels</i> still wins:
                <i>provideExhaustive(&#123; translation: &#123; heatmap: &#123; empty: 'aucune donnée' &#125; &#125; &#125;)</i>. The texts with a number are ICU messages that choose the plural form of the locale, such as
                <i>&#123;count, plural, one &#123;# cellule vide&#125; other &#123;# cellules vides&#125;&#125;</i>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>A single cell is in the tab order, the last one focused, the first one by default.</p>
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
                        <td>Moves focus to the active cell of the grid, and out of it.</td>
                    </tr>
                    <tr>
                        <td><i>right arrow</i> / <i>left arrow</i></td>
                        <td>Moves to the next or previous cell of the row, swapped in a right to left page. Stops at the edges.</td>
                    </tr>
                    <tr>
                        <td><i>down arrow</i> / <i>up arrow</i></td>
                        <td>Moves to the cell below or above.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves to the first or last cell of the row.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>home</i> / <i>ctrl</i> + <i>end</i></td>
                        <td>Moves to the first or last cell of the grid.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Emits <i>cellClick</i> for the focused cell.</td>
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
        html: `<p-heatmap [data]="visits" [xLabels]="hours" [yLabels]="days" ariaLabel="Website visits by day and hour" />

<h3 id="sales-title">Sales</h3>
<p-heatmap [data]="sales" [xLabels]="months" [yLabels]="regions" ariaLabelledBy="sales-title" />

<p-heatmap [data]="visits" [xLabels]="heures" [yLabels]="jours" locale="fr-FR"
    [labels]="{ empty: 'aucune donnée', summary: '{rows} lignes sur {columns} colonnes, valeurs de {min} à {max}', emptyCount: '{count} cellules vides', sequential: '{steps} niveaux de couleur, plus foncés pour les valeurs hautes' }" />`
    };
}
