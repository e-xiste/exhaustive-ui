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
                Mark the list up with the <a href="https://www.w3.org/WAI/ARIA/apg/patterns/feed/" target="_blank" rel="noopener noreferrer">WAI-ARIA feed pattern</a>: the container has the <i>feed</i> role and a label, each item is an
                <i>article</i> that can take the focus, labelled by its title, with <i>aria-posinset</i> for its position and <i>aria-setsize</i> for the total, or -1 while it is unknown. The directive sets <i>aria-busy="true"</i> on its host while
                <i>loading</i> is true, so that assistive technologies wait for the new page before reading the changes.
            </p>
            <p>
                A polite live region next to the host announces "Loading more items" when a page is asked for, then "10 items loaded" when the new items are in the list, and "End of the list" when <i>hasMore</i> becomes false. The texts are replaced
                through <i>labels</i>, or for the whole application with the <i>infiniteScroll</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a> given to <i>provideExhaustive</i>.
                <i>{{ '{' }}count{{ '}' }}</i> stands for the number of new items, in an ICU plural message such as <i>{{ '{' }}count, plural, one {{ '{' }}# item loaded{{ '}' }} other {{ '{' }}# items loaded{{ '}' }}{{ '}' }}</i
                >, and <i>announce</i> turns the announcements off when the application makes its own.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>
            Loading by scrolling alone does not suit keyboard users: the content after the list keeps moving away. The directive moves the focus between the items, as in the feed pattern, and Page Down on the last item loads the next page. Offer a
            load more button as well, with <i>manual</i>, at least after a few pages, so that the footer can be reached, and move the focus to the first new item after a load.
        </p>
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
                        <td><i>page down</i></td>
                        <td>Moves focus to the next item. On the last item, loads more items in the down direction.</td>
                    </tr>
                    <tr>
                        <td><i>page up</i></td>
                        <td>Moves focus to the previous item. On the first item, loads older items in the up direction.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> / <i>cmd</i> + <i>end</i></td>
                        <td>Moves focus to the first focusable element after the list.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> / <i>cmd</i> + <i>home</i></td>
                        <td>Moves focus to the last focusable element before the list.</td>
                    </tr>
                    <tr>
                        <td><i>tab</i></td>
                        <td>Moves focus through the items and their content, then to the load more button.</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p>The keys are ignored in text fields, and <i>keyboardNavigation</i> turns them off.</p>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<div pInfiniteScroll itemSelector="article" [loading]="loading()" [hasMore]="hasMore()" (scrolled)="load()"
     role="feed" aria-label="Latest news"
     [labels]="{ loading: 'Loading more news', loaded: '{count, plural, one {# story loaded} other {# stories loaded}}', end: 'No more news' }">
    @for (item of news(); track item.id; let i = $index) {
        <article tabindex="0" [attr.aria-labelledby]="'news-' + item.id"
                 [attr.aria-posinset]="i + 1" [attr.aria-setsize]="hasMore() ? -1 : news().length">
            <h3 [id]="'news-' + item.id">{{ item.title }}</h3>
        </article>
    }
</div>`,
        typescript: `provideExhaustive({
    translation: {
        infiniteScroll: { loading: 'Chargement de la suite', loaded: '{count, plural, one {# élément chargé} other {# éléments chargés}}', end: 'Fin de la liste' }
    }
});`
    };
}
