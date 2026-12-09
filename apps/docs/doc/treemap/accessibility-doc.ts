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
                Treemap follows the WAI-ARIA tree view pattern, as a treemap is a hierarchy: the tiles area has the <i>tree</i> role, named by <i>ariaLabel</i>, <i>ariaLabelledBy</i> or the <i>treemap</i> text of <i>labels</i>, and each tile is a
                <i>treeitem</i> with <i>aria-level</i>, <i>aria-posinset</i> and <i>aria-setsize</i>, so that a screen reader announces "level 2, 1 of 3". A group is expanded when its children are displayed and collapsed when they are deeper than
                <i>maxDepth</i> or the tile is too small for them. A grid was not chosen: the tiles have no rows and columns.
            </p>
            <p>
                The accessible name of a tile is its label, its formatted size and its share of its parent, for example "Photos, 120 GB, 40% of Home"; <i>tileAriaLabel</i> replaces it and must start with the text the tile displays, so that speech
                recognition users can name it. <i>aria-selected</i> is set when <i>selectionMode</i> is single. A drill down or up is announced in a polite live region, for example "Photos, 3 items", and the breadcrumb is a navigation landmark whose
                current level has <i>aria-current</i>.
            </p>
            <p>
                A visually hidden nested list repeats the whole hierarchy under the current level with the size and the share of every node, for screen reader users who prefer to read rather than navigate the tree. The tooltip is hidden from
                assistive technologies as it repeats the accessible name.
            </p>
            <p>
                Every tile color comes with its own text color for a 4.5:1 contrast in light and dark mode: the palette and the scale skip the middle steps of the primary palette, and the text of a custom <i>color</i> is white or dark, whichever
                contrasts more. The shading of the smaller leaves moves them away from their text color, so it only raises the contrast. Colors are never the only information, as labels, values and names carry it. In forced colors mode the tiles get
                system colors and borders, the focus and the selection the highlight color. The transitions are disabled when the user prefers reduced motion.
            </p>
            <p>
                The texts can also be set for the whole application in the <i>treemap</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, which follows <i>setTranslation</i> while <i>labels</i> still wins:
                <i>provideExhaustive(&#123; translation: &#123; treemap: &#123; root: 'Tout' &#125; &#125; &#125;)</i>. The texts with a number are ICU messages that choose the plural form of the locale, such as
                <i>&#123;count, plural, one &#123;# élément&#125; other &#123;# éléments&#125;&#125;</i>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>Only one tile is in the tab sequence: the last focused one, else the selected one, else the largest.</p>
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
                        <td>Moves the focus to the active tile, then out of the treemap.</td>
                    </tr>
                    <tr>
                        <td><i>down arrow</i> / <i>up arrow</i></td>
                        <td>Moves the focus to the next or previous tile of the same group, from the largest to the smallest.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves the focus to the first or last tile of the same group.</td>
                    </tr>
                    <tr>
                        <td><i>right arrow</i></td>
                        <td>On an expanded group, moves the focus to its first child. On a collapsed group, drills down into it. Left arrow in right-to-left pages.</td>
                    </tr>
                    <tr>
                        <td><i>left arrow</i></td>
                        <td>Moves the focus to the parent group. At the top of the view, drills up and focuses the group the user comes from. Right arrow in right-to-left pages.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i></td>
                        <td>On a group, drills down into it. On a leaf, emits nodeClick and selects it when selectionMode is set.</td>
                    </tr>
                    <tr>
                        <td><i>space</i></td>
                        <td>Selects the focused tile when selectionMode is set.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Hides the tooltip, else drills up one level.</td>
                    </tr>
                    <tr>
                        <td><i>backspace</i></td>
                        <td>Drills up one level.</td>
                    </tr>
                    <tr>
                        <td><i>printable characters</i></td>
                        <td>Moves the focus to the next tile whose label starts with the character.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<p-treemap [value]="disk" ariaLabel="Disk usage" />

<h2 id="budget-title">Budget</h2>
<p-treemap [value]="budget" ariaLabelledBy="budget-title" />

<p-treemap [value]="market" [tileAriaLabel]="tileLabel" />

<p-treemap
    [value]="disk"
    [labels]="{
        treemap: 'Carte arborescente',
        root: 'Tout',
        breadcrumb: 'Niveaux',
        share: '{percent} de {parent}',
        view: '{label}, {count} éléments',
        list: 'Données',
        empty: 'Aucune donnée'
    }"
/>`
    };
}
