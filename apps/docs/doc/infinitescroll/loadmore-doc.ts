import { Component, ElementRef, afterNextRender, computed, inject, Injector, signal, viewChild } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { InfiniteScroll } from '@exhaustive-ui/core/infinitescroll';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Story {
    id: number;
    title: string;
}

@Component({
    selector: 'load-more-doc',
    standalone: true,
    imports: [InfiniteScroll, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Infinite scrolling alone is hard to use with a keyboard: the content after the list, like a footer, moves away each time a page is added, and a page loads only when the end of the list is scrolled into view. With
                <i>manual</i>, scrolling loads nothing and a button calls <i>loadMore()</i>, reached through the template reference <i>#feed="pInfiniteScroll"</i>. Binding <i>manual</i> to an expression gives the best of both: here the first three
                pages load by scrolling, then the button takes over. After a load from the button, the focus moves to the first new story, so that keyboard and screen reader users continue reading where the new content starts.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div
                #list
                pInfiniteScroll
                #feed="pInfiniteScroll"
                itemSelector="article"
                [manual]="pages() >= 3"
                [loading]="loading()"
                [hasMore]="hasMore()"
                (scrolled)="load($event.manual)"
                class="h-80 overflow-auto border border-surface rounded-border"
            >
                <div role="feed" aria-label="Stories" [attr.aria-busy]="loading()">
                    @for (story of stories(); track story.id) {
                        <article
                            tabindex="0"
                            [attr.aria-labelledby]="'loadmore-story-' + story.id"
                            [attr.aria-posinset]="story.id"
                            [attr.aria-setsize]="hasMore() ? -1 : stories().length"
                            class="px-4 py-3 border-b border-surface focus-visible:outline-2 focus-visible:outline-primary"
                        >
                            <span [id]="'loadmore-story-' + story.id" class="font-medium">{{ story.title }}</span>
                        </article>
                    }
                </div>
                <div class="flex justify-center p-4">
                    @if (!hasMore()) {
                        <span class="text-muted-color">No more stories</span>
                    } @else if (feed.manual()) {
                        <p-button [label]="loading() ? 'Loading...' : 'Load more stories'" [loading]="loading()" (onClick)="feed.loadMore()" />
                    } @else if (loading()) {
                        <span class="text-muted-color">Loading...</span>
                    }
                </div>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class LoadMoreDoc {
    private list = viewChild.required<ElementRef<HTMLElement>>('list');

    private injector = inject(Injector);

    stories = signal<Story[]>([]);

    loading = signal(false);

    pages = computed(() => Math.ceil(this.stories().length / 8));

    hasMore = computed(() => this.stories().length < 64);

    load(manual: boolean) {
        this.loading.set(true);
        const first = this.stories().length + 1;
        setTimeout(() => {
            this.stories.update((stories) => [...stories, ...Array.from({ length: 8 }, (_, i) => ({ id: first + i, title: `Story ${first + i}` }))]);
            this.loading.set(false);
            if (manual) {
                afterNextRender(() => this.list().nativeElement.querySelector<HTMLElement>(`[aria-posinset="${first}"]`)?.focus(), { injector: this.injector });
            }
        }, 500);
    }
}
