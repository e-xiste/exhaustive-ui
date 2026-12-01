import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'scroller-doc',
    standalone: true,
    imports: [AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                InfiniteScroll and the lazy mode of the <a routerLink="/virtualscroller">VirtualScroller</a> both load data while the user scrolls, but they solve different problems. InfiniteScroll appends pages to a list that renders all of its
                items, so the DOM grows with every page. The Scroller renders only the rows in view, with a fixed item size, and asks for the rows of any range the user jumps to, so it stays fast with hundreds of thousands of rows.
            </p>
        </app-docsectiontext>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Feature</th>
                        <th>InfiniteScroll</th>
                        <th>Scroller lazy loading</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Rendered items</td>
                        <td>All the items loaded so far</td>
                        <td>Only the visible rows and a buffer</td>
                    </tr>
                    <tr>
                        <td>Item size</td>
                        <td>Any, variable, images, cards, grids</td>
                        <td>Fixed, given with <i>itemSize</i></td>
                    </tr>
                    <tr>
                        <td>Total count</td>
                        <td>Not needed, <i>hasMore</i> says when to stop</td>
                        <td>Needed to size the scrollbar</td>
                    </tr>
                    <tr>
                        <td>Data access</td>
                        <td>Next page from a cursor or an offset, in order</td>
                        <td>Any range, out of order</td>
                    </tr>
                    <tr>
                        <td>Reverse loading</td>
                        <td>Yes, with the scroll position kept</td>
                        <td>No</td>
                    </tr>
                    <tr>
                        <td>Browser find, links to items, printing</td>
                        <td>Work on everything loaded</td>
                        <td>Only on the rendered rows</td>
                    </tr>
                    <tr>
                        <td>Works with</td>
                        <td>Any list: &#64;for, DataView, Listbox, Table without virtual scrolling</td>
                        <td>p-scroller, and the virtual scroll option of Table, Listbox, Select...</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <app-docsectiontext>
            <p>
                Choose InfiniteScroll for feeds, search results, galleries, chats and lists of a few hundred to a few thousand items of varying size, read from start to end. Choose the Scroller for very long uniform lists or tables where the user
                jumps around and only the visible rows should exist in the DOM. Choose a paginator when users need to come back to a known page.
            </p>
        </app-docsectiontext>
    `
})
export class ScrollerDoc {}
