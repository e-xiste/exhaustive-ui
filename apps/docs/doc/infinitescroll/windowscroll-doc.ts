import { Component, signal } from '@angular/core';
import { InfiniteScroll } from '@exhaustive-ui/core/infinitescroll';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Photo {
    id: number;
    title: string;
}

@Component({
    selector: 'window-scroll-doc',
    standalone: true,
    imports: [InfiniteScroll, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                When the page itself scrolls, add <i>scrollWindow</i>: the end of the list is then measured against the viewport. Without it, the directive uses the host when it scrolls, otherwise its nearest scrolling ancestor, otherwise the page.
                <i>scrollContainer</i> names another container, as an element or a CSS selector. Scroll this page down past the grid: it stops after 48 photos.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div pInfiniteScroll scrollWindow [distance]="100" itemSelector="figure" [loading]="loading()" [hasMore]="photos().length < 48" (scrolled)="load()" class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                @for (photo of photos(); track photo.id) {
                    <figure class="m-0 flex flex-col gap-2">
                        <div class="h-24 rounded-border bg-emphasis flex items-center justify-center text-2xl font-semibold" aria-hidden="true">{{ photo.id }}</div>
                        <figcaption class="text-sm">{{ photo.title }}</figcaption>
                    </figure>
                }
            </div>
            @if (loading()) {
                <p class="text-center text-muted-color mt-4 mb-0">Loading more photos...</p>
            }
        </div>
        <app-code></app-code>
    `
})
export class WindowScrollDoc {
    photos = signal<Photo[]>([]);

    loading = signal(false);

    load() {
        this.loading.set(true);
        setTimeout(() => {
            const start = this.photos().length;
            this.photos.update((photos) => [...photos, ...Array.from({ length: 8 }, (_, i) => ({ id: start + i + 1, title: `Photo ${start + i + 1}` }))]);
            this.loading.set(false);
        }, 500);
    }
}
