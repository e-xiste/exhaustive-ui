import { Component, signal } from '@angular/core';
import { InfiniteScroll, InfiniteScrollEvent } from '@exhaustive-ui/core/infinitescroll';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { spinner } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

interface Article {
    id: number;
    title: string;
}

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [SvgIcon, InfiniteScroll, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Add <i>pInfiniteScroll</i> to a list that scrolls and load the next page on <i>scrolled</i>. The event is emitted when the end of the list comes within <i>distance</i> of the bottom of the container, 200 pixels by default, and again
                after the new items are rendered if the end is still in view, so a first page that does not fill the container keeps asking. Bind <i>loading</i> so that nothing is asked while a page is on its way, and set <i>hasMore</i> to false once
                the last page has arrived. <i>itemSelector</i> tells the directive which elements are the items, here the articles and not the loading message.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div pInfiniteScroll itemSelector="article" [loading]="loading()" [hasMore]="hasMore()" (scrolled)="load($event)" role="feed" aria-label="Articles" class="h-80 overflow-auto border border-surface rounded-border">
                @for (article of articles(); track article.id) {
                    <article
                        tabindex="0"
                        [attr.aria-labelledby]="'basic-article-' + article.id"
                        [attr.aria-posinset]="article.id"
                        [attr.aria-setsize]="hasMore() ? -1 : articles().length"
                        class="px-4 py-3 border-b border-surface focus-visible:outline-2 focus-visible:outline-primary"
                    >
                        <span [id]="'basic-article-' + article.id" class="font-medium">{{ article.title }}</span>
                        <p class="m-0 text-sm text-muted-color">Article {{ article.id }} of 100</p>
                    </article>
                }
                @if (loading()) {
                    <div class="flex items-center justify-center gap-2 p-4 text-muted-color"><svg pIcon [icon]="spinner" spin aria-hidden="true"></svg> Loading...</div>
                }
                @if (!hasMore()) {
                    <div class="p-4 text-center text-muted-color">You have seen all the articles.</div>
                }
            </div>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    spinner = spinner;

    articles = signal<Article[]>([]);

    loading = signal(false);

    hasMore = signal(true);

    load(event: InfiniteScrollEvent) {
        this.loading.set(true);
        // a request to the server, simulated with a timer
        setTimeout(() => {
            const page = Array.from({ length: 10 }, (_, i) => event.itemCount + i + 1).map((id) => ({ id, title: `Article ${id}` }));
            this.articles.update((articles) => [...articles, ...page]);
            this.hasMore.set(this.articles().length < 100);
            this.loading.set(false);
        }, 600);
    }
}
