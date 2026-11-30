import { AccessibilityDoc } from '@/doc/infinitescroll/accessibility-doc';
import { BasicDoc } from '@/doc/infinitescroll/basic-doc';
import { DataViewDoc } from '@/doc/infinitescroll/dataview-doc';
import { ImportDoc } from '@/doc/infinitescroll/import-doc';
import { LoadMoreDoc } from '@/doc/infinitescroll/loadmore-doc';
import { ReverseDoc } from '@/doc/infinitescroll/reverse-doc';
import { ScrollerDoc } from '@/doc/infinitescroll/scroller-doc';
import { WindowScrollDoc } from '@/doc/infinitescroll/windowscroll-doc';
import { AppDoc } from '@/components/doc/app.doc';
import { AppDocService } from '@/components/doc/app.doc.service';
import { Component } from '@angular/core';

@Component({
    template: ` <app-doc
        docTitle="Angular Infinite Scroll Directive - ExhaustiveUI"
        header="InfiniteScroll"
        description="InfiniteScroll loads the next page of a list when its end comes into view, down or up, with a load more fallback for keyboard users. It has no dependency and is built on IntersectionObserver."
        [docs]="docs"
        [apiDocs]="['InfiniteScroll']"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc],
    providers: [AppDocService]
})
export class InfiniteScrollDemo {
    docs = [
        {
            id: 'import',
            label: 'Import',
            component: ImportDoc
        },
        {
            id: 'basic',
            label: 'Basic',
            component: BasicDoc
        },
        {
            id: 'windowscroll',
            label: 'Window Scroll',
            component: WindowScrollDoc
        },
        {
            id: 'reverse',
            label: 'Reverse',
            component: ReverseDoc
        },
        {
            id: 'dataview',
            label: 'DataView and Table',
            component: DataViewDoc
        },
        {
            id: 'loadmore',
            label: 'Load More Button',
            component: LoadMoreDoc
        },
        {
            id: 'scroller',
            label: 'Versus VirtualScroller',
            component: ScrollerDoc
        },
        {
            id: 'accessibility',
            label: 'Accessibility',
            component: AccessibilityDoc
        }
    ];
}
