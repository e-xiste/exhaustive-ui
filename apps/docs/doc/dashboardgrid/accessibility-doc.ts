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
                The grid is a list and each tile a list item, in reading order, row by row, whatever the order of the layout array, so the tab order and the reading order follow what is on screen. A tile is named by its <i>label</i>, or by the field
                or function given to <i>itemLabel</i>. Name the grid with <i>ariaLabel</i> or <i>ariaLabelledBy</i>: it then gets the <i>group</i> role.
            </p>
            <p>
                In edit mode, every tile that can move or be resized is focusable and described with <i>aria-describedby</i> by the instructions to move it. A tile is moved and resized with the keyboard alone, and a polite live region announces each
                step: "Picked up Sales, column 1, row 1, 4 columns wide and 2 rows high", "Moved Sales to column 3, row 2", "Resized Sales to 6 columns wide and 2 rows high", "Dropped Sales at column 3, row 2, 6 columns wide and 2 rows high" or
                "Cancelled, Sales returned to column 1, row 1". A move blocked by the edge or a static tile, and a size beyond the limits of a tile, are announced too, and so are the tiles added and removed with <i>addItem</i> and <i>removeItem</i>.
                Translate every text with <i>labels</i>.
            </p>
            <p>
                The resize handles are drawn for the pointer and hidden from assistive technologies, since Shift and the arrow keys resize a tile. Static tiles are not focusable. Keep the content of a tile reachable: its buttons, links and fields
                work as usual, and the keys pressed in them never move the tile. The tiles glide to their new place unless the user prefers reduced motion.
            </p>
            <p>
                The texts can also be set for the whole application in the <i>dashboardGrid</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, which follows <i>setTranslation</i> while <i>labels</i> still
                wins: <i>provideExhaustive(&#123; translation: &#123; dashboardGrid: &#123; removed: '&#123;label&#125; retirée' &#125; &#125; &#125;)</i>. The texts with a number are ICU messages that choose the plural form of the locale, such as
                <i>&#123;width, plural, one &#123;# colonne&#125; other &#123;# colonnes&#125;&#125;</i>.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Tile Keyboard Support</h3>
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
                        <td>Moves focus to the next tile or to the content of the tile. Leaving a picked up tile cancels its move.</td>
                    </tr>
                    <tr>
                        <td><i>space</i> / <i>enter</i></td>
                        <td>Picks up the focused tile, or drops the picked up tile where it is.</td>
                    </tr>
                    <tr>
                        <td><i>left arrow</i> / <i>right arrow</i></td>
                        <td>Moves the picked up tile one column to the left or the right, pushing the tiles in its way down. Reversed in right-to-left layouts.</td>
                    </tr>
                    <tr>
                        <td><i>up arrow</i> / <i>down arrow</i></td>
                        <td>Moves the picked up tile up or down, past the next tile when the layout is compacted, so that the two swap.</td>
                    </tr>
                    <tr>
                        <td><i>shift</i> + <i>left arrow</i> / <i>right arrow</i></td>
                        <td>Makes the picked up tile one column narrower or wider, within its limits. Reversed in right-to-left layouts.</td>
                    </tr>
                    <tr>
                        <td><i>shift</i> + <i>up arrow</i> / <i>down arrow</i></td>
                        <td>Makes the picked up tile one row shorter or taller, within its limits.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Cancels the move and puts the tiles back where they were. Also cancels a drag or a resize with the pointer.</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p>The changes are only emitted when the tile is dropped, so a cancelled keyboard move never reaches <i>layout</i> or <i>onLayoutChange</i>.</p>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<h2 id="overview">Overview</h2>
<p-dashboard-grid [(layout)]="layout" editable ariaLabelledBy="overview" [labels]="{ moved: '{0} déplacé en colonne {1}, ligne {2}' }" />`
    };
}
